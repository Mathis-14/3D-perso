# QUALITY — workshop-props-v2

## Code quality

- Merged crate geometry avoids per-slat draw calls while preserving silhouette variance.
- Brick vs beam map targets separated — no wood normal on stone walls.
- Instanced depth crates share one material (acceptable LOD tradeoff).

## Risks

- Iron bands only on hero crates; depth row is wood-only (by design for instancing).
- Paper clutter is procedural — may read sparse on very wide viewports.

## Regression

- step-03 window boost / floor pools unchanged in this PR.
- Coil materials and bloom untouched.
