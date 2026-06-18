import type { SecondaryRingAnchor } from '../lightning/boltTargeting'

// Layout anchors — sync with docs/moodboard/MANIFEST.json cross_cutting.

export const FLOOR_Y = -0.85

export const LEG_HEIGHT = 0.32
export const BASE_PLATE_THICKNESS = 0.08
export const BASE_PLATE_Y = FLOOR_Y + LEG_HEIGHT + BASE_PLATE_THICKNESS / 2

export const COIL_HEIGHT = 1.85
export const COIL_CORE_Y = BASE_PLATE_Y + BASE_PLATE_THICKNESS / 2 + COIL_HEIGHT / 2
export const COIL_CORE_RADIUS = 0.42
/** Visual insulation column — smaller than bolt anchor radius so copper bands read outside. */
export const COIL_INNER_RADIUS = 0.30

export const TOP_PLATE_THICKNESS = 0.04
export const TOP_PLATE_Y = COIL_CORE_Y + COIL_HEIGHT / 2 + TOP_PLATE_THICKNESS / 2
export const TOP_PLATE_RADIUS = 0.34

export const TORUS_Y = 1.6
export const TORUS_TUBE_RADIUS = 0.16
export const TORUS_RIM_RADIUS = 0.85
export const FINIAL_Y = TORUS_Y + 0.16 + 0.11

export const PLATFORM_LOWER_R = 1.12
export const PLATFORM_UPPER_R = 0.94
export const PLATFORM_WOOD_CAP_R = 0.94
export const PLATFORM_LOWER_H = 0.06
export const PLATFORM_UPPER_H = 0.06
export const PLATFORM_WOOD_CAP_H = 0.02
export const PLATFORM_LOWER_Y = FLOOR_Y + 0.03
export const PLATFORM_UPPER_Y = FLOOR_Y + 0.09
export const PLATFORM_WOOD_CAP_Y = PLATFORM_UPPER_Y + 0.03

export const BARREL_HEIGHT = 0.5
export const BARREL_RADIUS = 0.82
export const BARREL_Y = PLATFORM_UPPER_Y + BARREL_HEIGHT / 2
export const STAVE_COUNT = 16
export const STAVE_COUNT_LITE = 8
export const BAND_COUNT = 3
export const BAND_RADIUS = 0.84
export const BAND_TUBE_R = 0.022
export const BAND_Y_OFFSETS = [-0.18, 0, 0.18] as const

export const RING_OUTER_R = 0.46
export const BAND_INNER_R = 0.418
export const BAND_CU_THICKNESS = 0.024
/** Mid-line radius for extruded copper band torus (copper-bands-v1). */
export const BAND_MAJOR_R = (BAND_INNER_R + RING_OUTER_R) / 2
/** Tube radius = half radial annulus width so extruded bands match flat ring coverage. */
export const SECONDARY_BAND_TUBE_R = (RING_OUTER_R - BAND_INNER_R) / 2
export const BAND_GAP_HEIGHT = 0.016
export const BAND_GAP_INNER_R = 0.412
export const BAND_GAP_OUTER_R = 0.468
export const BAND_SEGMENTS = 72
export const BAND_SEGMENTS_LITE = 48
/** 2× hero read vs PR24 — agent-18 band-rings audit. */
export const RIVET_RADIUS = 0.010
export const RIVETS_PER_BAND = 12
export const PLATFORM_RIVET_COUNT = 16
export const RIVET_Y_OFFSET = 0.006
export const LITE_BAND_INDICES = [0, 2, 4, 5] as const
export const SECONDARY_RING_Y = [
  -0.245, -0.101, 0.043, 0.187, 0.331, 0.475
] as const

export const RAILING_RADIUS = 1.0
export const RAIL_Y = -0.34
export const RAILING_MID_Y = RAIL_Y
export const POST_COUNT = 12
export const POST_COUNT_LITE = 8
export const POST_R = 0.01
export const POST_H = 0.42
export const RAIL_TUBE_R = 0.011
export const FINIAL_SPHERE_R = 0.016

export const COIL_DISSOLVE_AFTER_FLASH = 0.34
export const COIL_RUPTURE_START = 0.75
export const COIL_RUPTURE_END = 1.65
export const COIL_DESTRUCTION_END = 2.75

export const FX_TIER_WIDTH_PX = 800
export const COIL_RESET_CHARGE_LO = 0.005
export const HOT_RIM_COUNT = 32

export const FINIAL_VISIBLE = false

export const COPPER_HEAT_SIGNAL_TARGET = 0.15
export const COPPER_HEAT_INTENSITY_WEIGHT = 0.2
export const COPPER_HEAT_CHARGE_WEIGHT = 0.4

export const SECONDARY_RING_ANCHORS: readonly SecondaryRingAnchor[] =
  SECONDARY_RING_Y.map((y) => ({ y, radius: RING_OUTER_R }))
