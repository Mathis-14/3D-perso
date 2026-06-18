/** MANIFEST step-01 … step-05 camera presets — cite `discrepancy-#6-camera`. */

export const CAMERA_LOOK_Y = 0.4
export const CAMERA_LOOK_Y_BRIGHT = 0.35

/** Idle intro (step-01 workshop read); blends out as `signal` rises from 0. */
export const WORKSHOP_PRESET = {
  x: 0,
  y: 1.15,
  z: 8.5,
  fov: 42,
  lookAt: [0, CAMERA_LOOK_Y, 0] as const
} as const

/** Charge-path origin (step-01 void fallback / step-02 Z start). */
export const VOID_PRESET = {
  x: 0,
  y: 1.0,
  z: 7.2,
  fov: 36,
  lookAt: [0, CAMERA_LOOK_Y, 0] as const
} as const

/** Click-indexed anchors along the pre-detonation charge path. */
export const CHARGE_CLICK_ANCHORS = {
  0: VOID_PRESET,
  3: { x: 0, y: 1.0, z: 6.4, fov: 36.5, lookAt: [0, CAMERA_LOOK_Y, 0] as const },
  6: { x: 0, y: 1.05, z: 6.4, fov: 37, lookAt: [0, CAMERA_LOOK_Y, 0] as const },
  12: { x: 0, y: 1.05, z: 6.85, fov: 37, lookAt: [0, CAMERA_LOOK_Y, 0] as const }
} as const

/** step-05 overload hold envelope target. */
export const OVERLOAD_PRESET = {
  x: 0,
  y: 1.03,
  z: 6.9,
  fovMin: 38,
  fovMax: 40,
  lookAt: [0, CAMERA_LOOK_Y, 0] as const
} as const

/** step-04 detonation pull-back (+Z) decay window. */
export const DETONATION_PULLBACK_Z = 0.25
export const DETONATION_PULLBACK_DURATION_S = 0.3

/** Workshop fades out once `signal` clears this band (step-02 onset). */
export const WORKSHOP_SIGNAL_FADE_END = 0.12

export type CameraPose = {
  x: number
  y: number
  z: number
  fov: number
  lookAt: readonly [number, number, number]
}
