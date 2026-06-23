# REPO-SCENEGRAPH — prop anchors and followers

**Sources:** three.js GLTF scene graph (group hierarchy); our [`crateFraming.ts`](../../../../src/three/scenes/environment/crateFraming.ts) resolver pattern.

## Adopt

- **Single source of truth** — `FULL_HERO_TEMPLATE` drives heroes; `resolveFloorPapers`, `resolveRopeAnchors`, `resolveBenchAnchor`, `resolveFullLightingAnchors`, `resolveContactAoAnchors` derive from heroes.
- **Bench as follower with decoupled offset** — not shared xz with H1; use template offset `(Δx, Δz)` from H1 anchor.
- **Dispose via Set<Geometry/Material>** — WorkshopProps cleanup unchanged.

## Reject

- Parent `Group` per hero with child clutter — over-engineering; relative offsets in resolver sufficient.

## Framing v4 impact

Update `resolveBenchAnchor` to `{ x: h1.x - 0.9, z: h1.z + 0.35 }`. Clutter followers auto-track hero z bump (+0.6).
