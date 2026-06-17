// Layout anchors — sync with docs/moodboard/MANIFEST.json cross_cutting.
// PR5 extends with railing/platform geometry dims.

export const FLOOR_Y = -0.85
export const LEG_HEIGHT = 0.32
export const BASE_PLATE_THICKNESS = 0.08
export const BASE_PLATE_Y = FLOOR_Y + LEG_HEIGHT + BASE_PLATE_THICKNESS / 2

export const COIL_HEIGHT = 1.85
export const COIL_CORE_Y = BASE_PLATE_Y + BASE_PLATE_THICKNESS / 2 + COIL_HEIGHT / 2

export const TOP_PLATE_THICKNESS = 0.04
export const TOP_PLATE_Y = COIL_CORE_Y + COIL_HEIGHT / 2 + TOP_PLATE_THICKNESS / 2
export const TORUS_Y = TOP_PLATE_Y + 0.18
export const FINIAL_Y = TORUS_Y + 0.16 + 0.11
export const TORUS_RIM_RADIUS = 0.85

export const CAGE_RADIUS = 0.58
export const CAGE_BAR_COUNT = 24
export const CAGE_BAR_LENGTH = 1.95
export const RING_Y_OFFSETS = [-0.85, -0.35, 0.15, 0.55] as const

export const COIL_DISSOLVE_AFTER_FLASH = 0.34
export const COIL_RUPTURE_START = 0.75
export const COIL_RUPTURE_END = 1.65
export const COIL_DESTRUCTION_END = 2.75

export const FX_TIER_WIDTH_PX = 800
export const COIL_RESET_CHARGE_LO = 0.005
export const HOT_RIM_COUNT = 32

export const FINIAL_VISIBLE = false

// step-02 acceptance: copperT ≈ 0.15 Planckian on winding at signal (click 3).
export const COPPER_HEAT_SIGNAL_TARGET = 0.15
export const COPPER_HEAT_INTENSITY_WEIGHT = 0.2
export const COPPER_HEAT_CHARGE_WEIGHT = 0.4

export const WINDING_PRESET = {
  height: COIL_HEIGHT - 0.06,
  radius: 0.435,
  turns: 120,
  samplesPerTurn: 8,
  tubeRadius: 0.012,
  radialSegments: 6
} as const

// MANIFEST cross_cutting reference values (PR5 consumes railing_radius_target).
export const RAILING_RADIUS_TARGET = 1.0
