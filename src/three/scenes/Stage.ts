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

export interface Stage {
  scene: Scene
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

const accentVermillion = new Color('#ff5b3a')
const accentDistral = new Color('#ff6b1a')

export function createStage(): Stage {
  const scene = new Scene()
  scene.background = new Color('#0a0a0c')
  scene.fog = new FogExp2('#0a0a0c', 0.085)

  // ambient: very low, just to keep darks readable
  scene.add(new AmbientLight('#dfe2ff', 0.08))

  // key rim from behind-right, warm — dimmer so the cage stays dark steel, not orange
  const rim = new DirectionalLight('#ffb097', 0.85)
  rim.position.set(3.4, 2.2, -2.6)
  scene.add(rim)

  // fill from front-left, cool, very low
  const fill = new DirectionalLight('#9fb6ff', 0.3)
  fill.position.set(-2.6, 1.4, 3.2)
  scene.add(fill)

  // floor breathe light: ground bounce, capped so it never fully washes the coil orange
  const breathe = new PointLight('#ff5b3a', 0, 6, 1.8)
  breathe.position.set(0, -0.4, 0)
  scene.add(breathe)

  const grid = createGridFloor()
  scene.add(grid.mesh)

  const backdropArc = createBackdropArc()
  scene.add(backdropArc.mesh)

  const groundRing = createGroundRing()
  scene.add(groundRing.mesh)

  const teslaCoil: TeslaCoil = createTeslaCoil()
  scene.add(teslaCoil.group)
  let introKilledForFlashHandoff = false

  const tick: Stage['tick'] = (time, scroll, pointer, reducedMotion) => {
    if (introKilledForFlashHandoff) return

    teslaCoil.tick(time, scroll, pointer, reducedMotion)
    const explosionVisual = scroll.explosion * (1 - scroll.bright)
    const manualCharge = scroll.manualCharge
    const overloadVisual = scroll.overload * (1 - scroll.bright * 0.65)

    // grid pulses with time, more during signal/explosion/overload
    grid.material.uniforms.uTime!.value = time
    grid.material.uniforms.uSignal!.value = Math.max(scroll.signal, overloadVisual * 0.95)
    grid.material.uniforms.uColor!.value.copy(
      scroll.overload > 0.12 && scroll.bright < 0.55
        ? accentDistral.clone().lerp(new Color('#ff2a0a'), Math.min(1, scroll.overload * 0.85))
        : scroll.bright > 0.1
          ? accentDistral
          : accentVermillion
    )

    // floor breathe light ramps with scroll — overload drives red-orange flood
    breathe.intensity =
      scroll.signal * 1.0 +
      explosionVisual * 1.8 +
      manualCharge * 2.2 +
      overloadVisual * (reducedMotion ? 2.4 : 5.5)
    breathe.color.copy(
      scroll.overload > 0.1 && scroll.bright < 0.5
        ? accentDistral.clone().lerp(new Color('#ff3d12'), scroll.overload * 0.6)
        : scroll.bright > 0.1
          ? accentDistral
          : accentVermillion
    )

    // backdrop + ground ring are present at scroll 0 (the coil is the entry of the page).
    // they ramp up with scroll alongside the lightning.
    const arcAccent =
      scroll.overload > 0.1 && scroll.bright < 0.55
        ? accentDistral.clone().lerp(new Color('#ff2208'), scroll.overload * 0.55)
        : scroll.bright > 0.1
          ? accentDistral
          : accentVermillion
    backdropArc.material.color.copy(arcAccent)
    backdropArc.material.opacity =
      0.08 +
      scroll.signal * 0.3 +
      explosionVisual * 0.3 +
      scroll.bright * 0.15 +
      manualCharge * 0.12 +
      overloadVisual * 0.42

    // ground ring: shader pulse around coil base
    groundRing.material.uniforms.uTime!.value = time
    groundRing.material.uniforms.uSignal!.value = Math.max(
      scroll.signal,
      explosionVisual * 0.8 + manualCharge * 0.5,
      overloadVisual * 1.05
    )
    groundRing.material.uniforms.uColor!.value.copy(arcAccent)

    // fog tightens during signal
    if (scene.fog && 'density' in scene.fog) {
      scene.fog.density = 0.085 + scroll.signal * 0.04
    }
  }

  const killIntroForFlashHandoff: Stage['killIntroForFlashHandoff'] = () => {
    introKilledForFlashHandoff = true
    scene.visible = false
    grid.mesh.visible = false
    backdropArc.mesh.visible = false
    groundRing.mesh.visible = false
    breathe.intensity = 0
    teslaCoil.killIntroForFlashHandoff()
  }

  const dispose = () => {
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
      uColor: { value: new Color('#ff5b3a') },
      uCenter: { value: new Vector3(0, 0, 0) }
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
      uniform vec3 uColor;
      uniform vec3 uCenter;

      float gridLine(vec2 coord, float thickness) {
        vec2 g = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
        float line = min(g.x, g.y);
        return 1.0 - min(line / thickness, 1.0);
      }

      void main() {
        vec2 cell = vWorldPos.xz;
        float fine = gridLine(cell, 1.2);
        float coarse = gridLine(cell * 0.2, 1.6) * 0.6;
        float intensity = max(fine * 0.6, coarse);

        float dist = length(vWorldPos.xz - uCenter.xz);
        float fade = 1.0 - smoothstep(4.0, 22.0, dist);
        intensity *= fade;

        // ring pulse near origin during signal
        float pulse = sin(dist * 1.6 - uTime * 2.4);
        float ring = smoothstep(0.94, 1.0, pulse) * uSignal;
        intensity = max(intensity, ring * fade * 0.7);

        if (intensity < 0.005) discard;

        vec3 base = mix(vec3(0.42, 0.46, 0.55), uColor, uSignal * 0.7);
        gl_FragColor = vec4(base, intensity * (0.42 + uSignal * 0.5));
      }
    `
  })

  const mesh = new Mesh(geometry, material)
  mesh.position.y = -0.85
  return { mesh, material }
}

function createBackdropArc() {
  // half-torus standing vertically behind the coil, additive bloom anchor
  const geometry = new TorusGeometry(6, 0.04, 8, 96, Math.PI)
  const material = new MeshBasicMaterial({
    color: new Color('#ff5b3a'),
    transparent: true,
    opacity: 0.18,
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
      uColor: { value: new Color('#ff5b3a') }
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
        // low idle brightness; ramps with signal
        float intensity = band * (0.12 + 0.55 * uSignal) * (0.7 + 0.3 * pulse);
        gl_FragColor = vec4(uColor, intensity);
      }
    `
  })

  const mesh = new Mesh(geometry, material)
  mesh.position.y = -0.83 // just above grid floor (-0.85) to avoid z-fight
  return { mesh, material }
}
