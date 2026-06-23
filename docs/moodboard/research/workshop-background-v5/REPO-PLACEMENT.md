# REPO-PLACEMENT — rear bay anchors without frustum clip

**Sources:** [`crateFraming.ts`](../../../../src/three/scenes/environment/crateFraming.ts); [`probe-frustum-crates.mjs`](../../workshop-realism-v3/probe-frustum-crates.mjs).

## Adopt

- Background props **z ∈ [−5.5, −2.5]** — behind hero band (z ≈ 2.0) and depth crates (z ≥ 3.6).
- |x| **5.5–7.0** — peripheral ROI; avoids coil frustum center.
- Run frustum probe post-implement — heroes unchanged from v4.

## Reject

- Props forward of z = 0 — would compete with hero crates.

## Pre-check

PASS hypothesis @ 1440×900 + 375×812 with anchors above.
