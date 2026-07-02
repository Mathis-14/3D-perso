import { Color, Group, MathUtils, Vector3 } from 'three'
import { RibbonBoltBatch, type RibbonBoltSettings } from './RibbonBoltBatch'
import { BOLT_EDGE } from '../../palette'
import {
  pickByMode,
  pickWeightedMode,
  type BoltMode,
  type BoltPhaseProfile,
  type CoilBoltAnchors,
  type PickContext,
  type ReachSpec
} from './boltTargeting'

interface RimSpec {
  center: Vector3
  radius: number
  y: number
}

interface PoolOptions {
  rim: RimSpec
  reach: ReachSpec
  count: number
  stagger: number
  lite?: boolean
  anchors: CoilBoltAnchors
}

const DEFAULTS: Omit<PoolOptions, 'anchors'> = {
  rim: { center: new Vector3(0, 1.6, 0), radius: 0.85, y: 1.6 },
  reach: { min: 1.8, max: 3.2 },
  count: 12,
  stagger: 0.12
}

const TRUNK_POINTS = 65
const BRANCH_COUNT = 6
const BRANCH_POINTS = 17
const BASE_WIDTH = 0.085
const CHARGE_CORE_BOOST = 8.4

const idleSettings: RibbonBoltSettings = {
  trunkDisplacement: 0.32,
  branchCount: 2,
  branchLength: 0.8
}

const maxSettings: RibbonBoltSettings = {
  trunkDisplacement: 0.55,
  branchCount: 6,
  branchLength: 1.2
}

const settingsScratch: RibbonBoltSettings = { ...idleSettings }

export type { BoltPhaseProfile, PickContext }

export interface LightningPool {
  group: Group
  tick: (time: number, profile: BoltPhaseProfile, pickCtx: PickContext) => void
  setColor: (color: Color) => void
  setCoreColor: (color: Color) => void
  dispose: () => void
}

interface PooledBolt {
  birth: number
  life: number
  source: Vector3
  dest: Vector3
  mode: BoltMode
}

export function createLightningPool(opts: Partial<PoolOptions> & { anchors: CoilBoltAnchors }): LightningPool {
  const config: PoolOptions = {
    rim: opts.rim ?? DEFAULTS.rim,
    reach: opts.reach ?? DEFAULTS.reach,
    count: opts.count ?? (opts.lite ? 6 : 12),
    stagger: opts.stagger ?? DEFAULTS.stagger,
    lite: opts.lite,
    anchors: opts.anchors
  }
  const group = new Group()

  const batch = new RibbonBoltBatch({
    slots: config.count,
    trunkPoints: TRUNK_POINTS,
    branchCount: BRANCH_COUNT,
    branchPoints: BRANCH_POINTS,
    baseWidth: BASE_WIDTH,
    glowColor: BOLT_EDGE,
    coreBoost: CHARGE_CORE_BOOST
  })
  group.add(batch.mesh)

  const bolts: PooledBolt[] = []
  for (let i = 0; i < config.count; i += 1) {
    bolts.push({
      birth: -i * config.stagger,
      life: lifeFor(0),
      source: new Vector3(),
      dest: new Vector3(),
      mode: 'downwardColumn'
    })
  }

  const tick = (time: number, profile: BoltPhaseProfile, pickCtx: PickContext) => {
    const visible = profile.intensity > 0.02 && profile.activeSlots > 0
    group.visible = visible
    if (!visible) {
      return
    }

    lerpSettings(profile.branchT, settingsScratch)
    batch.setTime(time)
    batch.setGlobalIntensity(1.22 + 0.78 * profile.intensity)
    batch.setWidthScale(1.28 + profile.intensity * 0.62)

    const active = Math.min(profile.activeSlots, bolts.length)
    const ctx: PickContext = {
      ...pickCtx,
      reach: profile.reach,
      reachScale: pickCtx.reachScale
    }

    for (let i = 0; i < active; i += 1) {
      const slot = bolts[i]!
      const t = (time - slot.birth) / slot.life

      if (t >= 1) {
        slot.birth = time
        slot.life = lifeFor(profile.intensity) * profile.lifeScale
        slot.mode = pickWeightedMode(profile.modeWeights, ctx.rng)
        pickByMode(slot.mode, ctx, slot.source, slot.dest)
        batch.spawnSlot(i, slot.source, slot.dest, settingsScratch, slot.birth, slot.life, 1, 1)
      } else if (t >= 0) {
        const rejitterRate = profile.rejitterRate
        if (Math.random() < rejitterRate) {
          pickByMode(slot.mode, ctx, slot.source, slot.dest)
          batch.rejitterSlot(i, slot.source, slot.dest, settingsScratch, time, 1)
        }
      }
    }

    for (let i = active; i < bolts.length; i += 1) {
      batch.clearSlot(i)
    }
  }

  const setColor = (color: Color) => {
    batch.setGlowColor(color)
  }

  const setCoreColor = (color: Color) => {
    batch.setCoreColor(color)
  }

  const dispose = () => {
    batch.dispose()
  }

  return { group, tick, setColor, setCoreColor, dispose }
}

function lifeFor(intensity: number): number {
  return MathUtils.lerp(0.7, 0.3, MathUtils.clamp(intensity, 0, 1))
}

function lerpSettings(branchT: number, out: RibbonBoltSettings): RibbonBoltSettings {
  const t = MathUtils.clamp(branchT, 0, 1)
  out.trunkDisplacement = MathUtils.lerp(
    idleSettings.trunkDisplacement,
    maxSettings.trunkDisplacement,
    t
  )
  out.branchCount = Math.round(MathUtils.lerp(idleSettings.branchCount, maxSettings.branchCount, t))
  out.branchLength = MathUtils.lerp(idleSettings.branchLength, maxSettings.branchLength, t)
  return out
}
