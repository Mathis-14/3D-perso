import { Color } from 'three'

// PR23: sampled from public/new_gen/ + MANIFEST acceptance rows.
// Cinematic ice-blue identity; orange strike-localized + Planckian copper only.

export const SCENE_BG = new Color('#0a0c14')

export const ACCENT_ARC = new Color('#5a88b8')
export const ACCENT_SURGE = new Color('#a8d0ec')
export const ACCENT_OVERLOAD = new Color('#d8ecf8')

export const BOLT_CORE = new Color('#f8fcff')
export const BOLT_EDGE = new Color('#72a8d8')
export const ARC_LIGHT = new Color('#c8e0f4')

export const RIM_LIGHT = new Color('#a8c4e0')
export const FILL_LIGHT = new Color('#e4eaf2')
export const AMBIENT_LIGHT = new Color('#d8e4f4')
export const HOT_RIM = new Color('#dce8f8')
export const SPARK = new Color('#d0e0f4')

// Strike-localized only — StrikeEventBuffer + strike RibbonBoltBatch.
export const STRIKE_GLOW = new Color('#ff8c2a')
export const STRIKE_CORE = new Color('#fff0d8')
export const STRIKE_LIGHT = new Color('#ff9a40')
export const STRIKE_EMBER = new Color('#ff6b1a')

// Workshop shell — img-s01-env / img-s01-floor sampled, warm wood + cool window practicals.
export const WORKSHOP_WOOD = new Color('#2c241c')
export const WORKSHOP_STONE = new Color('#3a3228')
export const WINDOW_LIGHT = new Color('#9eb8d4')
export const FOG_WORKSHOP = new Color('#1a2230')
export const PRACTICAL_WARM = new Color('#d4c4a8')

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
