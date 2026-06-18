import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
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
  material: MeshBasicMaterial
  baseY: number
  baseScale: number
  driftPhase: number
}

interface OverloadSmokeOptions {
  lite?: boolean
}

const smokeTint = new Color('#7a96c6')
const smokeCore = new Color('#b8d4ec')

export function createOverloadSmoke(opts: OverloadSmokeOptions = {}): OverloadSmoke {
  const group = new Group()
  group.visible = false

  const layerCount = opts.lite ? 1 : 5
  const layers: SmokeLayer[] = []

  for (let i = 0; i < layerCount; i += 1) {
    const t = layerCount === 1 ? 0.5 : i / (layerCount - 1)
    const width = MathUtils.lerp(2.8, 5.6, t)
    const height = MathUtils.lerp(2.2, 4.4, t)
    const geometry = new PlaneGeometry(width, height)
    const material = new MeshBasicMaterial({
      color: smokeTint.clone().lerp(smokeCore, t * 0.35),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide
    })
    const mesh = new Mesh(geometry, material)
    mesh.renderOrder = -2
    mesh.rotation.y = MathUtils.lerp(-0.42, 0.42, t)
    mesh.position.set(
      MathUtils.lerp(-0.35, 0.35, t),
      MathUtils.lerp(-0.55, 1.35, t),
      MathUtils.lerp(-0.28, 0.42, t)
    )
    group.add(mesh)
    layers.push({
      mesh,
      material,
      baseY: mesh.position.y,
      baseScale: MathUtils.lerp(0.82, 1.08, t),
      driftPhase: i * 1.37
    })
  }

  let active = false
  const origin = new Vector3()

  const fire: OverloadSmoke['fire'] = (o) => {
    active = true
    group.visible = true
    origin.copy(o)
    group.position.copy(origin)
    for (const layer of layers) {
      layer.material.opacity = 0
      layer.mesh.position.y = layer.baseY
      layer.mesh.scale.setScalar(layer.baseScale)
    }
  }

  const reset: OverloadSmoke['reset'] = () => {
    active = false
    group.visible = false
    for (const layer of layers) layer.material.opacity = 0
  }

  const tick: OverloadSmoke['tick'] = (age, bright, sceneDissolved) => {
    if (!active) return
    if (age < 0 || sceneDissolved || age >= SMOKE_FADE_END) {
      reset()
      return
    }

    if (age < SMOKE_RAMP_START) {
      group.visible = true
      for (const layer of layers) layer.material.opacity = 0
      return
    }

    const rampIn = smoothstep01(age, SMOKE_RAMP_START, SMOKE_PEAK_START)
    const hold = 1 - smoothstep01(age, SMOKE_PEAK_END, SMOKE_FADE_START)
    const fadeOut = 1 - smoothstep01(age, SMOKE_FADE_START, SMOKE_FADE_END)
    const revealFade = 1 - MathUtils.clamp(bright * 1.28, 0, 1)
    const envelope = MathUtils.clamp(rampIn * hold * fadeOut * revealFade, 0, 1)

    group.visible = true
    const swell = smoothstep01(age, SMOKE_RAMP_START, SMOKE_PEAK_END)

    for (let i = 0; i < layers.length; i += 1) {
      const layer = layers[i]!
      const layerT = layers.length === 1 ? 0.5 : i / (layers.length - 1)
      const layerDelay = layerT * 0.18
      const localRamp = smoothstep01(age - layerDelay, SMOKE_RAMP_START, SMOKE_PEAK_START)
      const opacity = envelope * localRamp * MathUtils.lerp(0.14, 0.28, layerT)
      layer.material.opacity = opacity
      layer.mesh.position.y = layer.baseY + swell * MathUtils.lerp(0.12, 0.55, layerT)
      layer.mesh.position.x = Math.sin(age * 0.42 + layer.driftPhase) * 0.08 * swell
      layer.mesh.scale.setScalar(layer.baseScale * (1 + swell * 0.22))
    }
  }

  const dispose = () => {
    for (const layer of layers) {
      layer.mesh.geometry.dispose()
      layer.material.dispose()
    }
  }

  return { group, fire, reset, tick, dispose }
}
