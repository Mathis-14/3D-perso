import { MathUtils, Vector3 } from 'three'

export type BoltMode =
  | 'radial'
  | 'downwardColumn'
  | 'cageSnap'
  | 'cageStrike'
  | 'torusToRing'
  | 'viewport'
  | 'viewportUp'
  | 'core'
  | 'cage'
  | 'strike'
  | 'rim'

export type BoltColorChannel = 'main' | 'strike'

export interface RimAnchor {
  center: Readonly<Vector3>
  radius: number
  y: number
}

export interface ColumnAnchor {
  yMin: number
  yMax: number
  radiusMin: number
  radiusMax: number
}

export interface RailingAnchor {
  radius: number
  midY: number
  postCount: number
  ringOffsets: readonly number[]
  barLength?: number
}

export interface SecondaryRingAnchor {
  y: number
  radius: number
}

export interface CoreAnchor {
  y: number
  halfHeight: number
  radius: number
}

export interface StrikeProxyAnchor {
  radius: number
  midY: number
}

export interface CoilBoltAnchors {
  rim: RimAnchor
  column: ColumnAnchor
  railing: RailingAnchor
  strikeProxy: StrikeProxyAnchor
  core: CoreAnchor
  secondaryRings: readonly SecondaryRingAnchor[]
  floorY: number
}

export interface ReachSpec {
  min: number
  max: number
}

export interface PickContext {
  anchors: CoilBoltAnchors
  reach: ReachSpec
  reachScale: number
  endpointJitter?: Readonly<Vector3>
  rng?: () => number
  /** During detonation rupture — cageStrike may fall back to radial below 0.15. */
  cageAlive?: number
  reducedMotion?: boolean
}

export interface BoltSlotSpec {
  mode: BoltMode
  strength: number
  colorChannel: BoltColorChannel
}

export interface BoltPhaseProfile {
  intensity: number
  activeSlots: number
  modeWeights: Partial<Record<BoltMode, number>>
  reach: ReachSpec
  branchT: number
  colorT: number
  lifeScale: number
  rejitterRate: number
}

export interface StrikeEventSink {
  push(event: { position: Vector3; time: number; strength: number }): void
}

const tmpDir = new Vector3()

function rng(ctx?: PickContext): () => number {
  return ctx?.rng ?? Math.random
}

export function pickRimSource(rim: RimAnchor, out: Vector3, rngFn: () => number = Math.random): Vector3 {
  const a = rngFn() * Math.PI * 2
  return out.set(
    rim.center.x + Math.cos(a) * rim.radius,
    rim.y + (rngFn() - 0.5) * 0.06,
    rim.center.z + Math.sin(a) * rim.radius
  )
}

export function pickRadialDest(
  source: Vector3,
  rim: RimAnchor,
  reach: ReachSpec,
  reachScale: number,
  out: Vector3,
  opts?: { yJitter?: number; azimuthJitterDeg?: number; rng?: () => number }
): Vector3 {
  const rand = opts?.rng ?? Math.random
  const dx = source.x - rim.center.x
  const dz = source.z - rim.center.z
  const planar = Math.hypot(dx, dz) || 1
  const ox = dx / planar
  const oz = dz / planar
  const jitterDeg = opts?.azimuthJitterDeg ?? 25
  const jitterA = (rand() - 0.5) * Math.PI * (jitterDeg / 180) * 2
  const cs = Math.cos(jitterA)
  const sn = Math.sin(jitterA)
  const aimX = ox * cs - oz * sn
  const aimZ = ox * sn + oz * cs
  const len = MathUtils.lerp(reach.min, reach.max, rand()) * reachScale
  const yJitter = opts?.yJitter ?? 0.6
  return out.set(
    source.x + aimX * len,
    source.y + (rand() - 0.5) * yJitter,
    source.z + aimZ * len
  )
}

export function pickDownwardDest(
  source: Vector3,
  anchors: CoilBoltAnchors,
  out: Vector3,
  opts?: { columnBias?: number; minDrop?: number; rng?: () => number }
): Vector3 {
  const rand = opts?.rng ?? Math.random
  const col = anchors.column
  const bias = opts?.columnBias ?? 0.55
  const yT = MathUtils.lerp(0.35, 0.75, rand() * bias + rand() * (1 - bias))
  const destY = MathUtils.lerp(col.yMin, col.yMax, yT)
  const azimuth = (rand() - 0.5) * Math.PI * (15 / 180) * 2
  const r = MathUtils.lerp(col.radiusMin, col.radiusMax, rand())
  const baseA = Math.atan2(source.z - anchors.rim.center.z, source.x - anchors.rim.center.x)
  const a = baseA + azimuth
  const minDrop = opts?.minDrop ?? 0.15
  const y = Math.min(destY, source.y - minDrop)
  return out.set(Math.cos(a) * r, y, Math.sin(a) * r)
}

export function pickRailingSnapDest(
  source: Vector3,
  anchors: CoilBoltAnchors,
  out: Vector3,
  opts?: { preferRing?: boolean; ringIndex?: number; jitter?: Readonly<Vector3>; rng?: () => number }
): Vector3 {
  const rand = opts?.rng ?? Math.random
  const rail = anchors.railing
  const useRing = opts?.preferRing ?? rand() < 0.3
  let y: number
  let r: number
  if (useRing && rail.ringOffsets.length > 0) {
    const idx =
      opts?.ringIndex !== undefined
        ? opts.ringIndex % rail.ringOffsets.length
        : Math.floor(rand() * rail.ringOffsets.length)
    y = rail.midY + (rail.ringOffsets[idx] ?? 0)
    r = rail.radius
  } else {
    const postIdx = Math.floor(rand() * rail.postCount)
    const a = (postIdx / rail.postCount) * Math.PI * 2
    y = rail.midY + (rand() - 0.5) * (rail.barLength ?? 0.5) * 0.4
    r = rail.radius
    out.set(Math.cos(a) * r, y, Math.sin(a) * r)
    if (opts?.jitter) {
      out.x += opts.jitter.x
      out.y += opts.jitter.y
      out.z += opts.jitter.z
    }
    return out
  }
  const a = rand() * Math.PI * 2
  out.set(Math.cos(a) * r, y, Math.sin(a) * r)
  if (opts?.jitter) {
    out.x += opts.jitter.x
    out.y += opts.jitter.y
    out.z += opts.jitter.z
  }
  return out
}

export function pickCageSnapDest(
  source: Vector3,
  anchors: CoilBoltAnchors,
  out: Vector3,
  opts?: { preferRing?: boolean; ringIndex?: number; jitter?: Readonly<Vector3>; rng?: () => number }
): Vector3 {
  return pickRailingSnapDest(source, anchors, out, opts)
}

export function pickTorusToRingDest(
  source: Vector3,
  anchors: CoilBoltAnchors,
  out: Vector3,
  opts?: { jitter?: Readonly<Vector3>; rng?: () => number }
): Vector3 {
  const rings = anchors.secondaryRings
  if (rings.length === 0) {
    return pickDownwardDest(source, anchors, out, { rng: opts?.rng })
  }
  const rand = opts?.rng ?? Math.random
  let best = rings[0]!
  let bestDist = Infinity
  for (let i = 0; i < rings.length; i += 1) {
    const ring = rings[i]!
    const dy = ring.y - source.y
    const dr = ring.radius - anchors.rim.radius
    const d = dy * dy + dr * dr
    if (d < bestDist) {
      bestDist = d
      best = ring
    }
  }
  const a = rand() * Math.PI * 2
  out.set(Math.cos(a) * best.radius, best.y, Math.sin(a) * best.radius)
  if (opts?.jitter) {
    out.x += opts.jitter.x
    out.y += opts.jitter.y
    out.z += opts.jitter.z
  }
  return out
}

export function pickViewportEdge(
  source: Vector3,
  anchors: CoilBoltAnchors,
  out: Vector3,
  opts?: { biasUp?: boolean; omni?: boolean; rng?: () => number }
): Vector3 {
  const rand = opts?.rng ?? Math.random
  const theta = opts?.omni
    ? rand() * Math.PI * 2
    : (() => {
        const side = Math.abs(source.x) > 0.2 ? (source.x > 0 ? 1 : -1) : rand() < 0.5 ? -1 : 1
        const biasToSide = rand() < 0.55
        return biasToSide
          ? (side > 0 ? 0 : Math.PI) + (rand() - 0.5) * 1.5
          : rand() * Math.PI * 2
      })()
  const x = Math.cos(theta) * MathUtils.lerp(6.5, 13, rand())
  let y = Math.max(
    anchors.floorY + 0.15,
    anchors.core.y + Math.sin(theta) * MathUtils.lerp(3.2, 7.5, rand())
  )
  if (opts?.biasUp) {
    y = Math.max(y, anchors.core.y + MathUtils.lerp(4.5, 9, rand()))
  }
  const z = source.z + MathUtils.lerp(-1.2, 2.4, rand())
  return out.set(x, y, z)
}

export function pickCoreOmni(
  anchors: CoilBoltAnchors,
  reach: ReachSpec,
  reachScale: number,
  source: Vector3,
  dest: Vector3,
  rngFn: () => number = Math.random
): void {
  const a = rngFn() * Math.PI * 2
  const rr = rngFn() * anchors.core.radius * 0.85
  source.set(
    Math.cos(a) * rr,
    anchors.core.y + (rngFn() - 0.5) * anchors.core.halfHeight,
    Math.sin(a) * rr
  )
  randomDir(tmpDir, rngFn).multiplyScalar(MathUtils.lerp(reach.min * 0.6, reach.max, rngFn()) * reachScale)
  dest.copy(source).add(tmpDir)
}

export function pickPerimeterOmni(
  anchors: CoilBoltAnchors,
  reach: ReachSpec,
  reachScale: number,
  source: Vector3,
  dest: Vector3,
  rngFn: () => number = Math.random
): void {
  const a = rngFn() * Math.PI * 2
  source.set(
    Math.cos(a) * anchors.strikeProxy.radius,
    anchors.strikeProxy.midY + (rngFn() - 0.5) * 0.5,
    Math.sin(a) * anchors.strikeProxy.radius
  )
  randomDir(tmpDir, rngFn).multiplyScalar(MathUtils.lerp(reach.min * 0.75, reach.max, rngFn()) * reachScale)
  dest.copy(source).add(tmpDir)
}

export function pickFloorStrike(
  anchors: CoilBoltAnchors,
  reachScale: number,
  source: Vector3,
  dest: Vector3,
  rngFn: () => number = Math.random
): void {
  void reachScale
  if (rngFn() < 0.5) {
    pickRimSource(anchors.rim, source, rngFn)
  } else {
    const a = rngFn() * Math.PI * 2
    const rr = rngFn() * anchors.core.radius
    source.set(Math.cos(a) * rr, anchors.core.y, Math.sin(a) * rr)
  }
  const gx = source.x + (rngFn() - 0.5) * 4.2
  const gz = source.z + (rngFn() - 0.5) * 4.2
  dest.set(gx, anchors.floorY + 0.02 + rngFn() * 0.08, gz)
}

export function pickWeightedMode(
  weights: Partial<Record<BoltMode, number>>,
  rngFn: () => number = Math.random
): BoltMode {
  let total = 0
  const entries: [BoltMode, number][] = []
  for (const [mode, w] of Object.entries(weights) as [BoltMode, number][]) {
    if (w > 0) {
      entries.push([mode, w])
      total += w
    }
  }
  if (entries.length === 0 || total <= 0) return 'radial'
  let r = rngFn() * total
  for (const [mode, w] of entries) {
    r -= w
    if (r <= 0) return mode
  }
  return entries[entries.length - 1]![0]
}

function jitterForMode(mode: BoltMode, ctx: PickContext): Readonly<Vector3> | undefined {
  if (mode !== 'cageSnap' && mode !== 'cageStrike' && mode !== 'torusToRing') return undefined
  return ctx.endpointJitter
}

export function pickByMode(mode: BoltMode, ctx: PickContext, source: Vector3, dest: Vector3): void {
  const rand = rng(ctx)
  const { anchors, reach, reachScale } = ctx
  const jitter = jitterForMode(mode, ctx)
  const resolved = mode === 'rim' ? 'radial' : mode

  switch (resolved) {
    case 'radial':
      pickRimSource(anchors.rim, source, rand)
      pickRadialDest(source, anchors.rim, reach, reachScale, dest, { rng: rand })
      break
    case 'downwardColumn':
      pickRimSource(anchors.rim, source, rand)
      pickDownwardDest(source, anchors, dest, { rng: rand })
      break
    case 'cageSnap':
    case 'cageStrike':
      pickRimSource(anchors.rim, source, rand)
      pickCageSnapDest(source, anchors, dest, { jitter, rng: rand })
      break
    case 'torusToRing':
      pickRimSource(anchors.rim, source, rand)
      pickTorusToRingDest(source, anchors, dest, { jitter, rng: rand })
      break
    case 'viewport':
      if (rand() < 0.72) pickRimSource(anchors.rim, source, rand)
      else pickCoreOmni(anchors, reach, reachScale, source, dest, rand)
      pickViewportEdge(source, anchors, dest, { omni: true, rng: rand })
      break
    case 'viewportUp':
      if (rand() < 0.72) pickRimSource(anchors.rim, source, rand)
      else pickCoreOmni(anchors, reach, reachScale, source, dest, rand)
      pickViewportEdge(source, anchors, dest, { biasUp: true, omni: true, rng: rand })
      break
    case 'core':
      pickCoreOmni(anchors, reach, reachScale, source, dest, rand)
      break
    case 'cage':
      pickPerimeterOmni(anchors, reach, reachScale, source, dest, rand)
      break
    case 'strike':
      pickFloorStrike(anchors, reachScale, source, dest, rand)
      break
    default:
      pickRimSource(anchors.rim, source, rand)
      pickRadialDest(source, anchors.rim, reach, reachScale, dest, { rng: rand })
  }
}

export function createLegacyCageAnchors(opts: {
  rim: RimAnchor
  cageRadius: number
  cageMidY: number
  cageBarCount: number
  cageBarLength: number
  ringOffsets: readonly number[]
  core: CoreAnchor
  floorY: number
}): CoilBoltAnchors {
  return {
    rim: opts.rim,
    column: {
      yMin: opts.floorY + 0.2,
      yMax: opts.core.y + opts.core.halfHeight * 0.35,
      radiusMin: opts.core.radius * 0.85,
      radiusMax: opts.core.radius * 1.05
    },
    railing: {
      radius: opts.cageRadius,
      midY: opts.cageMidY,
      postCount: opts.cageBarCount,
      ringOffsets: opts.ringOffsets,
      barLength: opts.cageBarLength
    },
    strikeProxy: {
      radius: opts.cageRadius,
      midY: opts.cageMidY
    },
    core: opts.core,
    secondaryRings: [],
    floorY: opts.floorY
  }
}

export function createRailingAnchors(opts: {
  rim: RimAnchor
  railingRadius: number
  railingMidY: number
  postCount: number
  ringOffsets: readonly number[]
  core: CoreAnchor
  floorY: number
  secondaryRings: readonly SecondaryRingAnchor[]
}): CoilBoltAnchors {
  return {
    rim: opts.rim,
    column: {
      yMin: -0.245,
      yMax: opts.core.y + opts.core.halfHeight * 0.35,
      radiusMin: 0.36,
      radiusMax: 0.4
    },
    railing: {
      radius: opts.railingRadius,
      midY: opts.railingMidY,
      postCount: opts.postCount,
      ringOffsets: opts.ringOffsets,
      barLength: 0.42
    },
    strikeProxy: {
      radius: opts.railingRadius,
      midY: opts.railingMidY
    },
    core: opts.core,
    secondaryRings: opts.secondaryRings,
    floorY: opts.floorY
  }
}

const SIGNAL_WEIGHTS: Partial<Record<BoltMode, number>> = {
  downwardColumn: 0.55,
  torusToRing: 0.3,
  cageSnap: 0.15
}

const REVEAL_WEIGHTS: Partial<Record<BoltMode, number>> = {
  cageSnap: 0.4,
  downwardColumn: 0.3,
  torusToRing: 0.2,
  radial: 0.1
}

const EXPLOSION_WEIGHTS: Partial<Record<BoltMode, number>> = {
  radial: 0.35,
  downwardColumn: 0.3,
  cageSnap: 0.3,
  torusToRing: 0.05
}

function chargeClicks(manualCharge: number): number {
  return Math.round(MathUtils.clamp(manualCharge, 0, 1) * 12)
}

function activeSlotsForClicks(clicks: number, poolSlotCount: number): number {
  if (clicks <= 0) return 0
  if (clicks >= 12) return 0
  const lite = poolSlotCount <= 6
  if (clicks <= 5) {
    const t = (clicks - 1) / 4
    return lite ? Math.round(MathUtils.lerp(1, 2, t)) : Math.round(MathUtils.lerp(2, 4, t))
  }
  if (clicks <= 9) {
    const t = (clicks - 6) / 3
    return lite ? Math.round(MathUtils.lerp(3, 4, t)) : Math.round(MathUtils.lerp(5, 7, t))
  }
  if (clicks <= 11) {
    const t = (clicks - 10) / 1
    return lite ? Math.round(MathUtils.lerp(5, 6, t)) : Math.round(MathUtils.lerp(8, 10, t))
  }
  return 0
}

function phaseWeights(clicks: number): Partial<Record<BoltMode, number>> {
  if (clicks <= 5) return SIGNAL_WEIGHTS
  if (clicks <= 9) return REVEAL_WEIGHTS
  if (clicks <= 11) return EXPLOSION_WEIGHTS
  return {}
}

export function buildChargeBoltProfile(
  scroll: { manualCharge: number; signal: number; explosion: number },
  preBurstShake: number,
  poolSlotCount: number
): BoltPhaseProfile {
  const clicks = chargeClicks(scroll.manualCharge)
  const mCharge = scroll.manualCharge
  const intensity = clamp01(mCharge * 0.75 + scroll.explosion * 0.12 + preBurstShake * 0.06)
  const activeSlots = activeSlotsForClicks(clicks, poolSlotCount)
  const branchT = clamp01(intensity)
  const reachMin = MathUtils.lerp(1.8, 2.4, branchT)
  const reachMax = MathUtils.lerp(3.2, 3.8, branchT)
  const lifeScale = MathUtils.lerp(1, 0.42, branchT)
  const rejitterRate = 0.03 + intensity * 0.14

  return {
    intensity,
    activeSlots: Math.min(activeSlots, poolSlotCount),
    modeWeights: phaseWeights(clicks),
    reach: { min: reachMin, max: reachMax },
    branchT,
    colorT: clamp01(mCharge * 0.12 + scroll.signal * 0.2 + scroll.explosion * 0.08),
    lifeScale,
    rejitterRate
  }
}

function randomDir(out: Vector3, rngFn: () => number = Math.random): Vector3 {
  const z = rngFn() * 2 - 1
  const a = rngFn() * Math.PI * 2
  const r = Math.sqrt(Math.max(0, 1 - z * z))
  return out.set(Math.cos(a) * r, z, Math.sin(a) * r).normalize()
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}
