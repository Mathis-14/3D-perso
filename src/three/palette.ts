import { Color } from 'three'

// Electric identity = blue-white ice. Orange is strike-localized + Planckian
// metal only. All Three-side color constants live here; CSS accents mirrored
// in globals.css vars.

export const SCENE_BG = new Color('#07080d')

export const ACCENT_ARC = new Color('#4da3ff')
export const ACCENT_SURGE = new Color('#b8e8ff')
export const ACCENT_OVERLOAD = new Color('#e4f2ff')

export const BOLT_CORE = new Color('#f4f8ff')
export const BOLT_EDGE = new Color('#7ec4ff')
export const ARC_LIGHT = new Color('#d0eaff')

export const RIM_LIGHT = new Color('#bcd4ff')
export const FILL_LIGHT = new Color('#e9eef7')
export const AMBIENT_LIGHT = new Color('#dfe6ff')
export const HOT_RIM = new Color('#eaf2ff')
export const SPARK = new Color('#dbe8ff')

// Strike-localized only — consumers: strike RibbonBoltBatch, StrikeEventBuffer.
// Do not use in Stage, TeslaCoil emissive, or main storm batch glow.
export const STRIKE_GLOW = new Color('#ff8c2a')
export const STRIKE_CORE = new Color('#fff0d8')
export const STRIKE_LIGHT = new Color('#ff9a40')
export const STRIKE_EMBER = new Color('#ff6b1a')

// Workshop shell — warm interior volume behind the coil hero.
export const WORKSHOP_WOOD = new Color('#1a1410')
export const WORKSHOP_STONE = new Color('#2a2622')
export const WINDOW_LIGHT = new Color('#9eb8d4')
export const FOG_WORKSHOP = new Color('#0c0a14')
export const PRACTICAL_WARM = new Color('#e8dcc8')

// Planckian-ish metal heat ramp: dark -> deep red -> orange -> orange-white.
// The only sanctioned warmth in the hero: metal that is physically hot.
const HEAT_0 = new Color('#160300')
const HEAT_1 = new Color('#7a1505')
const HEAT_2 = new Color('#ff7a29')
const HEAT_3 = new Color('#ffd9a8')

export function heatColor(t: number, out: Color): Color {
  const x = Math.min(1, Math.max(0, t)) * 3
  if (x < 1) return out.copy(HEAT_0).lerp(HEAT_1, x)
  if (x < 2) return out.copy(HEAT_1).lerp(HEAT_2, x - 1)
  return out.copy(HEAT_2).lerp(HEAT_3, x - 2)
}
