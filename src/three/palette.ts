import { Color } from 'three'

// Electric identity palette. All Three-side color constants live here so the
// hero reads from one source; CSS accents are mirrored in globals.css vars.

export const SCENE_BG = new Color('#07080d')

export const ACCENT_ARC = new Color('#4da3ff')
export const ACCENT_SURGE = new Color('#8fd0ff')
export const ACCENT_OVERLOAD = new Color('#8d7bff')

export const BOLT_CORE = new Color('#f4f8ff')
export const BOLT_EDGE = new Color('#6d7bff')
export const ARC_LIGHT = new Color('#a9bfff')

export const RIM_LIGHT = new Color('#bcd4ff')
export const FILL_LIGHT = new Color('#e9eef7')
export const AMBIENT_LIGHT = new Color('#dfe6ff')
export const HOT_RIM = new Color('#eaf2ff')
export const SPARK = new Color('#dbe8ff')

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
