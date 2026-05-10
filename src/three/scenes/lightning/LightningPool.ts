import { Color, Group, MathUtils, Vector3 } from 'three'
import { Bolt, type BoltSettings } from './Bolt'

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

const idleSettings: BoltSettings = {
  trunkPasses: 4,
  trunkDisplacement: 0.32,
  branchCount: 2,
  branchLength: 0.8,
  branchPasses: 3
}

const maxSettings: BoltSettings = {
  trunkPasses: 6,
  trunkDisplacement: 0.55,
  branchCount: 6,
  branchLength: 1.2,
  branchPasses: 4
}

export interface LightningPool {
  group: Group
  tick: (time: number, intensity: number) => void
  setColor: (color: Color) => void
  dispose: () => void
}

interface PooledBolt {
  bolt: Bolt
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
  const baseColor = new Color('#fff5e8')

  const bolts: PooledBolt[] = []
  for (let i = 0; i < config.count; i += 1) {
    const bolt = new Bolt(baseColor)
    group.add(bolt.mesh)
    const source = pickRimSource(config.rim)
    bolts.push({
      bolt,
      birth: -i * config.stagger,
      life: lifeFor(0),
      source,
      dest: pickRadialDest(source, config.rim, config.reach)
    })
  }

  const tick = (time: number, intensity: number) => {
    const visible = intensity > 0.02
    group.visible = visible
    if (!visible) {
      return
    }

    const settings = lerpSettings(intensity)
    const peakOpacity = 0.6 + 0.4 * intensity

    for (const slot of bolts) {
      const t = (time - slot.birth) / slot.life

      if (t >= 1) {
        slot.birth = time
        slot.life = lifeFor(intensity)
        slot.source = pickRimSource(config.rim)
        slot.dest = pickRadialDest(slot.source, config.rim, config.reach)
        slot.bolt.regenerate(slot.source, slot.dest, settings)
      } else if (t >= 0) {
        const rejitterRate = 0.04 + intensity * 0.18
        if (Math.random() < rejitterRate) {
          slot.bolt.regenerate(slot.source, slot.dest, settings)
        }
        slot.bolt.setEnvelope(t, peakOpacity)
      } else {
        slot.bolt.setEnvelope(0, 0)
      }
    }
  }

  const setColor = (color: Color) => {
    baseColor.copy(color)
    for (const slot of bolts) {
      slot.bolt.setColor(color)
    }
  }

  const dispose = () => {
    for (const slot of bolts) {
      slot.bolt.dispose()
    }
  }

  return { group, tick, setColor, dispose }
}

function pickRimSource(rim: RimSpec): Vector3 {
  const a = Math.random() * Math.PI * 2
  return new Vector3(
    rim.center.x + Math.cos(a) * rim.radius,
    rim.y + (Math.random() - 0.5) * 0.06,
    rim.center.z + Math.sin(a) * rim.radius
  )
}

function pickRadialDest(source: Vector3, rim: RimSpec, reach: ReachSpec): Vector3 {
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
  return new Vector3(
    source.x + aimX * len,
    source.y + (Math.random() - 0.5) * 0.6,
    source.z + aimZ * len
  )
}

function lifeFor(intensity: number): number {
  return MathUtils.lerp(0.7, 0.3, MathUtils.clamp(intensity, 0, 1))
}

function lerpSettings(intensity: number): BoltSettings {
  const t = MathUtils.clamp(intensity, 0, 1)
  return {
    trunkPasses: Math.round(MathUtils.lerp(idleSettings.trunkPasses, maxSettings.trunkPasses, t)),
    trunkDisplacement: MathUtils.lerp(idleSettings.trunkDisplacement, maxSettings.trunkDisplacement, t),
    branchCount: Math.round(MathUtils.lerp(idleSettings.branchCount, maxSettings.branchCount, t)),
    branchLength: MathUtils.lerp(idleSettings.branchLength, maxSettings.branchLength, t),
    branchPasses: Math.round(MathUtils.lerp(idleSettings.branchPasses, maxSettings.branchPasses, t))
  }
}
