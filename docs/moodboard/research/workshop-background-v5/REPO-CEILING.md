# REPO-CEILING — overhead hoist silhouettes

**Sources:** DESCRIBE-01 pulley/plumb bob table; Bruno Simon ceiling clutter as box/tube proxy pattern.

## Adopt

- **`addCeilingGarnish`** group on full tier only: pulley block (`BoxGeometry`), vertical rope (`CylinderGeometry`), plumb bob (`BoxGeometry` taper proxy).
- Anchor upper-right bay: `CEILING_GARNISH_X ≈ 5.8`, `Y ≈ ROOM_HEIGHT − 1.85`, `Z ≈ −2.2`.
- Dark iron material reuse: `createIronBandMaterial()` or beam material — silhouette read, not hero mesh.

## Reject

- Skinned rope physics or GLTF hoist — proxy only.
- Lite-tier ceiling garnish — skip for perf.
