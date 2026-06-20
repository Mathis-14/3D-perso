# workshop-props-v2 — PLAN

**Branch:** `fix/workshop-props-v2`  
**Base:** `main` post PR #50  
**Brief:** [`RESEARCH-BRIEF-PROPS-V2.md`](../../research/workshop-props-v2/RESEARCH-BRIEF-PROPS-V2.md)  
**Frame:** MANIFEST `step-01`

## Problem

PR #50 slatted crates pass probes but fail owner realism review vs `generated-image-1.jpg`.

## Files to change

| Path | Change |
|------|--------|
| `src/three/scenes/environment/buildCrateModule.ts` | **NEW** — merged slats + iron bands |
| `src/three/scenes/environment/WorkshopProps.ts` | Merged hero crates, instanced depth geom, floor papers, ropes, bench |
| `src/three/scenes/environment/workshopMaterials.ts` | `createIronBandMaterial`, `createBrickWallMaterial` |
| `src/three/scenes/environment/WorkshopShell.ts` | Brick wall material on back/side walls |
| `src/three/scenes/environment/createWorkshopSurfaceMaps.ts` | Bind stone maps to brick wall |
| `src/three/scenes/environment/createSlattedCrate.ts` | **DELETE** after props migration |
| `src/three/AGENTS.md` | props-v2 conventions |
| `.gitignore` | `workshop-props-v2` exceptions |

## Do not touch

`TeslaCoil.ts`, `src/three/scenes/coil/**`, `Camera.ts`, `bloomConstants.ts`

## Numeric targets

| Metric | Target |
|--------|--------|
| Foreground crate draw calls | **6** (not ~120) |
| Depth row | **1** InstancedMesh |
| VOID layout | z **1.4–2.2**, |x| **3.2–4.4** hold |
| `propPeaks.total` | ≥ 2 |
| `crate sigma` | ≥ **0.035** |

## Commits

1. `crate-merged-geometry-v2`
2. `props-clutter-v2`
3. `shell-brick-wall-v2`
4. `docs: workshop-props-v2 baseline`
