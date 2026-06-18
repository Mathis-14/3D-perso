/** Shared seconds-after-detonation timeline for overload, flash, bright ramp, and UI handoff. */

export const OVERLOAD_SPIKE_END = 0.32
export const OVERLOAD_HOLD_END = 4.35
/** Full-screen white flash starts only after red-orange overload is readable. */
export const WHITE_SCREEN_FLASH_AT = 4.35
/** Canvas / scene bright ramp toward DOM handoff. */
export const BRIGHT_RAMP_START = 4.1
export const BRIGHT_RAMP_END = 5.05
/** Effective full-screen sphere coverage; the hard DOM handoff begins here. */
export const SPHERE_EFFECTIVE_COVERAGE_AT = 4.07
export const UI_HANDOFF_AT = 4.9
/** Electrostatic papers fully faded (step-06 atmosphere cutoff). */
export const PAPERS_FADE_END = 4.2

/** Overload smoke ramp from coil rupture through peak hold and pre-flash fade. */
export const SMOKE_RAMP_START = 0.75
export const SMOKE_PEAK_START = 1.5
export const SMOKE_PEAK_END = 3.0
export const SMOKE_FADE_START = 3.4
export const SMOKE_FADE_END = 4.05

export const REDUCED_OVERLOAD_END = 0.72
export const REDUCED_BRIGHT_START = 0.55
export const REDUCED_BRIGHT_END = 1.15
export const REDUCED_UI_HANDOFF_AT = 1.22
