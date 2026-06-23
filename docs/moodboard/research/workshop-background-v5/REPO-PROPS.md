# REPO-PROPS — stool, pipes, shelf proxy

**Sources:** [`workshopMaterials.ts`](../../../../src/three/scenes/environment/workshopMaterials.ts) `createStoolMaterial`, `createPipePropMaterial` (unused); `buildCrateModule` merge pattern.

## Adopt

- New **`WorkshopBackgroundProps.ts`** (~150 lines) — keeps `WorkshopProps.ts` under monolith threshold.
- **Stool** rear-left: `{ x: −5.8, z: −3.4 }` — seat + 3 legs, `createStoolMaterial()`.
- **Pipe scatter** 4× `CylinderGeometry` instances with `createPipePropMaterial()` at rear mid-depth.
- **Shelf proxy** stacked thin boxes left bay `{ x: −6.2, z: −4.2 }`.
- **Wall rope** optional `TubeGeometry` on left wall mid-height.

## Reject

- Hero-follower anchors — fixed world positions in rear/mid bays only.
