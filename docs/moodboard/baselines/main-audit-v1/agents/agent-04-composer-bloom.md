## Feature: Composer post-chain (bloom, chroma, tone map, SMAA)
**Score (1-5):** 2
**MANIFEST steps:** step-02 (arc bloom read), step-04 (cyan-blue→white arcs, no violet overload), step-05 (bloom ~2.2–2.4, floor breathe cool white, column-white-ratio ≤0.40)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-02: soft bloom on bolt cores, environment still readable — capture click03 arcs are sharp white lines with almost no glow.
- Ref step-04: controlled bloom + smoke haze; ice accent `#e4f2ff` — capture click11 has heavy chroma fringe and vignette, not atmospheric smoke.
- Ref step-05: bloom ~2.2–2.4 with layered smoke and orange floor strikes — capture sinceDet-2p50 is nuclear white column blowout, grid floor lit by bloom spill, RGB fringing at edges; ref keeps coil geometry and workshop depth.
- Profile B constants target step-05 gate on paper (`0.9 + 1.35 = 2.25`) but visual outcome fails column-white-ratio and cinematic read.
**Code files:** `src/three/core/Composer.ts`, `src/three/core/bloomConstants.ts`, `src/three/core/Loop.ts` (runtime bloom/chroma offsets)
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Pass order is sound: HDR bloom+ACES → SMAA (depth attr stripped) → chroma/noise/vignette display-referred.
- `BLOOM_LUMINANCE_THRESHOLD 1.5` + `SMOOTHING 0.12` intended to keep grid dark; captures show floor grid still lifts at overload — threshold not isolating emitters enough.
- Loop chroma: `flashPulse * 0.028` + `overloadPulse * 0.020` on top of breach offset — combined with bloom peak, produces excessive fringe (visible in step-04/05 captures).
- Noise overlay 0.12 and vignette `darkness 0.7` add grit but do not substitute for ref volumetrics.
- Bloom reset to `BLOOM_BASE_INTENSITY` at flash handoff (`SPHERE_EFFECTIVE_COVERAGE_AT`) is correct for step-07 path.
- No violet overload tint — MANIFEST color axis passes; intensity/aesthetic axis fails.
