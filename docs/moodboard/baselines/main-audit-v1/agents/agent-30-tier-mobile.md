## Feature: Mobile / lite FX tier (`detectSceneTier`, `FX_TIER_WIDTH_PX`)
**Score (1-5):** 3
**MANIFEST steps:** step-04–06 (`lite_tier_width_px: 800` cross-cutting), step-05 (48 overload slots lite vs 96 full)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-2p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-3p50-step-06-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-4p25-step-06-full.png`
**vs ref (docs/moodboard/v1/):**
- Ref frames are desktop cinematic — mobile captures use vertical crop; storm center-held, acceptable framing.
- Mobile sinceDet 1.5–2.5s: same bloom whiteout as desktop — lite tier does not improve smoke/papers/strike legibility in peak band.
- Lite reductions: 48 storm slots, 2 smoke layers, 8 strike pool capacity, 6 charge pool slots, reduced geometry (staves/posts/bands) — storm still reads; atmosphere rows equally fail vs ref.
- Handoff sinceDet-4.25-mobile-full: portfolio fan legible — tier does not break step-07 path.
**Code files:** `src/three/scenes/environment/detectSceneTier.ts`, `src/three/scenes/TeslaCoil.ts` (`detectFxTier`, `FX_TIER_WIDTH_PX`), `src/three/scenes/coil/OverloadLightning.ts`, `src/three/scenes/coil/OverloadSmoke.ts`, `src/three/scenes/coil/StrikeEventBuffer.ts`, `src/three/scenes/lightning/LightningPool.ts`, `src/three/scenes/coil/ExplosionVfx.ts`, `src/three/scenes/Stage.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Threshold 800px consistent across `detectSceneTier` and `detectFxTier` — good single breakpoint.
- Lite overload palette period (6-slot × 8 = 48) preserves strike index cadence — MANIFEST-compliant.
- **sinceDet 1.5–2.5s on mobile:** smoke/papers/strikes equally submerged — tier-specific opacity boosts or bloom scale factor needed for small screens.
- Consider lite-only: fewer chroma offset, lower bloom intensity, slightly larger paper scale for legibility.
- Do not revert lite tier — extend with mobile-tuned contrast pass after desktop peak band fixed.
