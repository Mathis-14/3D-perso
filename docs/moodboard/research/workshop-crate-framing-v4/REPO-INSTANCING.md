# REPO-INSTANCING — Three.js InstancedMesh patterns

**Sources:** three.js `webgl_instancing_dynamic`, `webgl_instancing_morph`; our [`WorkshopProps.ts`](../../../../src/three/scenes/environment/WorkshopProps.ts) `fillInstancedCrates`.

## Adopt

- **Depth row only via InstancedMesh** — 12 perimeter crates @ z ≥ 3.6; heroes stay individual `Mesh` for multi-material slats. Matches current split.
- **Matrix per instance** — `makeRotationY` + scale + position in one `Matrix4`; no per-frame updates at idle.
- **Tier gate** — skip `LITE_CRATE_LAYOUT` on portrait lite (`isPortraitLite`); heroes use separate lite templates.

## Reject

- Dynamic instance morph for hero crates — unnecessary; heroes need wood/interior/iron material groups.
- Merging heroes into one InstancedMesh — breaks `buildHeroCrateGeometry` multi-material.

## Framing v4 impact

**Layout-only** — no instancing API change. Depth row `FULL_CRATE_LAYOUT` unchanged per plan.
