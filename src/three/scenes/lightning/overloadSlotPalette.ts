import type { BoltSlotSpec } from './boltTargeting'

const VIEWPORT: BoltSlotSpec = { mode: 'viewport', strength: 1, colorChannel: 'main' }
const VIEWPORT_UP: BoltSlotSpec = { mode: 'viewportUp', strength: 0.95, colorChannel: 'main' }
const DOWNWARD: BoltSlotSpec = { mode: 'downwardColumn', strength: 0.88, colorChannel: 'main' }
const CAGE_STRIKE: BoltSlotSpec = { mode: 'cageStrike', strength: 0.82, colorChannel: 'main' }
const RIM: BoltSlotSpec = { mode: 'rim', strength: 0.78, colorChannel: 'main' }
const CORE: BoltSlotSpec = { mode: 'core', strength: 0.76, colorChannel: 'main' }
const CAGE: BoltSlotSpec = { mode: 'cage', strength: 0.74, colorChannel: 'main' }
const STRIKE: BoltSlotSpec = { mode: 'strike', strength: 0.9, colorChannel: 'strike' }

/** 12-slot period: viewport×2, viewportUp×1, downwardColumn×2, cageStrike×2, rim×1, core×1, cage×1, strike×1, viewport×1 */
export const OVERLOAD_SLOT_PERIOD: readonly BoltSlotSpec[] = [
  VIEWPORT,
  VIEWPORT,
  VIEWPORT_UP,
  DOWNWARD,
  DOWNWARD,
  CAGE_STRIKE,
  CAGE_STRIKE,
  RIM,
  CORE,
  CAGE,
  STRIKE,
  VIEWPORT
]

/** 6-slot lite period */
export const OVERLOAD_SLOT_PERIOD_LITE: readonly BoltSlotSpec[] = [
  VIEWPORT,
  VIEWPORT_UP,
  DOWNWARD,
  CAGE_STRIKE,
  RIM,
  STRIKE
]

function repeatPeriod(period: readonly BoltSlotSpec[], times: number): BoltSlotSpec[] {
  const out: BoltSlotSpec[] = []
  for (let i = 0; i < times; i += 1) {
    for (const spec of period) out.push(spec)
  }
  return out
}

export const OVERLOAD_SLOT_PALETTE_FULL: readonly BoltSlotSpec[] = repeatPeriod(OVERLOAD_SLOT_PERIOD, 8)
export const OVERLOAD_SLOT_PALETTE_LITE: readonly BoltSlotSpec[] = repeatPeriod(OVERLOAD_SLOT_PERIOD_LITE, 8)

export function strikeSlotIndices(palette: readonly BoltSlotSpec[]): number[] {
  const indices: number[] = []
  for (let i = 0; i < palette.length; i += 1) {
    if (palette[i]!.colorChannel === 'strike') indices.push(i)
  }
  return indices
}
