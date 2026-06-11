import { Color, Group, MathUtils, Vector3 } from 'three'
import { RibbonBoltBatch, type RibbonBoltSettings } from './RibbonBoltBatch'
import { BOLT_EDGE } from '../../palette'

interface RimSpec {
  center: Vector3
  radius: number
  y: number
}

interface ReachSpec {
  min: number
  max: number
}

interface PoolOptions {
  rim: RimSpec
  reach: ReachSpec
  count: number
  stagger: number
}

const DEFAULTS: PoolOptions = {
  rim: { center: new Vector3(0, 1.6, 0), radius: 0.85, y: 1.6 },
  reach: { min: 1.8, max: 3.2 },
  count: 10,
  stagger: 0.12
}

// Fixed ribbon topology per bolt (see RibbonBoltBatch)
const TRUNK_POINTS = 65
const BRANCH_COUNT = 6
const BRANCH_POINTS = 17
const BASE_WIDTH = 0.055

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

export interface LightningPool {
  group: Group
  tick: (time: number, intensity: number) => void
  setColor: (color: Color) => void
  dispose: () => void
}

interface PooledBolt {
  birth: number
  life: number
  source: Vector3
  dest: Vector3
}

export function createLightningPool(opts: Partial<PoolOptions> = {}): LightningPool {
  const config: PoolOptions = {
    rim: opts.rim ?? DEFAULTS.rim,
    reach: opts.reach ?? DEFAULTS.reach,
    count: opts.count ?? DEFAULTS.count,
    stagger: opts.stagger ?? DEFAULTS.stagger
  }
  const group = new Group()

  const batch = new RibbonBoltBatch({
    slots: config.count,
    trunkPoints: TRUNK_POINTS,
    branchCount: BRANCH_COUNT,
    branchPoints: BRANCH_POINTS,
    baseWidth: BASE_WIDTH,
    glowColor: BOLT_EDGE
  })
  group.add(batch.mesh)

  const bolts: PooledBolt[] = []
  for (let i = 0; i < config.count; i += 1) {
    bolts.push({
      // negative births stagger the first wave of arcs
      birth: -i * config.stagger,
      life: lifeFor(0),
      source: new Vector3(),
      dest: new Vector3()
    })
  }

  const tick = (time: number, intensity: number) => {
    const visible = intensity > 0.02
    group.visible = visible
    if (!visible) {
      return
    }

    lerpSettings(intensity, settingsScratch)
    batch.setTime(time)
    batch.setGlobalIntensity(0.6 + 0.4 * intensity)

    for (let i = 0; i < bolts.length; i += 1) {
      const slot = bolts[i]!
      const t = (time - slot.birth) / slot.life

      if (t >= 1) {
        slot.birth = time
        slot.life = lifeFor(intensity)
        pickRimSource(config.rim, slot.source)
        pickRadialDest(slot.source, config.rim, config.reach, slot.dest)
        batch.spawnSlot(i, slot.source, slot.dest, settingsScratch, slot.birth, slot.life, 1, 1)
      } else if (t >= 0) {
        // slightly lower than the line-bolt rate: each rejitter now animates
        // over the crossfade window instead of teleporting
        const rejitterRate = 0.03 + intensity * 0.14
        if (Math.random() < rejitterRate) {
          batch.rejitterSlot(i, slot.source, slot.dest, settingsScratch, time, 1)
        }
      }
    }
  }

  const setColor = (color: Color) => {
    batch.setGlowColor(color)
  }

  const dispose = () => {
    batch.dispose()
  }

  return { group, tick, setColor, dispose }
}

function pickRimSource(rim: RimSpec, out: Vector3): Vector3 {
  const a = Math.random() * Math.PI * 2
  return out.set(
    rim.center.x + Math.cos(a) * rim.radius,
    rim.y + (Math.random() - 0.5) * 0.06,
    rim.center.z + Math.sin(a) * rim.radius
  )
}

function pickRadialDest(source: Vector3, rim: RimSpec, reach: ReachSpec, out: Vector3): Vector3 {
  const dx = source.x - rim.center.x
  const dz = source.z - rim.center.z
  const planar = Math.hypot(dx, dz) || 1
  const ox = dx / planar
  const oz = dz / planar
  // jitter the angle ±25° so neighboring bolts don't all aim parallel
  const jitterA = (Math.random() - 0.5) * Math.PI * (25 / 180) * 2
  const cs = Math.cos(jitterA)
  const sn = Math.sin(jitterA)
  const aimX = ox * cs - oz * sn
  const aimZ = ox * sn + oz * cs
  const len = MathUtils.lerp(reach.min, reach.max, Math.random())
  return out.set(
    source.x + aimX * len,
    source.y + (Math.random() - 0.5) * 0.6,
    source.z + aimZ * len
  )
}

function lifeFor(intensity: number): number {
  return MathUtils.lerp(0.7, 0.3, MathUtils.clamp(intensity, 0, 1))
}

function lerpSettings(intensity: number, out: RibbonBoltSettings): RibbonBoltSettings {
  const t = MathUtils.clamp(intensity, 0, 1)
  out.trunkDisplacement = MathUtils.lerp(
    idleSettings.trunkDisplacement,
    maxSettings.trunkDisplacement,
    t
  )
  out.branchCount = Math.round(MathUtils.lerp(idleSettings.branchCount, maxSettings.branchCount, t))
  out.branchLength = MathUtils.lerp(idleSettings.branchLength, maxSettings.branchLength, t)
  return out
}
