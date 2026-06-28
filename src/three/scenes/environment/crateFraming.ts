/** Aspect-tier hero |x| lerp + lite sub-tier layouts for workshop crate framing. */

export type FullHeroProxy = {
  x: number
  z: number
  sx: number
  sy: number
  sz: number
  rotY: number
  yOffset: number
}

export type LiteHeroProxy = {
  x: number
  z: number
  scale: number
  rotY: number
}

export type FloorPaperAnchor = {
  x: number
  z: number
  rotY: number
  sx: number
  sz: number
}

export type RopeHeroAnchor = {
  x: number
  z: number
  yScale: number
}

export type FullLightingAnchors = {
  leftRim: { x: number; y: number; z: number }
  rightRim: { x: number; y: number; z: number }
  floorAccentL: { x: number; y: number; z: number }
  floorAccentR: { x: number; y: number; z: number }
  leftBounce: { x: number; y: number; z: number }
  rightBounce: { x: number; y: number; z: number }
}

/** 1440×900 — narrow anchor for full-tier hero |x|. */
export const FULL_ASPECT_NARROW = 1.6
/** 2560×1080 ultrawide — wide anchor for outer heroes. */
export const FULL_ASPECT_WIDE = 2560 / 1080

export const LITE_PHONE_MAX_WIDTH_PX = 430

/** v4 forward push (+0.5 z) — heroes farther from coil, VOID frustum @ 1440×900. */
const FULL_HERO_TEMPLATE: Array<
  Omit<FullHeroProxy, 'x'> & { xNarrow: number; xWide: number }
> = [
  { xNarrow: -2.0, xWide: -4.05, z: 2.02, sx: 1.58, sy: 1.38, sz: 1.18, rotY: 0.3, yOffset: 0 },
  { xNarrow: -1.85, xWide: -3.72, z: 2.08, sx: 1.38, sy: 1.18, sz: 1.06, rotY: 0.58, yOffset: 0 },
  { xNarrow: 2.0, xWide: 4.08, z: 1.98, sx: 1.62, sy: 1.48, sz: 1.2, rotY: -0.24, yOffset: 0 },
  { xNarrow: 1.85, xWide: 3.78, z: 2.05, sx: 1.4, sy: 1.25, sz: 1.08, rotY: -0.5, yOffset: 0 },
  { xNarrow: 1.95, xWide: 4.02, z: 2.12, sx: 1.22, sy: 1.05, sz: 0.95, rotY: -0.12, yOffset: 0.38 }
]

const FLOOR_PAPER_REL: Array<{
  heroIndex: number
  dx: number
  dz: number
  rotY: number
  sx: number
  sz: number
}> = [
  { heroIndex: 0, dx: -0.34, dz: -0.08, rotY: 0.3, sx: 1.0, sz: 0.85 },
  { heroIndex: 1, dx: -0.48, dz: 0.18, rotY: -0.15, sx: 0.9, sz: 1.0 },
  { heroIndex: 0, dx: -0.38, dz: 0.42, rotY: 0.5, sx: 1.1, sz: 0.75 },
  { heroIndex: 2, dx: 0.36, dz: 0.14, rotY: -0.4, sx: 0.95, sz: 0.9 },
  { heroIndex: 3, dx: 0.52, dz: 0.22, rotY: 0.2, sx: 0.85, sz: 1.05 },
  { heroIndex: 2, dx: 0.3, dz: -0.06, rotY: -0.25, sx: 1.0, sz: 0.8 }
]

/** Fixed platform-edge accents — not re-anchored with hero |x| lerp. */
export const PLATFORM_FLOOR_ACCENT_L = { x: -3.2, y: 0.48, z: 2.25 } as const
export const PLATFORM_LEFT_BOUNCE = { x: -3.4, y: 0.62, z: 2.05 } as const

const ROPE_HERO_INDICES = [0, 3, 2] as const

const LITE_PHONE_HEROES: LiteHeroProxy[] = [
  { x: -0.48, z: 1.12, scale: 1.05, rotY: 0.22 },
  { x: 0.48, z: 1.12, scale: 1.04, rotY: -0.2 }
]

const LITE_TABLET_HEROES: LiteHeroProxy[] = [
  { x: -2.0, z: 1.18, scale: 1.08, rotY: 0.25 },
  { x: 2.0, z: 1.18, scale: 1.08, rotY: -0.35 }
]

export function aspectLerpT(aspect: number): number {
  return Math.max(0, Math.min(1, (aspect - FULL_ASPECT_NARROW) / (FULL_ASPECT_WIDE - FULL_ASPECT_NARROW)))
}

export function lerpByAspect(narrow: number, wide: number, aspect: number): number {
  return narrow + (wide - narrow) * aspectLerpT(aspect)
}

export function getBuildAspect(): number {
  if (typeof window === 'undefined') return FULL_ASPECT_NARROW
  const h = window.innerHeight || 1
  return window.innerWidth / h
}

export function getViewportWidth(): number {
  if (typeof window === 'undefined') return 1440
  return window.innerWidth
}

export function getViewportHeight(): number {
  if (typeof window === 'undefined') return 900
  return window.innerHeight
}

/** Portrait lite: depth instanced crates skipped — never visible in VOID frustum. */
export function isPortraitLite(width = getViewportWidth(), height = getViewportHeight()): boolean {
  return width < 800 && height > width
}

export function isLitePhone(width = getViewportWidth()): boolean {
  return width <= LITE_PHONE_MAX_WIDTH_PX
}

export function resolveFullHeroProxies(aspect = getBuildAspect()): FullHeroProxy[] {
  return FULL_HERO_TEMPLATE.map((t) => ({
    x: lerpByAspect(t.xNarrow, t.xWide, aspect),
    z: t.z,
    sx: t.sx,
    sy: t.sy,
    sz: t.sz,
    rotY: t.rotY,
    yOffset: t.yOffset
  }))
}

export function resolveFloorPapers(heroes: FullHeroProxy[]): FloorPaperAnchor[] {
  return FLOOR_PAPER_REL.map((rel) => {
    const hero = heroes[rel.heroIndex]!
    return {
      x: hero.x + rel.dx,
      z: hero.z + rel.dz,
      rotY: rel.rotY,
      sx: rel.sx,
      sz: rel.sz
    }
  })
}

export function resolveRopeAnchors(heroes: FullHeroProxy[]): RopeHeroAnchor[] {
  return ROPE_HERO_INDICES.map((index) => {
    const hero = heroes[index]!
    return { x: hero.x, z: hero.z, yScale: hero.sy }
  })
}

/** Bench beside left cluster — decoupled from H1 xz (v4). */
export function resolveBenchAnchor(heroes: FullHeroProxy[]): { x: number; z: number } {
  const h1 = heroes[1]!
  return { x: h1.x - 0.9, z: h1.z + 0.35 }
}

export function resolveFloorRopeAnchor(heroes: FullHeroProxy[]): { x: number; z: number } {
  const h0 = heroes[0]!
  return { x: h0.x - 0.42, z: h0.z + 0.08 }
}

export function resolveFullLightingAnchors(heroes: FullHeroProxy[]): FullLightingAnchors {
  const h0 = heroes[0]!
  const h2 = heroes[2]!
  const h3 = heroes[3]!
  const bench = resolveBenchAnchor(heroes)
  return {
    leftRim: { x: h0.x + 0.2, y: 1.8, z: h0.z + 0.1 },
    rightRim: { x: h2.x - 0.23, y: 1.8, z: h2.z + 0.12 },
    floorAccentL: { ...PLATFORM_FLOOR_ACCENT_L },
    floorAccentR: { x: h3.x - 0.03, y: 0.42, z: h3.z },
    leftBounce: { ...PLATFORM_LEFT_BOUNCE },
    rightBounce: { x: h3.x + 0.02, y: 0.62, z: h3.z + 0.03 }
  }
}

/** Six xz anchors for floor shader propContactAo (5 heroes + bench). */
export function resolveContactAoAnchors(
  aspect = getBuildAspect()
): Array<{ x: number; z: number }> {
  const heroes = resolveFullHeroProxies(aspect)
  const bench = resolveBenchAnchor(heroes)
  return [
    { x: heroes[0]!.x, z: heroes[0]!.z },
    { x: heroes[1]!.x, z: heroes[1]!.z },
    { x: heroes[2]!.x, z: heroes[2]!.z },
    { x: heroes[3]!.x, z: heroes[3]!.z },
    { x: heroes[4]!.x, z: heroes[4]!.z },
    { x: bench.x, z: bench.z }
  ]
}

export function resolveLiteHeroProxies(width = getViewportWidth()): LiteHeroProxy[] {
  if (width <= LITE_PHONE_MAX_WIDTH_PX) {
    return LITE_PHONE_HEROES
  }
  return LITE_TABLET_HEROES
}

/** Diagnostic coords at canonical viewports (for probes / owner reports). */
export function sampleFramingCoords(): Record<string, unknown> {
  const aspects: Array<{ label: string; aspect: number }> = [
    { label: '1440x900', aspect: 1440 / 900 },
    { label: '375x812', aspect: 375 / 812 },
    { label: '768x1024', aspect: 768 / 1024 },
    { label: '2560x1080', aspect: 2560 / 1080 }
  ]
  const out: Record<string, unknown> = {}
  for (const { label, aspect } of aspects) {
    if (label === '375x812') {
      out[label] = LITE_PHONE_HEROES.map((h) => ({ x: h.x, z: h.z, scale: h.scale }))
    } else if (label === '768x1024') {
      out[label] = LITE_TABLET_HEROES.map((h) => ({ x: h.x, z: h.z, scale: h.scale }))
    } else {
      out[label] = resolveFullHeroProxies(aspect).map((h) => ({
        x: +h.x.toFixed(3),
        z: h.z,
        sx: h.sx
      }))
    }
  }
  return out
}
