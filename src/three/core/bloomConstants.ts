/**
 * Post-processing bloom tuning (Profile B).
 *
 * step-05 gate (MANIFEST `step-05`, `docs/moodboard/gaps/pr18.json`):
 * - `step-05-column-white-ratio-max` ≤ 0.40 at sinceDet≈2.5s
 * - overload peak bloom read ~2.2–2.4 with arcs/floor breathe, not grid lift
 *
 * Profile B raises luminanceThreshold so mid-tones (grid/steel) stay dark while
 * HDR bolt cores (~luminance 4) still feed the bloom pass.
 */
export const BLOOM_BASE_INTENSITY = 0.9

/** Isolates true emitters; keeps grid/steel below the bloom knee at step-05 peak. */
export const BLOOM_LUMINANCE_THRESHOLD = 1.5

/** Tighter knee than default — reduces halo bleed into the column white read. */
export const BLOOM_LUMINANCE_SMOOTHING = 0.12

/** Slightly tighter bloom spread for step-05 column-white-ratio gate. */
export const BLOOM_RADIUS = 0.72

/** Overload bloom ramp: peak = BASE + RAMP → 0.9 + 1.35 = 2.25 at full overload. */
export const BLOOM_OVERLOAD_RAMP = 1.35
