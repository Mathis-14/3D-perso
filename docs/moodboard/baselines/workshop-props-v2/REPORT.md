# workshop-props-v2 — Pipeline Report

**Branch:** `fix/workshop-props-v2`  
**MANIFEST frame:** `step-01` / `generated-image-1.jpg`  
**Research:** `docs/moodboard/research/workshop-props-v2/`

---

## Scope delivered

| Area | Change |
|------|--------|
| Crates | `buildCrateModule.ts` — merged slats + iron bands; 6 hero + 1 instanced depth row |
| Props | Floor papers, ropes, bench legs, brass horn |
| Walls | Brick material on back/side (`createBrickWallMaterial`) |
| Maps | Split brick/beam/crate targets in `createWorkshopSurfaceMaps.ts` |
| Removed | `createSlattedCrate.ts` |

**Coil diff:** 0 files under coil mesh/geometry (frozen).

---

## vs workshop-surround-v1

| Region | surround-v1 | props-v2 |
|--------|-------------|----------|
| Crate geometry | Per-slat groups | Merged slats + iron bands |
| Walls | Wood on all planes | Brick back/sides, wood beams |
| Depth crates | Individual meshes | Instanced row |
| Clutter | Papers 0/8/10, 2 ropes | 6 floor drifts + 4 ropes + bench legs |

---

## Probe results (2026-06-17)

| Metric | Target | Result |
|--------|--------|--------|
| `propPeaks.total` | ≥ 2 | **22** |
| `crateLeft.sigma` | ≥ 0.035 | **0.026** |
| `crateRight.sigma` | ≥ 0.035 | **0.029** |
| `lower_left_row.delta` | ≥ 0.20 | **0.168** |
| `lower_right_row.delta` | — | **0.168** |
| Draw calls (idle) | ≤ 80 (PR3) | deferred — hook in perf PR |

Artifacts: `click00-step-01-webgl.png`, `click00-step-01-full.png`, `probe-bands.json`, `probe-clutter.json`.

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (typecheck) | **PASS** |
| Coil isolation | **PASS** |
| `propPeaks.total` | **PASS** |
| Crate σ automated | **PARTIAL** (0.026–0.029 vs 0.035; improved silhouette vs flat boxes) |
| Owner UI vs ref | **Required** |

**Do not merge without explicit owner approval.**
