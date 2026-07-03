import type { CSSProperties } from 'react'

/** Fan geometry for project cards (style-only layout). Center card = index 0. */

export interface FanTransform {
  rotate: number
  translateX: number
  translateY: number
  scale: number
  zIndex: number
}

export type FanBreakpoint = 'tablet' | 'desktop'

export interface FanLayout {
  desktop: FanTransform[]
  tablet: FanTransform[]
  groupOffsetX: number
  groupOffsetXLg: number
}

interface FanBreakpointConfig {
  cardWidth: number
  innerAngle: number
  maxAngle: number
  innerSpread: number
  maxSpread: number
  innerDrop: number
  maxDrop: number
  centerScale: number
  edgeScale: number
  leftSpreadMul: number
  leftAngleMul: number
  leftDrop: number
  leftScale: number
  centerZ: number
}

const DEG2RAD = Math.PI / 180

const FAN_CONFIG: Record<FanBreakpoint, FanBreakpointConfig> = {
  desktop: {
    cardWidth: 300,
    innerAngle: 9,
    maxAngle: 17,
    innerSpread: 142,
    maxSpread: 262,
    innerDrop: 14,
    maxDrop: 28,
    centerScale: 1.05,
    edgeScale: 0.91,
    leftSpreadMul: 202 / 142,
    leftAngleMul: 12 / 9,
    leftDrop: 22,
    leftScale: 0.94,
    centerZ: 40
  },
  tablet: {
    cardWidth: 260,
    innerAngle: 8,
    maxAngle: 15,
    innerSpread: 114,
    maxSpread: 210,
    innerDrop: 12,
    maxDrop: 24,
    centerScale: 1.04,
    edgeScale: 0.9,
    leftSpreadMul: 164 / 114,
    leftAngleMul: 10 / 8,
    leftDrop: 18,
    leftScale: 0.93,
    centerZ: 40
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Fill right first, then left — matches legacy n=4 slot mapping. */
function sideIndex(i: number, n: number): number {
  if (i === 0) return 0
  const rightCount = Math.ceil((n - 1) / 2)
  if (i <= rightCount) return i
  return -(i - rightCount)
}

function spreadScale(maxSide: number): number {
  return Math.min(1, 3 / maxSide)
}

function fanTransformForSide(side: number, cfg: FanBreakpointConfig, maxSide: number): FanTransform {
  if (side === 0) {
    return {
      rotate: 0,
      translateX: 0,
      translateY: 0,
      scale: cfg.centerScale,
      zIndex: cfg.centerZ
    }
  }

  const abs = Math.abs(side)
  const sign = Math.sign(side)
  const tier = maxSide === 1 ? 0 : (abs - 1) / (maxSide - 1)
  const compression = spreadScale(maxSide)
  const maxSpread = cfg.maxSpread * compression
  const maxAngle = cfg.maxAngle * compression
  const maxDrop = cfg.maxDrop * compression

  if (side < 0 && abs === 1) {
    return {
      rotate: sign * cfg.innerAngle * cfg.leftAngleMul,
      translateX: sign * cfg.innerSpread * cfg.leftSpreadMul,
      translateY: cfg.leftDrop,
      scale: cfg.leftScale,
      zIndex: 30 - 5
    }
  }

  const wingZ = 30 - (abs - 1) * 10

  return {
    rotate: sign * lerp(cfg.innerAngle, maxAngle, tier),
    translateX: sign * lerp(cfg.innerSpread, maxSpread, tier),
    translateY: lerp(cfg.innerDrop, maxDrop, tier),
    scale: lerp(cfg.centerScale - 0.08, cfg.edgeScale, tier),
    zIndex: wingZ
  }
}

/** Visual centroid shift for .fanList — keeps index 0 at tx=0 on its anchor. */
export function fanGroupOffset(transforms: FanTransform[], cardWidth: number): number {
  if (transforms.length === 0) return 0
  const visualCx = transforms.map(
    (t) => t.translateX + (cardWidth / 2) * t.scale * Math.sin(t.rotate * DEG2RAD)
  )
  const mean = visualCx.reduce((sum, x) => sum + x, 0) / transforms.length
  return -mean
}

export function computeFanTransforms(count: number, bp: FanBreakpoint): FanTransform[] {
  if (count === 0) return []
  const cfg = FAN_CONFIG[bp]
  const maxSide = Math.max(1, Math.ceil((count - 1) / 2))
  return Array.from({ length: count }, (_, i) => fanTransformForSide(sideIndex(i, count), cfg, maxSide))
}

export function getFanLayout(count: number): FanLayout {
  const desktop = computeFanTransforms(count, 'desktop')
  const tablet = computeFanTransforms(count, 'tablet')
  return {
    desktop,
    tablet,
    groupOffsetX: fanGroupOffset(tablet, FAN_CONFIG.tablet.cardWidth),
    groupOffsetXLg: fanGroupOffset(desktop, FAN_CONFIG.desktop.cardWidth)
  }
}

export function fanVars(t: FanTransform): CSSProperties {
  return {
    ['--fan-rotate' as string]: `${t.rotate}deg`,
    ['--fan-tx' as string]: `${t.translateX}px`,
    ['--fan-ty' as string]: `${t.translateY}px`,
    ['--fan-scale' as string]: String(t.scale),
    ['--fan-z' as string]: String(t.zIndex)
  }
}

export function fanGroupVars(groupOffsetX: number, groupOffsetXLg: number): CSSProperties {
  return {
    ['--fan-group-tx' as string]: `${groupOffsetX}px`,
    ['--fan-group-tx-lg' as string]: `${groupOffsetXLg}px`
  }
}
