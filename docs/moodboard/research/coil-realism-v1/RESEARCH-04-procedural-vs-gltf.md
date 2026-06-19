# RESEARCH-04 — Procedural vs glTF Hero Coil

**Lens:** R04 — when to keep parametric coil  
**Repo:** 100% procedural factories, no glTF loader  
**Design-lock:** **mandatory** — same silhouette

## Findings

1. **Procedural strengths:** Lightweight, parametric rebake on constant change, no LCP mesh fetch, matches `teslaCoilConstants.ts` ↔ MANIFEST sync. ([Medium procedural Three.js](https://medium.com/@LEM_ing/procedural-generation-of-3d-objects-with-three-js-9874806da449))
2. **glTF strengths:** Authored silhouettes, complex UVs, animation — best for imported props/showroom. ([IGC glTF pipeline](https://intelligentgraphicandcode.com/development/threejs-interfaces/asset-pipeline))
3. **Hybrid (repo precedent):** `cinematic-three-v1.md` Option B — **procedural geo + baked tileable maps** — highest ROI for coil. glTF ★★★ vs baked maps ★★★★★.
4. **Coil-specific:** Replacing coil with glTF **breaks design-lock** (bolt anchors, band Y positions, rupture timing tied to procedural parts). Would require re-validation of entire MANIFEST arc stack.
5. **When glTF helps this project:** Workshop props, future showroom case-study meshes — not hero coil.
6. **Instancing:** 64 papers, rivet instances already use InstancedMesh — keep pattern.

## Recommendation

**Stay procedural.** Ship albedo/roughness/normal/AO as tileables on existing UVs. glTF flagged **optional future** for side-valve sculpt only if bake-to-texture insufficient.

## Risks

- glTF migration = multi-week rewrite, high regression risk on detonation/rupture.

## Design-lock compliance

**Yes** — explicitly rejects glTF coil replacement.
