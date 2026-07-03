import type { CSSProperties } from 'react'

/** Fan geometry for project cards (style-only layout). Center card = index 0. */

export interface FanTransform {
  rotate: number
  translateX: number
  translateY: number
  scale: number
  zIndex: number
}

interface FanTierConfig {
  stepX: number
  stepY: number
  rotateStep: number
  centerScale: number
  baseScale: number
  scaleStep: number
  centerZ: number
}

const FAN_TIER: Record<'desktop' | 'tablet', FanTierConfig> = {
  desktop: {
    stepX: 142,
    stepY: 14,
    rotateStep: 8.5,
    centerScale: 1.05,
    baseScale: 0.97,
    scaleStep: 0.04,
    centerZ: 40
  },
  tablet: {
    stepX: 114,
    stepY: 12,
    rotateStep: 7.5,
    centerScale: 1.04,
    baseScale: 0.96,
    scaleStep: 0.04,
    centerZ: 40
  }
}

/** Map card index to symmetric fan slot (0 = hero center). */
function fanSlot(index: number, count: number): number {
  if (index === 0) return 0
  const rightCount = Math.ceil((count - 1) / 2)
  const sideIndex = index - 1
  if (sideIndex < rightCount) return sideIndex + 1
  return -(sideIndex - rightCount + 1)
}

function rawFanTransform(slot: number, cfg: FanTierConfig): FanTransform {
  if (slot === 0) {
    return {
      rotate: 0,
      translateX: 0,
      translateY: 0,
      scale: cfg.centerScale,
      zIndex: cfg.centerZ
    }
  }

  const abs = Math.abs(slot)
  return {
    rotate: slot * cfg.rotateStep,
    translateX: slot * cfg.stepX,
    translateY: abs * cfg.stepY,
    scale: cfg.baseScale - (abs - 1) * cfg.scaleStep,
    zIndex: cfg.centerZ - abs * 10 + (slot < 0 ? -5 : 0)
  }
}

/** Centroid-correct so the fan group is optically centered in fanStage. */
export function computeFanTransforms(count: number, tier: 'desktop' | 'tablet'): FanTransform[] {
  const cfg = FAN_TIER[tier]
  const raw = Array.from({ length: count }, (_, i) => rawFanTransform(fanSlot(i, count), cfg))
  const meanTx = raw.reduce((sum, t) => sum + t.translateX, 0) / count
  return raw.map((t) => ({ ...t, translateX: t.translateX - meanTx }))
}

export function getFanLayout(count: number): {
  desktop: FanTransform[]
  tablet: FanTransform[]
} {
  return {
    desktop: computeFanTransforms(count, 'desktop'),
    tablet: computeFanTransforms(count, 'tablet')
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
