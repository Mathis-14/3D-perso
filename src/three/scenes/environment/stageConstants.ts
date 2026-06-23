export const FLOOR_Y = -0.85
export const ROOM_WIDTH = 24
export const ROOM_HEIGHT = 10
export const ROOM_DEPTH = 20
export const FLOOR_SURFACE_Y = FLOOR_Y + 0.01
export const FLOOR_PLANE_W = ROOM_WIDTH + 16
export const FLOOR_PLANE_D = ROOM_DEPTH + 20
export const PLATFORM_CLEAR_RADIUS = 1.35

/** Grid neon suppressed inside workshop stone platform (matches floor shader). */
export const GRID_PLATFORM_SUPPRESS_RADIUS = PLATFORM_CLEAR_RADIUS + 0.15

/** Shader early-out when grid mix is below this (idle / pre-overload). */
export const GRID_IDLE_DISCARD_EPS = 0.008

/** Alpha ramp endpoints in createGridFloor fragment shader. */
export const GRID_ALPHA_MIN = 0
export const GRID_ALPHA_MAX = 0.2

/** Max uGridMix after overload envelope (subtle, not PR2-neon). */
export const GRID_MIX_OVERLOAD_CAP = 0.38

/** Overload envelope band where grid may rise (aligns step-05 t≈0.32–3.05). */
export const GRID_MIX_OVERLOAD_START = 0.12

export const BACK_WALL_Z = -ROOM_DEPTH / 2
export const SIDE_WALL_X = ROOM_WIDTH / 2

export const WINDOW_Y = 3.2
export const WINDOW_WIDTH = 4.0
export const WINDOW_HEIGHT = 3.0

/** Side-wall tall factory windows (step-01 ref). */
export const SIDE_WINDOW_Z = -1.2
export const SIDE_WINDOW_WIDTH = 3.2
export const SIDE_WINDOW_HEIGHT = 2.8

/** Demoted back-wall narrow panes — subordinate to side apertures. */
export const BACK_NARROW_WINDOW_WIDTH = 1.6
export const BACK_NARROW_WINDOW_HEIGHT = 2.4

/** Ceiling hoist / plumb bob proxy anchor (upper-right bay). */
export const CEILING_GARNISH_X = 5.8
export const CEILING_GARNISH_Y = ROOM_HEIGHT - 1.85
export const CEILING_GARNISH_Z = -2.2

export const FOG_BASE_DENSITY = 0.046
export const FOG_BASE_DENSITY_LITE = 0.038
export const FOG_SIGNAL_RAMP = 0.03
