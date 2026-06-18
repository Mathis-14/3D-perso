## Feature: Coil torus terminal (PR24 top geometry)
**Score (1-5):** 3
**MANIFEST steps:** step-01 (brass/copper torus read; no finial spike), step-02 (arc source at torus rim), step-03/04 (arc snap endpoints on torus)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-02-signal-arcs.jpg
**Code files:** `src/three/scenes/TeslaCoil.ts`, `src/three/scenes/coil/createCoilTorusDetail.ts`, `src/three/scenes/coil/teslaCoilConstants.ts`, `src/three/scenes/coil/teslaCoilMaterials.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Core torus: `TorusGeometry(TORUS_RIM_RADIUS=0.85, TORUS_TUBE_RADIUS=0.16, 24×96)` at `TORUS_Y=1.6` — proportions match MANIFEST cross_cutting. Finial cylinder exists but `FINIAL_VISIBLE = false` — correct vs ref (no spike).
- PR24 detail module adds 24 rim rivets, dual groove rings, 12 top-plate rivets — good ref fidelity in code. **Captures show a smooth gold donut**; rivets/grooves are sub-pixel at QA distance and unreadable.
- Ref torus is weathered brass with horizontal seams, oxidation in crevices, and anisotropic brush marks. Implementation uses flat `#917a58` MeshPhysicalMaterial (metalness 1, roughness 0.38, anisotropy 0.75) — reads as clean satin gold, not Victorian aged metal.
- `hotRim` instanced points (32) provide arc anchor glow — visible at signal/overload but idle torus lacks ref's dull patina and edge wear.
- Arc targeting uses correct rim anchor (`radius: TORUS_RIM_RADIUS, y: TORUS_Y`) — bolts originate from torus in step-02/04 captures. Geometry anchor is sound.
- Fix: add normal-map or shader micro-scratch on torus, scale rivet/groove contrast for 7 m hero read, darken/bronze-tint albedo toward ref copper-brass. Do not revert torus detail module — expose it.
