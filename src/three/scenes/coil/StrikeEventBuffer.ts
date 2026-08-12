import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshBasicMaterial
} from 'three'
import type { StrikeEventSink } from '../lightning/boltTargeting'
import { STRIKE_CORE, STRIKE_EMBER, STRIKE_GLOW } from '../../palette'
import { FLOOR_SURFACE_Y } from '../environment/stageConstants'
import { LITE_STRIKE_OPACITY_BOOST } from '../../core/liteTierConstants'
import { RAILING_RADIUS } from './teslaCoilConstants'

export interface StrikeEventBuffer extends StrikeEventSink {
  group: Group
  tick: (time: number, visibility: number, reducedMotion: boolean) => void
  reset: () => void
  dispose: () => void
}

interface PoolSlot {
  birth: number
  life: number
  strength: number
  x: number
  z: number
}

const tmpColor = new Color()
const tmpMatrix = new Matrix4()

function biasStrikeToRailingPeriphery(
  x: number,
  z: number,
  strength: number,
  rng: () => number = Math.random
): { x: number; z: number } {
  const r = Math.hypot(x, z)
  const angle = r > 1e-5 ? Math.atan2(z, x) : rng() * Math.PI * 2
  const rimTarget = RAILING_RADIUS * MathUtils.lerp(0.76, 0.97, strength)
  const centerWeight = MathUtils.clamp(1 - r / (RAILING_RADIUS * 0.92), 0, 1)
  const pushT = centerWeight * MathUtils.lerp(0.55, 0.82, strength)
  const biasedR = MathUtils.lerp(r, rimTarget, pushT)
  const jitter = (rng() - 0.5) * RAILING_RADIUS * 0.04
  return {
    x: Math.cos(angle) * (biasedR + jitter),
    z: Math.sin(angle) * (biasedR + jitter)
  }
}

export function createStrikeEventBuffer(opts: { lite?: boolean } = {}): StrikeEventBuffer {
  const group = new Group()
  group.visible = false

  const lite = opts.lite ?? false
  const capacity = lite ? 8 : 16
  const floorY = FLOOR_SURFACE_Y
  const strikeOpacityBoost = lite ? LITE_STRIKE_OPACITY_BOOST : 1

  const geometry = new CircleGeometry(1, 20)
  geometry.rotateX(-Math.PI / 2)

  const material = new MeshBasicMaterial({
    color: STRIKE_GLOW.clone(),
    transparent: true,
    opacity: 1,
    vertexColors: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    toneMapped: false
  })

  const instanced = new InstancedMesh(geometry, material, capacity)
  instanced.frustumCulled = false
  instanced.renderOrder = 22
  instanced.instanceMatrix.setUsage(DynamicDrawUsage)
  instanced.count = 0
  group.add(instanced)

  const slots: PoolSlot[] = []
  for (let i = 0; i < capacity; i += 1) {
    slots.push({ birth: -1, life: 0, strength: 0, x: 0, z: 0 })
  }

  const push: StrikeEventSink['push'] = (event) => {
    let idx = -1
    let oldestBirth = Infinity
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!
      const age = event.time - slot.birth
      if (slot.birth < 0 || age >= slot.life) {
        idx = i
        break
      }
      if (slot.birth < oldestBirth) {
        oldestBirth = slot.birth
        idx = i
      }
    }
    if (idx < 0) return

    const slot = slots[idx]!
    slot.life = MathUtils.lerp(0.8, 1.2, MathUtils.clamp(event.strength, 0, 1))
    slot.birth = event.time - Math.random() * slot.life * 0.18
    slot.strength = event.strength
    const biased = biasStrikeToRailingPeriphery(
      event.position.x,
      event.position.z,
      event.strength
    )
    slot.x = biased.x
    slot.z = biased.z
    group.visible = true
  }

  const reset = () => {
    group.visible = false
    instanced.count = 0
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!
      slot.birth = -1
      slot.life = 0
      slot.strength = 0
    }
  }

  const tick = (time: number, visibility: number, reducedMotion: boolean) => {
    if (visibility <= 0.001) {
      group.visible = false
      instanced.count = 0
      return
    }

    const maxVisible = reducedMotion ? Math.ceil(capacity * 0.45) : capacity
    const motionScale = reducedMotion ? 0.55 : 1
    let activeCount = 0
    let visibleCount = 0

    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!

      if (slot.birth < 0) continue

      const age = time - slot.birth
      if (age < 0 || age >= slot.life) {
        slot.birth = -1
        continue
      }

      if (activeCount >= maxVisible) continue
      activeCount += 1

      const t = age / slot.life
      const envelope = Math.sin(t * Math.PI)
      const radius = MathUtils.lerp(0.18, 0.68, slot.strength) * (0.68 + envelope * 0.58)
      const opacity =
        envelope * visibility * motionScale * (0.98 + slot.strength * 0.62) * strikeOpacityBoost

      if (opacity <= 0.004) continue

      tmpColor
        .copy(STRIKE_GLOW)
        .lerp(STRIKE_CORE, envelope * 0.32)
        .lerp(STRIKE_EMBER, (1 - t) * 0.1)
        .multiplyScalar(6.2 * opacity)

      tmpMatrix.makeScale(radius * 2, radius * 2, 1)
      tmpMatrix.setPosition(slot.x, floorY, slot.z)
      instanced.setMatrixAt(visibleCount, tmpMatrix)
      instanced.setColorAt(visibleCount, tmpColor)
      visibleCount += 1
    }

    instanced.count = visibleCount
    if (visibleCount > 0) {
      instanced.instanceMatrix.needsUpdate = true
      if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
      group.visible = true
    } else {
      group.visible = false
    }
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
    instanced.dispose()
  }

  return { group, push, tick, reset, dispose }
}
