# RESEARCH-BRIEF-PROPS-V2 — Aggregated spec for Planner

**Agent:** Aggregator  
**Inputs:** GAP-ANALYSIS P0/P1 props, DESCRIBE-PROPS-V2, DESIGN-PROPS-V2, RESEARCH-VERIFY (PASS)

## Ranked implementation

1. **`buildCrateModule.ts`** — merged slats + iron band groups; hero + depth archetypes
2. **`WorkshopProps.ts`** — replace slatted groups + box instancing; floor paper drifts; 3 ropes; bench legs
3. **`workshopMaterials.ts`** — `createIronBandMaterial`, `createBrickWallMaterial`
4. **`WorkshopShell.ts`** — back/side walls use brick material; maps via `createWorkshopSurfaceMaps`
5. **Delete** slatted path from production props (keep file until import removed)
6. **Baseline** `workshop-props-v2/` — capture, probe-bands, probe-clutter, probe-drawcalls

## Gates

| Metric | Target |
|--------|--------|
| `propPeaks.total` | ≥ 2 |
| `crateLeft/Right.sigma` | ≥ **0.035** |
| Draw calls idle | log baseline (PR3 ≤ 80) |
| Coil diff | 0 files |

## Do not touch

`TeslaCoil.ts`, `src/three/scenes/coil/**` geometry/materials, `Camera.ts`, `bloomConstants.ts`
