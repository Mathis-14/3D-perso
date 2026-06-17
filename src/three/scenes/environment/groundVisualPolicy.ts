import { MathUtils } from 'three'
import type { ScrollState } from '../../core/Loop'
import { GRID_MIX_OVERLOAD_CAP, GRID_MIX_OVERLOAD_START } from './stageConstants'

export interface GroundVisualState {
  gridMix: number
  gridSignal: number
  ringSignal: number
  breatheIntensity: number
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Maps scroll → ground VFX. Grid/ring/breathe driven only by post-detonation overload. */
export function computeGroundVisualState(
  scroll: ScrollState,
  reducedMotion: boolean
): GroundVisualState {
  const overloadVisual = scroll.overload * (1 - scroll.bright * 0.65)
  const inOverloadBand =
    scroll.overload > GRID_MIX_OVERLOAD_START && scroll.bright < 0.52

  if (!inOverloadBand) {
    return { gridMix: 0, gridSignal: 0, ringSignal: 0, breatheIntensity: 0 }
  }

  const envelope = smoothstep01(GRID_MIX_OVERLOAD_START, 0.45, scroll.overload)
  const gridMix = Math.min(
    overloadVisual * envelope * (1 - scroll.bright * 0.7),
    GRID_MIX_OVERLOAD_CAP
  )

  return {
    gridMix,
    gridSignal: gridMix,
    ringSignal: overloadVisual * 0.55,
    breatheIntensity: overloadVisual * (reducedMotion ? 2.4 : 5.5)
  }
}
