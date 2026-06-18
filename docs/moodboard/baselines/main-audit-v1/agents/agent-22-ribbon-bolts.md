## Feature: Ribbon bolt renderer (`RibbonBoltBatch` + shaders)
**Score (1-5):** 4
**MANIFEST steps:** step-04 (cyan-blue→white arc identity), step-05 (omnidirectional storm ribbons)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04/05: thick branched ribbons with soft blue aura and readable trunk width — capture click06/11 shows correct jagged branching and ribbon width taper; bloom halo under-delivers vs ref.
- Ref step-05: omnidirectional storm with coil still parseable — capture sinceDet-2.50 fills frame with white ribbons + chroma fringe; ribbon geometry is present but aesthetic is blowout not cinematic layering.
- GPU crossfade/rejitter behavior reads as lightning; ref's motion blur on arc edges not replicated (acceptable tradeoff).
**Code files:** `src/three/scenes/lightning/RibbonBoltBatch.ts`, `src/three/scenes/lightning/ribbonShaders.ts`, `src/three/scenes/lightning/boltPath.ts`, consumers: `LightningPool.ts`, `OverloadLightning.ts`, `ExplosionVfx.ts`
**Fix complexity:** S
**Recommendation:** keep
**Notes:**
- Single-mesh / single-draw-call batching for N slots is sound engineering; vertex crossfade on rejitter avoids CPU geometry churn.
- Settings lerp (`branchCount` 2→6 charge, 10 overload) matches escalating spectacle intent.
- Separate strike batch with `coreColor` / `coreBoost` in `OverloadLightning` correctly isolates orange channel from main ice-blue batch.
- Visual gap is post-chain intensity (bloom + chroma), not ribbon topology — tune composer before rewriting shaders.
- Lite tier halves trunk/branch resolution (33/9 vs 65/17) — mobile still shows ribbon character (see agent-30).
