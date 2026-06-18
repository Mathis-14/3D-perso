## Feature: Secondary copper band rings (PR24)
**Score (1-5):** 3
**MANIFEST steps:** step-01 (coil geometry — copper band stack), step-02 (secondary reads as bands; arc targets mid column), step-03 (column silhouette through reveal)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-02-signal-arcs.jpg
**Code files:** `src/three/scenes/coil/createSecondaryBandRings.ts`, `src/three/scenes/coil/teslaCoilConstants.ts`, `src/three/scenes/lightning/boltTargeting.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Full tier: 6 copper `RingGeometry` bands at `SECONDARY_RING_Y` offsets, insulation gap rings between pairs, 72 rivets (12 per band) — matches PR24/MANIFEST `discrepancy-#2-coil-geometry` intent. Lite tier correctly subsamples to 4 bands.
- Radii align with bolt anchors (`RING_OUTER_R=0.46`, `SECONDARY_RING_ANCHORS` exported for `LightningPool`). Downward arc trunks in step-02 capture terminate near column mid-body — anchor wiring works.
- **Visual fail:** bands are not readable in any idle/signal/reveal capture. Column appears as uniform black cylinder; ref shows 5–6 prominent copper hoops with dark insulation gaps and specular edge lines.
- Copper material shared with heat system but bands sit flush against dark insulation with similar luminance to unlit core; no edge lighting or ring thickness extrusion (flat `RingGeometry` planes).
- Rivets at `RIVET_RADIUS=0.005` are invisible at hero distance — ref rivets are chunky and catch window light.
- Gap rings use `#141008` insulation — correct color but same as column core, collapsing depth cues.
- Fix: extrude bands to thin tubes (or increase ring width), bump copper roughness down / add rim light response, separate gap color slightly, scale rivets 2× for hero read. Keep instancing architecture and anchor constants.
