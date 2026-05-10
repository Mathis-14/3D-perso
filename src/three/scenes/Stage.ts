import {
  AmbientLight,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  Vector3
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'

export interface Stage {
  scene: Scene
  tick: (
    time: number,
    scroll: ScrollState,
    pointer: PointerState,
    reducedMotion: boolean
  ) => void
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

  // key rim from behind-right, warm
  const rim = new DirectionalLight('#ff8a6a', 1.6)
  rim.position.set(3.4, 2.2, -2.6)
  scene.add(rim)

  // fill from front-left, cool, very low
  const fill = new DirectionalLight('#9fb6ff', 0.25)
  fill.position.set(-2.6, 1.4, 3.2)
  scene.add(fill)

  // floor breathe light (fakes ground bounce)
  const breathe = new PointLight('#ff5b3a', 0.0, 6, 1.6)
  breathe.position.set(0, -0.4, 0)
  scene.add(breathe)

  const capsule = createCapsule()
  scene.add(capsule.mesh)

  const grid = createGridFloor()
  scene.add(grid.mesh)

  const tick: Stage['tick'] = (time, scroll, pointer, reducedMotion) => {
    const breathePulse = 0.5 + 0.5 * Math.sin(time * 0.6)
    const intro = 1 - scroll.signal

    // capsule: slow rotate during intro, vibration during signal, hidden during distral
    const introVisible = 1 - scroll.distral
    capsule.material.opacity = introVisible
    capsule.mesh.visible = introVisible > 0.02

    if (!reducedMotion) {
      capsule.mesh.rotation.y = time * 0.18 + pointer.current.x * 0.12
      capsule.mesh.rotation.x = Math.sin(time * 0.34) * 0.08 + pointer.current.y * 0.05
    }

    const vibration = scroll.signal * (1 - scroll.explosion)
    capsule.mesh.position.x = (Math.sin(time * 18) * 0.012 + Math.cos(time * 22) * 0.008) * vibration
    capsule.mesh.position.y = (Math.sin(time * 21) * 0.01) * vibration
    capsule.material.emissiveIntensity = 0.02 + scroll.signal * 0.6 + breathePulse * 0.05 * scroll.signal

    // grid pulses faintly with time, more during signal
    grid.material.uniforms.uTime!.value = time
    grid.material.uniforms.uSignal!.value = scroll.signal
    grid.material.uniforms.uColor!.value.copy(
      scroll.distral > 0.1 ? accentDistral : accentVermillion
    )

    // floor breathe light intensifies with signal
    breathe.intensity = scroll.signal * 2.4 + scroll.explosion * 4.0
    breathe.color.copy(scroll.distral > 0.1 ? accentDistral : accentVermillion)

    // fog tightens during signal
    if (scene.fog && 'density' in scene.fog) {
      scene.fog.density = 0.085 + scroll.signal * 0.04 + intro * 0
    }
  }

  const dispose = () => {
    capsule.mesh.geometry.dispose()
    capsule.material.dispose()
    grid.mesh.geometry.dispose()
    grid.material.dispose()
  }

  return { scene, tick, dispose }
}

function createCapsule() {
  const geometry = new CapsuleGeometry(0.62, 1.35, 12, 32)
  const material = new MeshPhysicalMaterial({
    color: new Color('#1a1d23'),
    metalness: 0.92,
    roughness: 0.28,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
    emissive: new Color('#ff5b3a'),
    emissiveIntensity: 0.02,
    transparent: true,
    opacity: 1
  })
  const mesh = new Mesh(geometry, material)
  mesh.position.set(0, 0.05, 0)
  mesh.castShadow = false
  mesh.receiveShadow = false
  return { mesh, material }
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
