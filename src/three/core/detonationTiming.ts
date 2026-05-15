/** Shared seconds-after-detonation timeline for overload, flash, bright ramp, and UI handoff. */

export const OVERLOAD_SPIKE_END = 0.32
export const OVERLOAD_HOLD_END = 2.65
/** Full-screen white flash starts only after red-orange overload is readable. */
export const WHITE_SCREEN_FLASH_AT = 2.65
/** Canvas / scene bright ramp toward DOM handoff. */
export const BRIGHT_RAMP_START = 2.72
export const BRIGHT_RAMP_END = 3.45
export const UI_HANDOFF_AT = 3.12

export const REDUCED_OVERLOAD_END = 0.72
export const REDUCED_BRIGHT_START = 0.55
export const REDUCED_BRIGHT_END = 1.15
export const REDUCED_UI_HANDOFF_AT = 1.22
