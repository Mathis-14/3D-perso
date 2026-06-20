# DESIGN-PROPS-V2 — Merged crate modules (step-01)

**Agent:** Researcher 2 — DESIGN  
**Input:** DESCRIBE-PROPS-V2 + [`WorkshopProps.ts`](../../../src/three/scenes/environment/WorkshopProps.ts)

## Geometry strategy

| Asset | Strategy | Draw calls (full tier target) |
|-------|----------|-------------------------------|
| Foreground crates (6) | `buildCrateModule.ts` — merged slats + iron bands via `BufferGeometryUtils.mergeGeometries` + material groups | **6** (was ~120+) |
| Depth-row crates (12) | Single merged slat geom → `InstancedMesh` | **1** |
| Floor papers | Instanced — 3 crate-top + **6 floor drifts** | **2** |
| Ropes | 3 `TubeGeometry` (foreground + depth) | **3** |
| Bench | Merged top + 4 legs | **1** |
| Brass horn | Hold cylinder on crate index 1 | **1** |

**Remove:** [`createSlattedCrate.ts`](../../../src/three/scenes/environment/createSlattedCrate.ts) per-slat loop from props path.

## Materials

| Key | Hex | Maps |
|-----|-----|------|
| `mat-crate-wood` | `#5a4838` | `wood-grain-*` repeat (1.8, 1.8) |
| `mat-crate-iron` | `#2a2420` metalness **0.72** roughness **0.48** | none |
| `mat-brick-wall` | `#2a2824` | `stone-slab-*` repeat (4, 4) on back/side walls |

## Lite tier

4 instanced depth crates + 2 merged foreground proxies; drop floor papers and 1 rope.

## Perf note

Log `renderer.info.render.calls` in new `probe-drawcalls.mjs` — target idle **≤ 80** post-PR1 (PR3 gate).
