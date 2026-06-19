import { FX_TIER_WIDTH_PX } from '../scenes/coil/teslaCoilConstants'

/** Viewport width below which FX/env lite tier activates (matches `detectSceneTier`). */
export { FX_TIER_WIDTH_PX }

/** Scale overload bloom ramp on lite viewports — agent-30 mobile legibility pass. */
export const LITE_BLOOM_OVERLOAD_SCALE = 0.78

/** Reduce chromatic aberration on small screens. */
export const LITE_CHROMA_SCALE = 0.62

/** Strike pool opacity boost on lite tier. */
export const LITE_STRIKE_OPACITY_BOOST = 1.12

export function isLiteViewport(width: number): boolean {
  return width < FX_TIER_WIDTH_PX
}
