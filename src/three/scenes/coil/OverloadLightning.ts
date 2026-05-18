import { Color, Group, MathUtils, PointLight, Vector3 } from 'three'
import { Bolt, type BoltSettings } from '../lightning/Bolt'

export interface OverloadLightning {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (time: number, dt: number, overload: number, reducedMotion: boolean) => void
  shakeAmount: () => number
  dispose: () => void
}

const boltHot = new Color('#fff2d8')
const boltEdge = new Color('#ff3d1a')
const tmp = new Vector3()

interface PooledBolt {
  bolt: Bolt
  birth: number
  life: number
  source: Vector3
  dest: Vector3
  kind: 'viewport' | 'rim' | 'core' | 'cage' | 'strike'
}

export function createOverloadLightning(opts: {
  lite?: boolean
  rim: { center: Vector3; radius: number; y: number }
  cageRadius: number
  cageMidY: number
  coreY: number
  coreHalfHeight: number
  coreRadius: number
  floorY: number
}): OverloadLightning {
  const group = new Group()
  group.visible = false

  const count = opts.lite ? 64 : 128
  const reachMin = opts.lite ? 4.6 : 6.0
  const reachMax = opts.lite ? 10.5 : 18.0

  const light = new PointLight('#ff5b2a', 0, 28, 1.15)
  light.visible = false
  group.add(light)

  const bolts: PooledBolt[] = []
  for (let i = 0; i < count; i += 1) {
    const bolt = new Bolt(boltHot.clone().lerp(boltEdge, 0.35))
    group.add(bolt.mesh)
    const kind: PooledBolt['kind'] =
      i % 2 === 0 ? 'viewport' : i % 7 === 0 ? 'strike' : i % 5 === 0 ? 'core' : i % 3 === 0 ? 'cage' : 'rim'
    bolts.push({
      bolt,
      birth: -i * 0.02,
      life: 0.2,
      source: new Vector3(),
      dest: new Vector3(),
      kind
    })
  }

  let active = false
  let fireTime = -1
  let origin = new Vector3()
  let _shake = 0

  const fire: OverloadLightning['fire'] = (o, time) => {
    active = true
    fireTime = time
    origin.copy(o)
    group.visible = true
    light.visible = true
    light.position.copy(o)
    _shake = 1
    for (let i = 0; i < bolts.length; i += 1) {
      const slot = bolts[i]!
      slot.birth = time - (i % 24) * 0.004
      slot.life = lifeFor(1)
      pickEndpoints(slot, 0.92)
      slot.bolt.regenerate(slot.source, slot.dest, settingsFor(1, false))
      slot.bolt.setEnvelope(0.5, 1.25)
    }
  }

  const reset: OverloadLightning['reset'] = () => {
    active = false
    group.visible = false
    light.visible = false
    light.intensity = 0
    _shake = 0
    for (const slot of bolts) {
      slot.bolt.setEnvelope(0, 0)
    }
  }

  const tick: OverloadLightning['tick'] = (time, dt, overload, reducedMotion) => {
    if (!active) return
    const o = MathUtils.clamp(overload, 0, 1)
    const elapsed = time - fireTime
    const decay = 1 - MathUtils.smoothstep(elapsed, 3.05, 4.05)

    light.intensity = (reducedMotion ? 8 : 36 + o * 70) * (0.25 + o) * decay
    light.color.setRGB(1, 0.35 + o * 0.25, 0.08 + o * 0.12)

    const peakOpacity = reducedMotion ? 0.34 + o * 0.36 : 0.95 + o * 0.85
    const settings = settingsFor(o, reducedMotion)

    for (const slot of bolts) {
      if (reducedMotion && o < 0.05) {
        slot.bolt.setEnvelope(0, 0)
        continue
      }
      const boltColor = boltHot.clone().lerp(boltEdge, 0.35 + o * 0.55)
      slot.bolt.setColor(boltColor)

      const age = time - slot.birth
      if (age < 0) {
        slot.bolt.setEnvelope(0, 0)
        continue
      }
      const t = age / slot.life
      if (t >= 1 && o > 0.02 && decay > 0.03) {
        slot.birth = time
        slot.life = lifeFor(o)
        pickEndpoints(slot, MathUtils.lerp(0.75, 1.08, o))
        slot.bolt.regenerate(slot.source, slot.dest, settings)
        slot.bolt.setEnvelope(0.5, peakOpacity * decay)
      } else if (t >= 0) {
        const rejitter = 0.1 + o * 0.22
        if (Math.random() < rejitter) {
          pickEndpoints(slot, MathUtils.lerp(0.75, 1.08, o))
          slot.bolt.regenerate(slot.source, slot.dest, settings)
        }
        slot.bolt.setEnvelope(MathUtils.clamp(t, 0, 1), peakOpacity * decay)
      }
    }

    _shake = reducedMotion ? 0 : Math.max(0, _shake - dt * 0.5)

    if (elapsed > 2.8 && o < 0.05) {
      reset()
    }
  }

  const dispose = () => {
    for (const slot of bolts) {
      slot.bolt.dispose()
    }
  }

  function pickEndpoints(slot: PooledBolt, reachScale: number) {
    const rim = opts.rim
    const rMin = reachMin * reachScale
    const rMax = reachMax * reachScale

    if (slot.kind === 'viewport') {
      if (Math.random() < 0.72) {
        pickRim(slot.source, rim)
      } else {
        const a = Math.random() * Math.PI * 2
        const rr = Math.random() * opts.coreRadius * 0.9
        slot.source.set(Math.cos(a) * rr, opts.coreY + (Math.random() - 0.5) * opts.coreHalfHeight, Math.sin(a) * rr)
      }
      pickViewportEdge(slot.source, outOrSameSide(slot.source.x), slot.dest)
      return
    }

    if (slot.kind === 'rim') {
      pickRim(slot.source, rim)
      pickRadialOut(slot.source, rim, rMin, rMax, slot.dest)
      return
    }
    if (slot.kind === 'core') {
      const a = Math.random() * Math.PI * 2
      const rr = Math.random() * opts.coreRadius * 0.85
      slot.source.set(Math.cos(a) * rr, opts.coreY + (Math.random() - 0.5) * opts.coreHalfHeight, Math.sin(a) * rr)
      randomDir(tmp).multiplyScalar(MathUtils.lerp(rMin * 0.6, rMax, Math.random()))
      slot.dest.copy(slot.source).add(tmp)
      return
    }
    if (slot.kind === 'cage') {
      const a = Math.random() * Math.PI * 2
      slot.source.set(
        Math.cos(a) * opts.cageRadius,
        opts.cageMidY + (Math.random() - 0.5) * 0.5,
        Math.sin(a) * opts.cageRadius
      )
      randomDir(tmp).multiplyScalar(MathUtils.lerp(rMin * 0.75, rMax, Math.random()))
      slot.dest.copy(slot.source).add(tmp)
      return
    }
    // ground strike: from rim or core downward
    if (Math.random() < 0.5) {
      pickRim(slot.source, rim)
    } else {
      const a = Math.random() * Math.PI * 2
      const rr = Math.random() * opts.coreRadius
      slot.source.set(Math.cos(a) * rr, opts.coreY, Math.sin(a) * rr)
    }
    const gx = slot.source.x + (Math.random() - 0.5) * 4.2
    const gz = slot.source.z + (Math.random() - 0.5) * 4.2
    slot.dest.set(gx, opts.floorY + 0.02 + Math.random() * 0.08, gz)
  }

  function pickRim(out: Vector3, rim: { center: Vector3; radius: number; y: number }) {
    const a = Math.random() * Math.PI * 2
    out.set(
      rim.center.x + Math.cos(a) * rim.radius,
      rim.y + (Math.random() - 0.5) * 0.08,
      rim.center.z + Math.sin(a) * rim.radius
    )
  }

  function pickRadialOut(source: Vector3, rim: { center: Vector3; radius: number }, rMin: number, rMax: number, out: Vector3) {
    const dx = source.x - rim.center.x
    const dz = source.z - rim.center.z
    const planar = Math.hypot(dx, dz) || 1
    const ox = dx / planar
    const oz = dz / planar
    const jitterA = (Math.random() - 0.5) * Math.PI * (40 / 180) * 2
    const cs = Math.cos(jitterA)
    const sn = Math.sin(jitterA)
    const aimX = ox * cs - oz * sn
    const aimZ = ox * sn + oz * cs
    const len = MathUtils.lerp(rMin, rMax, Math.random())
    out.set(
      source.x + aimX * len,
      source.y + (Math.random() - 0.5) * 2.8,
      source.z + aimZ * len
    )
  }

  function pickViewportEdge(source: Vector3, side: -1 | 1, out: Vector3) {
    const x = side * MathUtils.lerp(5.8, 12.5, Math.random())
    const highArc = Math.random() < 0.68
    const y = highArc
      ? MathUtils.lerp(1.0, 4.2, Math.random())
      : MathUtils.lerp(opts.floorY + 0.2, 1.6, Math.random())
    const z = source.z + MathUtils.lerp(-1.2, 2.4, Math.random())
    out.set(x, y, z)
  }

  function outOrSameSide(x: number): -1 | 1 {
    if (Math.abs(x) > 0.2) return x > 0 ? 1 : -1
    return Math.random() < 0.5 ? -1 : 1
  }

  return { group, fire, reset, tick, shakeAmount: () => _shake, dispose }
}

function settingsFor(overload: number, reducedMotion: boolean): BoltSettings {
  const t = MathUtils.clamp(overload, 0, 1)
  return {
    trunkPasses: reducedMotion ? 4 : Math.round(MathUtils.lerp(6, 8, t)),
    trunkDisplacement: MathUtils.lerp(0.65, 1.45, t),
    branchCount: reducedMotion ? 5 : Math.round(MathUtils.lerp(10, 20, t)),
    branchLength: MathUtils.lerp(1.4, 3.2, t),
    branchPasses: reducedMotion ? 3 : 5
  }
}

function lifeFor(overload: number) {
  return MathUtils.lerp(0.17, 0.075, MathUtils.clamp(overload, 0, 1))
}

function randomDir(out: Vector3) {
  const z = Math.random() * 2 - 1
  const a = Math.random() * Math.PI * 2
  const r = Math.sqrt(Math.max(0, 1 - z * z))
  return out.set(Math.cos(a) * r, z, Math.sin(a) * r).normalize()
}
