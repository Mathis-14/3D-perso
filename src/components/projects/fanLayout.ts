import type { CSSProperties } from 'react'

/** Fan geometry for project cards (style-only layout). Center card = index 0. */

export interface FanTransform {
  rotate: number
  translateX: number
  translateY: number
  scale: number
  zIndex: number
}

/** Desktop ≥1024px — card width 300px */
export const FAN_DESKTOP: FanTransform[] = [
  { rotate: 0, translateX: 0, translateY: 0, scale: 1.05, zIndex: 40 },
  { rotate: 9, translateX: 142, translateY: 14, scale: 0.97, zIndex: 30 },
  { rotate: 17, translateX: 262, translateY: 28, scale: 0.91, zIndex: 20 },
  { rotate: -12, translateX: -202, translateY: 22, scale: 0.94, zIndex: 25 }
]

/** Tablet 768–1023px — card width 260px */
export const FAN_TABLET: FanTransform[] = [
  { rotate: 0, translateX: 0, translateY: 0, scale: 1.04, zIndex: 40 },
  { rotate: 8, translateX: 114, translateY: 12, scale: 0.96, zIndex: 30 },
  { rotate: 15, translateX: 210, translateY: 24, scale: 0.9, zIndex: 20 },
  { rotate: -10, translateX: -164, translateY: 18, scale: 0.93, zIndex: 25 }
]

export function fanVars(t: FanTransform): CSSProperties {
  return {
    ['--fan-rotate' as string]: `${t.rotate}deg`,
    ['--fan-tx' as string]: `${t.translateX}px`,
    ['--fan-ty' as string]: `${t.translateY}px`,
    ['--fan-scale' as string]: String(t.scale),
    ['--fan-z' as string]: String(t.zIndex)
  }
}
