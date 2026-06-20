import {
  AmbientLight,
  AdditiveBlending,
  Color,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  Vector3,
  type WebGLRenderer
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { createTeslaCoil, type TeslaCoil } from './TeslaCoil'
import type { CoilSurfaceMapSet } from './coil/createCoilSurfaceMaps'
import type { WorkshopSurfaceMapSet } from './environment/createWorkshopSurfaceMaps'
import {
  ACCENT_ARC,
  ACCENT_OVERLOAD,
  ACCENT_SURGE,
  AMBIENT_LIGHT,
  FOG_WORKSHOP,
  PRACTICAL_WARM,
  RIM_LIGHT,
  SCENE_BG,
  WINDOW_LIGHT
} from '../palette'
import { createWorkshopEnvironment } from './environment/createWorkshopEnvironment'
import {
  createInitialStageEnvironmentMap,
  type StageEnvironmentMap
} from './environment/createStageEnvironment'
import { detectSceneTier } from './environment/detectSceneTier'
import { computeGroundVisualState } from './environment/groundVisualPolicy'
import {
  FOG_BASE_DENSITY,
  FOG_BASE_DENSITY_LITE,
  FOG_SIGNAL_RAMP,
  GRID_ALPHA_MAX,
  GRID_ALPHA_MIN,
  GRID_IDLE_DISCARD_EPS,
  GRID_PLATFORM_SUPPRESS_RADIUS
} from './environment/stageConstants'

export interface Stage {
  scene: Scene
  setStageEnvironment: (environment: StageEnvironmentMap) => void
  applyCoilSurfaceMaps: (maps: CoilSurfaceMapSet) => void
  applyWorkshopSurfaceMaps: (maps: WorkshopSurfaceMapSet) => void
  tick: (
    time: number,
    scroll: ScrollState,
    pointer: PointerState,
    reducedMotion: boolean
  ) => void
  renderOverlay: (renderer: WebGLRenderer) => void
  killIntroForFlashHandoff: () => void
  onDetonate: (cb: (time: number) => void) => void
  shakeAmount: () => number
  dispose: () => void
}

// scratch for per-frame lerps — never allocate Colors inside tick
const scratchAccent = new Color()
const scratchFog = new Color()
const scratchBg = new Color()

export function createStage(renderer: WebGLRenderer): Stage {
  const scene = new Scene()
  scene.background = FOG_WORKSHOP.clone()
  scene.fog = new FogExp2(FOG_WORKSHOP.getHex(), FOG_BASE_DENSITY)

  // IBL: authored HDR on full tier (async upgrade); RoomEnvironment on lite / placeholder.
  const tier = detectSceneTier()
  let stageEnvironment = createInitialStageEnvironmentMap(renderer, tier)
  scene.environment = stageEnvironment.texture
  scene.environmentIntensity = stageEnvironment.intensity

  const setStageEnvironment: Stage['setStageEnvironment'] = (next) => {
    stageEnvironment.dispose()
    stageEnvironment = next
    scene.environment = next.texture
    scene.environmentIntensity = next.intensity
  }

  let coilSurfaceMaps: CoilSurfaceMapSet | null = null
  const applyCoilSurfaceMaps: Stage['applyCoilSurfaceMaps'] = (maps) => {
    coilSurfaceMaps?.dispose()
    coilSurfaceMaps = maps
    teslaCoil.applyCoilSurfaceMaps(maps)
  }

  const applyWorkshopSurfaceMaps: Stage['applyWorkshopSurfaceMaps'] = (maps) => {
    environment.applyWorkshopSurfaceMaps(maps)
  }

  const environment = createWorkshopEnvironment(tier)
  scene.add(environment.group)

  scene.add(new AmbientLight(AMBIENT_LIGHT, 0.088))

  const rim = new DirectionalLight(RIM_LIGHT, 0.58)
  rim.position.set(3.4, 2.2, -2.6)
  scene.add(rim)

  const fill = new DirectionalLight(PRACTICAL_WARM, 0.48)
  fill.position.set(-2.6, 2.0, 2.8)
  scene.add(fill)

  // floor breathe light: ground bounce, capped so it never fully washes the coil
  const breathe = new PointLight(ACCENT_ARC, 0, 6, 1.8)
  breathe.position.set(0, -0.4, 0)
  scene.add(breathe)

  const grid = createGridFloor()
  scene.add(grid.mesh)

  const backdropArc = createBackdropArc()
  backdropArc.mesh.visible = false
  scene.add(backdropArc.mesh)

  const groundRing = createGroundRing()
  scene.add(groundRing.mesh)

  const teslaCoil: TeslaCoil = createTeslaCoil()
  scene.add(teslaCoil.group)
  let introKilledForFlashHandoff = false

  const fogBaseDensity = tier === 'lite' ? FOG_BASE_DENSITY_LITE : FOG_BASE_DENSITY

  const tick: Stage['tick'] = (time, scroll, pointer, reducedMotion) => {
    if (introKilledForFlashHandoff) return

    environment.tick(time, scroll, reducedMotion)
    teslaCoil.tick(time, scroll, pointer, reducedMotion)
    const explosionVisual = scroll.explosion * (1 - scroll.bright)
    const manualCharge = scroll.manualCharge
    const overloadVisual = scroll.overload * (1 - scroll.bright * 0.65)
    const ground = computeGroundVisualState(scroll, reducedMotion)

    grid.material.uniforms.uTime!.value = time
    grid.material.uniforms.uSignal!.value = ground.gridSignal
    grid.material.uniforms.uGridMix!.value = ground.gridMix
    grid.material.uniforms.uColor!.value.copy(
      scroll.overload > 0.12 && scroll.bright < 0.55
        ? scratchAccent.copy(ACCENT_SURGE).lerp(ACCENT_OVERLOAD, Math.min(1, scroll.overload * 0.85))
        : scroll.bright > 0.1
          ? ACCENT_SURGE
          : ACCENT_ARC
    )

    breathe.intensity = ground.breatheIntensity
    breathe.color.copy(
      scroll.overload > 0.1 && scroll.bright < 0.5
        ? scratchAccent.copy(ACCENT_SURGE).lerp(ACCENT_OVERLOAD, scroll.overload * 0.6)
        : scroll.bright > 0.1
          ? ACCENT_SURGE
          : ACCENT_ARC
    )

    // backdrop arc replaced by workshop windows at idle — keep hidden unless signal peaks
    const arcAccent =
      scroll.overload > 0.1 && scroll.bright < 0.55
        ? scratchAccent.copy(ACCENT_SURGE).lerp(ACCENT_OVERLOAD, scroll.overload * 0.55)
        : scroll.bright > 0.1
          ? ACCENT_SURGE
          : ACCENT_ARC
    backdropArc.material.color.copy(arcAccent)
    const arcSignal =
      scroll.signal + explosionVisual + scroll.bright * 0.5 + manualCharge + overloadVisual
    backdropArc.mesh.visible = arcSignal > 0.35
    backdropArc.material.opacity =
      0.04 +
      scroll.signal * 0.3 +
      explosionVisual * 0.3 +
      scroll.bright * 0.15 +
      manualCharge * 0.12 +
      overloadVisual * 0.42

    groundRing.material.uniforms.uTime!.value = time
    groundRing.material.uniforms.uSignal!.value = ground.ringSignal
    groundRing.material.uniforms.uColor!.value.copy(arcAccent)

    const isIdle = scroll.signal < 0.05 && scroll.overload < 0.05

    if (scene.background instanceof Color) {
      if (isIdle) {
        scene.background.copy(scratchBg.copy(FOG_WORKSHOP).lerp(WINDOW_LIGHT, 0.12))
      } else {
        const bgMix = Math.min(1, (scroll.signal - 0.05) / 0.95)
        scene.background.copy(scratchBg.copy(FOG_WORKSHOP).lerp(SCENE_BG, bgMix))
      }
    }

    // warm fog tightens during signal
    if (scene.fog && 'density' in scene.fog) {
      if (isIdle) {
        scene.fog.color.copy(scratchFog.copy(SCENE_BG).lerp(WINDOW_LIGHT, 0.30))
      } else {
        scene.fog.color.copy(scratchFog.copy(SCENE_BG).lerp(FOG_WORKSHOP, 0.55))
      }
      const explosionFog = explosionVisual * (tier === 'lite' ? 0.018 : 0.028)
      if (reducedMotion && tier === 'lite') {
        scene.fog.density = isIdle ? fogBaseDensity * 0.85 : fogBaseDensity + explosionFog
      } else if (isIdle) {
        scene.fog.density = fogBaseDensity * 0.85
      } else {
        scene.fog.density = fogBaseDensity + scroll.signal * FOG_SIGNAL_RAMP + explosionFog
      }
      if (explosionVisual > 0.02) {
        scene.fog.color.copy(
          scratchFog.copy(SCENE_BG).lerp(FOG_WORKSHOP, 0.55 + explosionVisual * 0.35)
        )
      }
    }
  }

  const killIntroForFlashHandoff: Stage['killIntroForFlashHandoff'] = () => {
    introKilledForFlashHandoff = true
    scene.visible = false
    environment.group.visible = false
    grid.mesh.visible = false
    backdropArc.mesh.visible = false
    groundRing.mesh.visible = false
    breathe.intensity = 0
    teslaCoil.killIntroForFlashHandoff()
  }

  const dispose = () => {
    scene.environment = null
    stageEnvironment.dispose()
    coilSurfaceMaps?.dispose()
    environment.dispose()
    teslaCoil.dispose()
    grid.mesh.geometry.dispose()
    grid.material.dispose()
    backdropArc.mesh.geometry.dispose()
    backdropArc.material.dispose()
    groundRing.mesh.geometry.dispose()
    groundRing.material.dispose()
  }

  return {
    scene,
    setStageEnvironment,
    applyCoilSurfaceMaps,
    applyWorkshopSurfaceMaps,
    tick,
    renderOverlay: teslaCoil.renderOverlay,
    killIntroForFlashHandoff,
    onDetonate: teslaCoil.onDetonate,
    shakeAmount: teslaCoil.shakeAmount,
    dispose
  }
}

function createGridFloor() {
  const geometry = new PlaneGeometry(60, 60, 1, 1)
  geometry.rotateX(-Math.PI / 2)

  const material = new ShaderMaterial({
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSignal: { value: 0 },
      uGridMix: { value: 0 },
      uColor: { value: ACCENT_ARC.clone() },
      uCenter: { value: new Vector3(0, 0, 0) },
      uPlatformRadius: { value: GRID_PLATFORM_SUPPRESS_RADIUS },
      uIdleDiscardEps: { value: GRID_IDLE_DISCARD_EPS },
      uAlphaMin: { value: GRID_ALPHA_MIN },
      uAlphaMax: { value: GRID_ALPHA_MAX }
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uSignal;
      uniform float uGridMix;
      uniform vec3 uColor;
      uniform vec3 uCenter;
      uniform float uPlatformRadius;
      uniform float uIdleDiscardEps;
      uniform float uAlphaMin;
      uniform float uAlphaMax;

      float gridLine(vec2 coord, float thickness) {
        vec2 g = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
        float line = min(g.x, g.y);
        return 1.0 - min(line / thickness, 1.0);
      }

      void main() {
        if (uGridMix < uIdleDiscardEps) discard;

        vec2 cell = vWorldPos.xz;
        float fine = gridLine(cell, 1.2);
        float coarse = gridLine(cell * 0.2, 1.6) * 0.6;
        float intensity = max(fine * 0.6, coarse);

        float dist = length(vWorldPos.xz - uCenter.xz);
        float fade = 1.0 - smoothstep(4.0, 22.0, dist);
        intensity *= fade;

        float platformSuppress = smoothstep(uPlatformRadius - 0.05, uPlatformRadius + 0.6, dist);
        intensity *= platformSuppress;

        float pulse = sin(dist * 1.6 - uTime * 2.4);
        float ring = smoothstep(0.94, 1.0, pulse) * uSignal * uGridMix;
        intensity = max(intensity, ring * fade * 0.5);

        if (intensity < 0.005) discard;

        vec3 base = mix(vec3(0.42, 0.46, 0.55), uColor, uGridMix * 0.65);
        float alpha = intensity * mix(uAlphaMin, uAlphaMax, clamp(uGridMix, 0.0, 1.0));
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(base, alpha);
      }
    `
  })

  const mesh = new Mesh(geometry, material)
  mesh.position.y = -0.85
  mesh.renderOrder = -1
  return { mesh, material }
}

function createBackdropArc() {
  // half-torus standing vertically behind the coil, additive bloom anchor
  const geometry = new TorusGeometry(6, 0.04, 8, 96, Math.PI)
  const material = new MeshBasicMaterial({
    color: ACCENT_ARC.clone(),
    transparent: true,
    opacity: 0.04,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const mesh = new Mesh(geometry, material)
  mesh.position.set(0, 1.1, -5)
  // half-torus opens upward by default; rotate so the arc reads as a horizon ring above the floor
  return { mesh, material }
}

function createGroundRing() {
  const geometry = new RingGeometry(1.32, 1.62, 96, 1)
  geometry.rotateX(-Math.PI / 2)

  const material = new ShaderMaterial({
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSignal: { value: 0 },
      uColor: { value: ACCENT_ARC.clone() }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSignal;
      uniform vec3 uColor;

      void main() {
        // smooth ring fade across radial uv (uv.x sweeps across the ring band)
        float band = sin(vUv.x * 3.14159265);
        float pulse = 0.5 + 0.5 * sin(uTime * 1.6);
        float intensity = band * (0.015 + 0.22 * uSignal) * (0.75 + 0.25 * pulse);
        intensity *= smoothstep(0.0, 0.15, uSignal);
        gl_FragColor = vec4(uColor, intensity);
      }
    `
  })

  const mesh = new Mesh(geometry, material)
  mesh.position.y = -0.83 // just above grid floor (-0.85) to avoid z-fight
  return { mesh, material }
}
