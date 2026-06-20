# IMPLEMENTER — workshop-props-v2

**Branch:** `fix/workshop-props-v2`

## Delivered

| Module | Change |
|--------|--------|
| `buildCrateModule.ts` | Merged slat + iron band geometry (`hero` / `depth` kinds) |
| `WorkshopProps.ts` | 6 hero multi-material crates, 1 instanced depth row, papers, bench legs, ropes, horn |
| `workshopMaterials.ts` | `createIronBandMaterial`, `createBrickWallMaterial` |
| `WorkshopShell.ts` | Back/side walls → brick material |
| `createWorkshopSurfaceMaps.ts` | Split `brickMaterials` / `beamMaterials` / `crateMaterials` |
| `createWorkshopEnvironment.ts` | Map binding for brick/beam split |
| `createSlattedCrate.ts` | **Removed** — replaced by `buildCrateModule` |

**Coil diff:** 0 files under coil mesh/geometry (frozen).

## Draw-call strategy

- Hero crates: one mesh per crate (wood + iron bands via multi-material groups merged to single geometry).
- Depth row: single `InstancedMesh` for background crates.
- Target idle draw calls: probe via `probe-drawcalls.mjs` after maps ready.

## Verification hooks

- `capture-step01.mjs` — full + webgl PNGs
- `probe-bands.mjs` — `propPeaks.total ≥ 2`
- `probe-clutter.mjs` — crate σ ≥ 0.035
