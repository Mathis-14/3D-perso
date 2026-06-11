import { Color, Group, MathUtils, PointLight, Vector3 } from 'three'
import { RibbonBoltBatch, type RibbonBoltSettings } from '../lightning/RibbonBoltBatch'
import { ARC_LIGHT, BOLT_CORE, BOLT_EDGE } from '../../palette'

export interface OverloadLightning {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (time: number, dt: number, overload: number, reducedMotion: boolean) => void
  shakeAmount: () => number
  dispose: () => void
}

const tmp = new Vector3()
const tmpGlow = new Color()
const settingsScratch: RibbonBoltSettings = { trunkDisplacement: 1, branchCount: 10, branchLength: 2 }

interface StormSlot {
  birth: number
  life: number
  source: Vector3
  dest: Vector3
  strength: number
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

  // Ribbons read far denser than the old 1px lines, so the storm needs fewer
  // bolts than the 128/64 line version — this is also the main overdraw lever.
  const count = opts.lite ? 48 : 96
  const branchSlots = opts.lite ? 5 : 10
  const branchPoints = opts.lite ? 9 : 17
  const reachMin = opts.lite ? 4.6 : 6.0
  const reachMax = opts.lite ? 10.5 : 18.0

  const light = new PointLight(ARC_LIGHT, 0, 28, 1.15)
  light.visible = false
  group.add(light)

  const batch = new RibbonBoltBatch({
    slots: count,
    trunkPoints: opts.lite ? 33 : 65,
    branchCount: branchSlots,
    branchPoints,
    baseWidth: 0.08,
    glowColor: BOLT_EDGE
  })
  group.add(batch.mesh)

  const slots: StormSlot[] = []
  for (let i = 0; i < count; i += 1) {
    // ~33% frame-filling edge arcs, the rest spherical — radial burst that
    // still reaches the whole widescreen frame (was 50% hard-horizontal)
    const r = i % 12
    const kind: StormSlot['kind'] =
      r < 4 ? 'viewport' : r < 7 ? 'rim' : r < 9 ? 'core' : r < 11 ? 'cage' : 'strike'
    slots.push({
      birth: 0,
      life: 0.2,
      source: new Vector3(),
      dest: new Vector3(),
      strength: kind === 'viewport' ? 1 : kind === 'strike' ? 0.9 : 0.78,
      kind
    })
  }

  let active = false
  let fireTime = -1
  const origin = new Vector3()
  let _shake = 0

  const fire: OverloadLightning['fire'] = (o, time) => {
    active = true
    fireTime = time
    origin.copy(o)
    group.visible = true
    light.visible = true
    light.position.copy(o)
    _shake = 1
    settingsFor(1, false, settingsScratch)
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!
      slot.life = lifeFor(1)
      // strike-style envelope: spawn pre-aged to the bell peak so the bolt is
      // instantly bright and decays from there (the rise would be invisible
      // at these sub-100ms lives)
      slot.birth = time - (i % 24) * 0.004 - slot.life * 0.45
      pickEndpoints(slot, 0.92)
      batch.spawnSlot(i, slot.source, slot.dest, settingsScratch, slot.birth, slot.life, 1, slot.strength)
    }
  }

  const reset: OverloadLightning['reset'] = () => {
    active = false
    group.visible = false
    light.visible = false
    light.intensity = 0
    _shake = 0
    for (let i = 0; i < slots.length; i += 1) {
      batch.clearSlot(i)
    }
  }

  const tick: OverloadLightning['tick'] = (time, dt, overload, reducedMotion) => {
    if (!active) return
    const o = MathUtils.clamp(overload, 0, 1)
    const elapsed = time - fireTime
    const decay = 1 - MathUtils.smoothstep(elapsed, 3.05, 4.05)

    // electric overload: blue-white flood that goes blinding as o -> 1
    light.intensity = (reducedMotion ? 6 : 22 + o * 42) * (0.25 + o) * decay
    light.color.setRGB(0.62 + o * 0.28, 0.72 + o * 0.24, 1.0)

    // ribbons + HDR core are inherently ~4x brighter than the old 1px lines —
    // these are intensity multipliers for the shader, not line opacities.
    // long-lived arcs stack: keep peaks low so structure survives the hold.
    const peakOpacity = reducedMotion ? 0.14 + o * 0.14 : 0.34 + o * 0.28
    settingsFor(o, reducedMotion, settingsScratch)

    batch.setTime(time)
    batch.setGlobalIntensity(reducedMotion && o < 0.05 ? 0 : peakOpacity * decay)
    // glow bleaches from violet toward white-hot as the overload rises
    tmpGlow.copy(BOLT_EDGE).lerp(BOLT_CORE, 0.25 + o * 0.55)
    batch.setGlowColor(tmpGlow)

    if (!(reducedMotion && o < 0.05)) {
      for (let i = 0; i < slots.length; i += 1) {
        const slot = slots[i]!
        const age = time - slot.birth
        if (age < 0) continue
        const t = age / slot.life
        if (t >= 1 && o > 0.02 && decay > 0.03) {
          slot.life = lifeFor(o)
          // mild pre-age: skip the dark start but keep a visible rise
          slot.birth = time - slot.life * 0.22
          pickEndpoints(slot, MathUtils.lerp(0.75, 1.08, o))
          batch.spawnSlot(i, slot.source, slot.dest, settingsScratch, slot.birth, slot.life, 1, slot.strength)
        } else if (t >= 0 && t < 1) {
          // gentle crawl: with long-lived arcs the shape drifts instead of strobing
          const rejitter = 0.05 + o * 0.09
          if (Math.random() < rejitter) {
            pickEndpoints(slot, MathUtils.lerp(0.75, 1.08, o))
            batch.rejitterSlot(i, slot.source, slot.dest, settingsScratch, time, slot.strength)
          }
        }
      }
    }

    _shake = reducedMotion ? 0 : Math.max(0, _shake - dt * 0.5)

    if (elapsed > 2.8 && o < 0.05) {
      reset()
    }
  }

  const dispose = () => {
    batch.dispose()
  }

  function pickEndpoints(slot: StormSlot, reachScale: number) {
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
      source.y + (Math.random() - 0.5) * 7.0,
      source.z + aimZ * len
    )
  }

  function pickViewportEdge(source: Vector3, side: -1 | 1, out: Vector3) {
    // aim at the whole frame border (sides, corners, top) — not just the
    // horizontal midline. theta sweeps the screen plane around the coil.
    const biasToSide = Math.random() < 0.55
    const theta = biasToSide
      ? (side > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.5
      : Math.random() * Math.PI * 2
    const x = Math.cos(theta) * MathUtils.lerp(6.5, 13, Math.random())
    const y = Math.max(
      opts.floorY + 0.15,
      opts.coreY + Math.sin(theta) * MathUtils.lerp(3.2, 7.5, Math.random())
    )
    const z = source.z + MathUtils.lerp(-1.2, 2.4, Math.random())
    out.set(x, y, z)
  }

  function outOrSameSide(x: number): -1 | 1 {
    if (Math.abs(x) > 0.2) return x > 0 ? 1 : -1
    return Math.random() < 0.5 ? -1 : 1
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
  // long-lived arcs that crawl across the frame, not sub-100ms strobe flashes
  return MathUtils.lerp(0.5, 0.26, MathUtils.clamp(overload, 0, 1))
}

function randomDir(out: Vector3) {
  const z = Math.random() * 2 - 1
  const a = Math.random() * Math.PI * 2
  const r = Math.sqrt(Math.max(0, 1 - z * z))
  return out.set(Math.cos(a) * r, z, Math.sin(a) * r).normalize()
}
