/**
 * Post-processing bloom tuning (Profile C — main-audit-v1 retune).
 *
 * Profile B (PR18) hit intensity ~2.25 on paper but step-05 captures whiteout
 * the column and bury smoke/strikes/papers. Profile C raises the luminance
 * knee and lowers overload ramp so only HDR bolt cores bloom.
 *
 * step-05 gate (MANIFEST `step-05`):
 * - column-white-ratio ≤ 0.40 at sinceDet≈2.5s
 * - arcs + floor breathe readable; smoke/strikes not submerged
 */
export const BLOOM_BASE_INTENSITY = 0.85

/** Only true HDR emitters pass — grid/column mid-tones stay below knee. */
export const BLOOM_LUMINANCE_THRESHOLD = 2.15

/** Tight knee — less halo bleed into column silhouette. */
export const BLOOM_LUMINANCE_SMOOTHING = 0.06

export const BLOOM_RADIUS = 0.58

/** Peak ≈ 0.85 + 1.05 = 1.90 — within MANIFEST 2.2–2.4 read without whiteout. */
export const BLOOM_OVERLOAD_RAMP = 1.05
