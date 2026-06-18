## Feature: Screen flash + white handoff cover
**Score (1-5):** 3
**MANIFEST steps:** step-06 (chaos peak before flash), step-07 (handoff `#fffaf5`, DOM-primary flash, ScreenFlash may not fire post-4.07)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-4p25-step-06-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-4p25-step-06-full.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-4p25-step-06-full.png`
**vs ref (docs/moodboard/v1/):**
- step-07 ref is placeholder (`status: placeholder`); subframe 7b/7c describe warm cream `#fffaf5` wash + portfolio fan — capture sinceDet-4p25-full shows cream background and fanned project cards, aligned with 7c intent.
- MANIFEST notes DOM flash primary after 4.07s; WebGL `ScreenFlash` is optional bridge — current architecture matches that priority.
- Ref 7a (t=4.07 near-opaque cover, ghost cards) not isolated in capture set; 4.25s is post-cover, so intermediate flash peak not directly evidenced.
**Code files:** `src/three/scenes/coil/ScreenFlash.ts`, `src/three/scenes/coil/teslaCoilTick.ts`, `src/three/scenes/TeslaCoil.ts`, `src/three/core/Loop.ts` (`renderWhiteHandoffCover`, `detonationTiming.ts`)
**Fix complexity:** S
**Recommendation:** keep
**Notes:**
- `ScreenFlash` fires at `WHITE_SCREEN_FLASH_AT` (4.35s) when `flashEnabled` and `postFlash`; additive warm `#fff5eb`, peak opacity 0.72, ~0.95s decay — secondary to DOM per MANIFEST.
- Primary handoff: Loop dispatches `hero:flash-covering` at `SPHERE_EFFECTIVE_COVERAGE_AT` (4.07s), then `renderWhiteHandoffCover` with `#fffaf5` until React `hero:ui-cover-ready` kills intro.
- Capture at sinceDet-4.25 shows successful portfolio handoff with cream wash — end-state goal met even if WebGL flash frame was brief.
- `?novfx=flash` disables ScreenFlash only; DOM handoff unaffected — correct QA hook.
- Timing tension: coil dissolve / VFX cutoff at ≤4.30s per MANIFEST; `PAPERS_FADE_END 4.2` and shake zero at 4.3s align; no blocker found in flash path.
- Improvement opportunity (not revert): capture 7a subframe for evidence; optionally lower `ScreenFlash` PEAK so DOM owns the white peak exclusively.
