import { Color, Group, MathUtils, PointLight, Vector3 } from 'three'
import { RibbonBoltBatch, type RibbonBoltSettings } from '../lightning/RibbonBoltBatch'
import {
  ARC_LIGHT,
  BOLT_CORE,
  BOLT_EDGE,
  STRIKE_CORE,
  STRIKE_EMBER,
  STRIKE_GLOW,
  STRIKE_LIGHT
} from '../../palette'
import {
  pickByMode,
  type BoltMode,
  type BoltSlotSpec,
  type CoilBoltAnchors,
  type PickContext,
  type StrikeEventSink
} from '../lightning/boltTargeting'
import {
  OVERLOAD_SLOT_PALETTE_FULL,
  OVERLOAD_SLOT_PALETTE_LITE,
  strikeSlotIndices
} from '../lightning/overloadSlotPalette'

export interface OverloadLightning {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (
    time: number,
    dt: number,
    overload: number,
    reducedMotion: boolean,
    pickCtx: PickContext
  ) => void
  shakeAmount: () => number
  dispose: () => void
}

const tmpGlow = new Color()
const tmpCore = new Color()
const settingsScratch: RibbonBoltSettings = { trunkDisplacement: 1, branchCount: 10, branchLength: 2 }

interface StormSlot {
  birth: number
  life: number
  source: Vector3
  dest: Vector3
  strength: number
  mode: BoltMode
  colorChannel: 'main' | 'strike'
  strikeLocalIdx: number
}

export function createOverloadLightning(opts: {
  lite?: boolean
  anchors: CoilBoltAnchors
  strikeRadius?: number
  strikeBuffer?: StrikeEventSink
}): OverloadLightning {
  const group = new Group()
  group.visible = false

  const lite = opts.lite ?? false
  const palette: readonly BoltSlotSpec[] = lite
    ? OVERLOAD_SLOT_PALETTE_LITE
    : OVERLOAD_SLOT_PALETTE_FULL
  const count = palette.length
  const strikeIndices = strikeSlotIndices(palette)
  const strikeCount = strikeIndices.length
  const strikeGlobalToLocal = new Map<number, number>()
  for (let i = 0; i < strikeIndices.length; i += 1) {
    strikeGlobalToLocal.set(strikeIndices[i]!, i)
  }

  const branchSlots = lite ? 5 : 10
  const branchPoints = lite ? 9 : 17
  const reachMin = lite ? 4.6 : 6.0
  const reachMax = lite ? 10.5 : 18.0

  const light = new PointLight(ARC_LIGHT, 0, 28, 1.15)
  light.visible = false
  group.add(light)

  const mainBatch = new RibbonBoltBatch({
    slots: count,
    trunkPoints: lite ? 33 : 65,
    branchCount: branchSlots,
    branchPoints,
    baseWidth: 0.08,
    glowColor: BOLT_EDGE
  })
  group.add(mainBatch.mesh)

  const strikeBatch = new RibbonBoltBatch({
    slots: strikeCount,
    trunkPoints: lite ? 33 : 65,
    branchCount: branchSlots,
    branchPoints,
    baseWidth: 0.08,
    glowColor: STRIKE_GLOW,
    coreColor: STRIKE_CORE,
    coreBoost: 1.2
  })
  group.add(strikeBatch.mesh)

  const strikeLights: PointLight[] = []
  for (let i = 0; i < strikeCount; i += 1) {
    const strikeLight = new PointLight(STRIKE_LIGHT, 0, 18, 1.2)
    strikeLight.visible = false
    group.add(strikeLight)
    strikeLights.push(strikeLight)
  }

  const slots: StormSlot[] = []
  for (let i = 0; i < count; i += 1) {
    const spec = palette[i]!
    slots.push({
      birth: 0,
      life: 0.2,
      source: new Vector3(),
      dest: new Vector3(),
      strength: spec.strength,
      mode: spec.mode,
      colorChannel: spec.colorChannel,
      strikeLocalIdx: strikeGlobalToLocal.get(i) ?? -1
    })
  }

  void (opts.strikeRadius ?? opts.anchors.strikeProxy.radius)

  let active = false
  let fireTime = -1
  const origin = new Vector3()
  let _shake = 0

  const spawnSlot = (
    globalIdx: number,
    slot: StormSlot,
    time: number,
    reachScale: number,
    pickCtx: PickContext
  ) => {
    const ctx: PickContext = { ...pickCtx, reachScale }
    const effectiveMode =
      slot.mode === 'cageStrike' && pickCtx.cageAlive !== undefined && pickCtx.cageAlive < 0.15
        ? 'radial'
        : slot.mode
    pickByMode(effectiveMode, ctx, slot.source, slot.dest)

    if (slot.colorChannel === 'strike' && slot.strikeLocalIdx >= 0) {
      mainBatch.clearSlot(globalIdx)
      strikeBatch.spawnSlot(
        slot.strikeLocalIdx,
        slot.source,
        slot.dest,
        settingsScratch,
        slot.birth,
        slot.life,
        1,
        slot.strength
      )
      if (opts.strikeBuffer && (!pickCtx.reducedMotion || Math.random() < 0.5)) {
        opts.strikeBuffer.push({
          position: slot.dest.clone(),
          time,
          strength: slot.strength
        })
      }
    } else {
      if (slot.strikeLocalIdx >= 0) strikeBatch.clearSlot(slot.strikeLocalIdx)
      mainBatch.spawnSlot(
        globalIdx,
        slot.source,
        slot.dest,
        settingsScratch,
        slot.birth,
        slot.life,
        1,
        slot.strength
      )
    }
  }

  const fire: OverloadLightning['fire'] = (o, time) => {
    active = true
    fireTime = time
    origin.copy(o)
    group.visible = true
    light.visible = true
    light.position.copy(o)
    _shake = 1
    settingsFor(1, false, settingsScratch)
    const pickCtx: PickContext = {
      anchors: opts.anchors,
      reach: { min: reachMin, max: reachMax },
      reachScale: 0.92
    }
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!
      slot.life = lifeFor(1)
      slot.birth = time - (i % 24) * 0.004 - slot.life * 0.45
      spawnSlot(i, slot, time, 0.92, pickCtx)
    }
  }

  const reset: OverloadLightning['reset'] = () => {
    active = false
    group.visible = false
    light.visible = false
    light.intensity = 0
    for (const strikeLight of strikeLights) {
      strikeLight.visible = false
      strikeLight.intensity = 0
    }
    _shake = 0
    for (let i = 0; i < slots.length; i += 1) {
      mainBatch.clearSlot(i)
    }
    for (let i = 0; i < strikeCount; i += 1) {
      strikeBatch.clearSlot(i)
    }
  }

  const tick: OverloadLightning['tick'] = (time, dt, overload, reducedMotion, pickCtx) => {
    if (!active) return
    const o = MathUtils.clamp(overload, 0, 1)
    const elapsed = time - fireTime
    const decay = 1 - MathUtils.smoothstep(elapsed, 3.05, 4.05)

    light.intensity = (reducedMotion ? 6 : 22 + o * 42) * (0.25 + o) * decay
    light.color.setRGB(0.62 + o * 0.28, 0.72 + o * 0.24, 1.0)

    const peakOpacity = reducedMotion ? 0.14 + o * 0.14 : 0.34 + o * 0.28
    settingsFor(o, reducedMotion, settingsScratch)

    mainBatch.setTime(time)
    strikeBatch.setTime(time)
    const globalIntensity = reducedMotion && o < 0.05 ? 0 : peakOpacity * decay
    mainBatch.setGlobalIntensity(globalIntensity)
    strikeBatch.setGlobalIntensity(globalIntensity * 1.05)

    tmpGlow.copy(BOLT_EDGE).lerp(BOLT_CORE, 0.25 + o * 0.55)
    mainBatch.setGlowColor(tmpGlow)

    const strikeLerp = 0.25 + o * 0.55
    tmpGlow.copy(STRIKE_GLOW).lerp(STRIKE_CORE, strikeLerp)
    strikeBatch.setGlowColor(tmpGlow)
    tmpCore.copy(STRIKE_EMBER).lerp(STRIKE_CORE, strikeLerp)
    strikeBatch.setCoreColor(tmpCore)

    const reachScale = MathUtils.lerp(0.75, 1.08, o)
    const ctx: PickContext = {
      ...pickCtx,
      reach: { min: reachMin, max: reachMax },
      reachScale,
      reducedMotion
    }

    if (!(reducedMotion && o < 0.05)) {
      for (let i = 0; i < slots.length; i += 1) {
        const slot = slots[i]!
        const age = time - slot.birth
        if (age < 0) continue
        const t = age / slot.life
        if (t >= 1 && o > 0.02 && decay > 0.03) {
          slot.life = lifeFor(o)
          slot.birth = time - slot.life * 0.22
          spawnSlot(i, slot, time, reachScale, ctx)
        } else if (t >= 0 && t < 1) {
          const rejitter = 0.05 + o * 0.09
          if (Math.random() < rejitter) {
            const effectiveMode =
              slot.mode === 'cageStrike' && ctx.cageAlive !== undefined && ctx.cageAlive < 0.15
                ? 'radial'
                : slot.mode
            pickByMode(effectiveMode, ctx, slot.source, slot.dest)
            if (slot.colorChannel === 'strike' && slot.strikeLocalIdx >= 0) {
              strikeBatch.rejitterSlot(
                slot.strikeLocalIdx,
                slot.source,
                slot.dest,
                settingsScratch,
                time,
                slot.strength
              )
            } else {
              mainBatch.rejitterSlot(i, slot.source, slot.dest, settingsScratch, time, slot.strength)
            }
          }
        }
      }
    }

    _shake = reducedMotion ? 0 : Math.max(0, _shake - dt * 0.5)

    if (!reducedMotion) {
      const strikeIntensity = (6 + o * 14) * (0.25 + o) * decay
      for (let local = 0; local < strikeCount; local += 1) {
        const globalIdx = strikeIndices[local]!
        const slot = slots[globalIdx]!
        const strikeLight = strikeLights[local]!
        strikeLight.visible = true
        strikeLight.position.copy(slot.dest)
        strikeLight.intensity = strikeIntensity * slot.strength
      }
    } else {
      for (const strikeLight of strikeLights) {
        strikeLight.visible = false
        strikeLight.intensity = 0
      }
    }

    if (elapsed > 2.8 && o < 0.05) {
      reset()
    }
  }

  const dispose = () => {
    mainBatch.dispose()
    strikeBatch.dispose()
  }

  return { group, fire, reset, tick, shakeAmount: () => _shake, dispose }
}

function settingsFor(
  overload: number,
  reducedMotion: boolean,
  out: RibbonBoltSettings
): RibbonBoltSettings {
  const t = MathUtils.clamp(overload, 0, 1)
  out.trunkDisplacement = MathUtils.lerp(0.65, 1.45, t)
  out.branchCount = reducedMotion ? 5 : Math.round(MathUtils.lerp(6, 10, t))
  out.branchLength = MathUtils.lerp(1.4, 3.2, t)
  return out
}

function lifeFor(overload: number) {
  return MathUtils.lerp(0.5, 0.26, MathUtils.clamp(overload, 0, 1))
}
