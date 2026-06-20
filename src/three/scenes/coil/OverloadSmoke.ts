import {
  AdditiveBlending,
  BackSide,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  ShaderMaterial,
  Vector3
} from 'three'
import {
  SMOKE_FADE_END,
  SMOKE_FADE_START,
  SMOKE_PEAK_END,
  SMOKE_PEAK_START,
  SMOKE_RAMP_START
} from '../../core/detonationTiming'
import { smoothstep01 } from './teslaCoilMath'

export interface OverloadSmoke {
  group: Group
  fire: (origin: Vector3) => void
  reset: () => void
  tick: (age: number, bright: number, sceneDissolved: boolean) => void
  dispose: () => void
}

interface SmokeLayer {
  mesh: Mesh
  material: ShaderMaterial
  baseX: number
  baseY: number
  baseZ: number
  baseRotY: number
  baseScale: number
  driftPhase: number
  peakOpacity: number
}

interface OverloadSmokeOptions {
  lite?: boolean
}

const smokeTint = new Color('#8aa8c8')
const smokeCore = new Color('#c8d8e8')
const smokeDeep = new Color('#5a7088')

const SMOKE_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SMOKE_SHELL_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float v = abs(vUv.y - 0.5) * 2.0;
    float vertical = 1.0 - smoothstep(0.68, 1.0, v);
    float rim = 1.0 - smoothstep(0.0, 0.22, abs(vUv.x - 0.5) * 2.0);
    float alpha = vertical * mix(0.55, 1.0, rim) * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`

function createShellMaterial(color: Color) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: BackSide,
    blending: NormalBlending,
    uniforms: {
      uColor: { value: color },
      uOpacity: { value: 0 }
    },
    vertexShader: SMOKE_VERTEX,
    fragmentShader: SMOKE_SHELL_FRAGMENT
  })
}

const SMOKE_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFalloff;
  uniform float uAspect;

  void main() {
    vec2 centered = vUv - 0.5;
    centered.x *= uAspect;
    float dist = length(centered) * 2.0;
    float core = 1.0 - smoothstep(0.0, uFalloff, dist);
    core = pow(core, 1.35);
    float alpha = core * uOpacity;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`

function createSmokeMaterial(color: Color, falloff: number, aspect: number, additive: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: additive ? AdditiveBlending : NormalBlending,
    uniforms: {
      uColor: { value: color },
      uOpacity: { value: 0 },
      uFalloff: { value: falloff },
      uAspect: { value: aspect }
    },
    vertexShader: SMOKE_VERTEX,
    fragmentShader: SMOKE_FRAGMENT
  })
}

function backLayerCount(layerCount: number) {
  return layerCount <= 2 ? 1 : 3
}

export function createOverloadSmoke(opts: OverloadSmokeOptions = {}): OverloadSmoke {
  const group = new Group()
  group.visible = false

  const layerCount = opts.lite ? 2 : 6
  const backCount = backLayerCount(layerCount)
  const layers: SmokeLayer[] = []

  for (let i = 0; i < layerCount; i += 1) {
    const t = i / (layerCount - 1)
    const isBack = i < backCount
    const width = MathUtils.lerp(2.6, 6.2, t)
    const height = MathUtils.lerp(2.4, 5.0, t)
    const aspect = width / height
    const geometry = new PlaneGeometry(width, height)
    const layerColor = isBack
      ? smokeDeep.clone().lerp(smokeTint, t * 0.45)
      : smokeTint.clone().lerp(smokeCore, (t - backCount / layerCount) * 1.1)
    const material = createSmokeMaterial(
      layerColor,
      MathUtils.lerp(0.72, 0.94, t),
      aspect,
      false
    )
    const mesh = new Mesh(geometry, material)
    mesh.renderOrder = 3
    const baseRotY = MathUtils.lerp(-0.48, 0.48, t)
    mesh.rotation.y = baseRotY
    const baseX = MathUtils.lerp(-0.42, 0.42, t)
    const baseY = MathUtils.lerp(-0.62, 1.48, t)
    const baseZ = MathUtils.lerp(-0.34, 0.46, t)
    mesh.position.set(baseX, baseY, baseZ)
    group.add(mesh)
    layers.push({
      mesh,
      material,
      baseX,
      baseY,
      baseZ,
      baseRotY,
      baseScale: MathUtils.lerp(0.78, 1.12, t),
      driftPhase: i * 1.37,
      peakOpacity: MathUtils.lerp(isBack ? 0.28 : 0.38, isBack ? 0.44 : 0.62, t)
    })
  }

  const shellHeight = opts.lite ? 1.85 : 2.15
  const shellRadius = opts.lite ? 0.58 : 0.68
  const shellGeom = new CylinderGeometry(shellRadius, shellRadius * 1.04, shellHeight, 32, 1, true)
  const shellColor = smokeDeep.clone().lerp(smokeTint, 0.42)
  const shellMat = createShellMaterial(shellColor)
  const shellMesh = new Mesh(shellGeom, shellMat)
  shellMesh.renderOrder = 4
  group.add(shellMesh)

  let active = false
  const origin = new Vector3()

  const fire: OverloadSmoke['fire'] = (o) => {
    active = true
    group.visible = true
    origin.copy(o)
    group.position.copy(origin)
    for (const layer of layers) {
      layer.material.uniforms.uOpacity!.value = 0
      layer.mesh.position.set(layer.baseX, layer.baseY, layer.baseZ)
      layer.mesh.rotation.y = layer.baseRotY
      layer.mesh.scale.setScalar(layer.baseScale)
    }
    shellMat.uniforms.uOpacity!.value = 0
  }

  const reset: OverloadSmoke['reset'] = () => {
    active = false
    group.visible = false
    for (const layer of layers) layer.material.uniforms.uOpacity!.value = 0
    shellMat.uniforms.uOpacity!.value = 0
  }

  const tick: OverloadSmoke['tick'] = (age, bright, sceneDissolved) => {
    if (!active) return
    if (age < 0 || sceneDissolved || age >= SMOKE_FADE_END) {
      reset()
      return
    }

    if (age < SMOKE_RAMP_START) {
      group.visible = true
      for (const layer of layers) layer.material.uniforms.uOpacity!.value = 0
      shellMat.uniforms.uOpacity!.value = 0
      return
    }

    const rampIn = smoothstep01(age, SMOKE_RAMP_START, SMOKE_PEAK_START)
    const hold = 1 - smoothstep01(age, SMOKE_PEAK_END, SMOKE_FADE_START)
    const fadeOut = 1 - smoothstep01(age, SMOKE_FADE_START, SMOKE_FADE_END)
    const revealFade = MathUtils.lerp(0.42, 1, 1 - MathUtils.clamp(bright * 1.28, 0, 1))
    const envelope = MathUtils.clamp(rampIn * hold * fadeOut * revealFade, 0, 1)

    group.visible = true
    const swell = smoothstep01(age, SMOKE_RAMP_START, SMOKE_PEAK_END)

    const shellPeak = opts.lite ? 0.58 : 0.68
    shellMat.uniforms.uOpacity!.value = envelope * shellPeak

    const liteOpacity = opts.lite ? 1.08 : 1

    for (let i = 0; i < layers.length; i += 1) {
      const layer = layers[i]!
      const layerT = i / (layers.length - 1)
      const layerDelay = layerT * 0.2
      const localRamp = smoothstep01(age - layerDelay, SMOKE_RAMP_START, SMOKE_PEAK_START)
      const opacity = envelope * localRamp * layer.peakOpacity * liteOpacity
      layer.material.uniforms.uOpacity!.value = opacity

      const yLift = swell * MathUtils.lerp(0.14, 0.62, layerT)
      const drift = swell * MathUtils.lerp(0.06, 0.14, layerT)
      layer.mesh.position.y = layer.baseY + yLift
      layer.mesh.position.x = layer.baseX + Math.sin(age * 0.4 + layer.driftPhase) * drift
      layer.mesh.position.z = layer.baseZ + Math.cos(age * 0.36 + layer.driftPhase * 1.1) * drift * 0.85

      const rotSwell = swell * MathUtils.lerp(0.08, 0.22, layerT)
      layer.mesh.rotation.y =
        layer.baseRotY + age * 0.055 * rotSwell + Math.sin(age * 0.14 + layer.driftPhase) * 0.06 * swell

      const scaleSwell = 1 + swell * MathUtils.lerp(0.18, 0.34, layerT)
      layer.mesh.scale.setScalar(layer.baseScale * scaleSwell)
    }
  }

  const dispose = () => {
    shellGeom.dispose()
    shellMat.dispose()
    for (const layer of layers) {
      layer.mesh.geometry.dispose()
      layer.material.dispose()
    }
  }

  return { group, fire, reset, tick, dispose }
}
