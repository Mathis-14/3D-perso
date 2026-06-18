# copper-bands-v1 — Plan

**Backlog:** P1 #6 copper band contrast / geometry read  
**Branch:** `fix/copper-bands-v1`  
**Depends:** coil-maps-v1 (#42)

## Goal

Make secondary copper band stack readable at VOID distance — ref shows 5–6 prominent hoops with dark insulation gaps.

## Scope

| Change | File |
|--------|------|
| Flat `RingGeometry` → extruded `TorusGeometry` | `createSecondaryBandRings.ts` |
| `SECONDARY_BAND_TUBE_R` = half radial annulus width | `teslaCoilConstants.ts` |
| Gap insulation `#070504`, core `#0a0806` | bands + `TeslaCoil.ts` |
| Rivets 2× (`RIVET_RADIUS = 0.010`) | `teslaCoilConstants.ts` |
| Copper brighter + lower AO crush | `teslaCoilMaterials.ts`, `createCoilSurfaceMaps.ts` |

**Out of scope:** Camera, bloom, floor, band Y anchors.

## Gates

| Probe | Bar | 
|-------|-----|
| `bandPeaks` (multi-x scan) | **≥ 4** |
| `copperColumn` (best column x) | **≥ 0.22** |
| hdr / props / torus | **HOLD** |

## Result

```
bandPeaks: 5, copperColumn: 0.268, coilTorus: 0.275
```

**Verdict: SHIP**
