## Feature: Overload smoke column (`OverloadSmoke` — PR10/PR19 merged)
**Score (1-5):** 2
**MANIFEST steps:** step-04 (smoke post-detonation ramp from `COIL_RUPTURE_START`), step-05 (thick layered smoke peak `t≈1.5–3.0s`)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-full.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04: grey smoke hugging floor + column from rupture — capture sinceDet 0.50 shows arc storm + papers, no readable smoke volume (pre-ramp expected until 0.75s).
- Ref step-05: multi-depth grey volumes wrapping coil — **sinceDet 1.5–2.5s band:** capture shows arc/bloom whiteout; smoke layers not legible as separate atmospheric read (PR10 B: `smokeRatio` 0% at peak).
- PR10 lifecycle fix correct: group stays mounted 0–0.75s with opacity 0 (no premature `reset()`). PR19 tint/layer work merged but bloom-submerged in practice.
**Code files:** `src/three/scenes/coil/OverloadSmoke.ts`, `src/three/core/detonationTiming.ts` (`SMOKE_RAMP_START` 0.75, `SMOKE_PEAK_START` 1.5, `SMOKE_PEAK_END` 3.0), `src/three/scenes/TeslaCoil.ts`, `src/three/scenes/coil/teslaCoilTick.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR10/PR19 merged — keep lifecycle fix and 8-layer full / 2-layer lite structure.
- Shader radial falloff + per-layer delay/swell/drift is reasonable; peak opacity caps (~0.16–0.38) too low vs bloom intensity ~2.25.
- **sinceDet 1.5–2.5s smoke quality: FAIL** — primary MANIFEST peak band shows no layered smoke; indistinguishable from overload bloom.
- Back layers use `NormalBlending`, front `AdditiveBlending` — consider normal-blended column shell with higher opacity and bloom-exempt render pass.
- Smoke must co-dominate with arcs at peak, not arrive as invisible additive planes under whiteout.
