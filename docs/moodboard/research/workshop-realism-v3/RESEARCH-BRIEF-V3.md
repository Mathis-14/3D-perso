# RESEARCH-BRIEF-V3 — Aggregator spec for Planner

**Agent:** Aggregator  
**Inputs:** DESCRIBE-CRATES, DESCRIBE-SURROUND, DESIGN-REALISM-V3, GAP-DELTA-V3

## Ranked implementation (one PR)

1. `buildCrateModule.ts` — vertical frame-and-panel, rivets, end caps
2. `workshopMaterials.ts` + `createWorkshopSurfaceMaps.ts` — hero/depth/iron split
3. `WorkshopProps.ts` — 5 heroes, clutter anchors, depth trim, pipe/stool
4. `WorkshopFloor.ts` — platform dais ring mesh
5. `workshopMaterials.ts` floor shader v2 (FBM, contact AO, maps)
6. `WorkshopShell.ts` — god-ray opacity boost
7. `WorkshopLighting.ts` — warm spill + softened propRimFade
8. Baseline `workshop-realism-v3/` + probes

## Gates

| Metric | Target |
|--------|--------|
| `propPeaks.total` | ≥ 2 |
| crate σ | ≥ **0.035** |
| platform lip Δ | ≥ **0.12** |
| Coil diff | 0 |

## Do not touch

`TeslaCoil.ts`, `src/three/scenes/coil/**` mesh, `Camera.ts`, `bloomConstants.ts`
