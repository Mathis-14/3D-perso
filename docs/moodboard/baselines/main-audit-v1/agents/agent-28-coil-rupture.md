## Feature: Coil rupture & staged destruction (`teslaCoilVisualState`)
**Score (1-5):** 3
**MANIFEST steps:** step-05 (rupture begins 0.75s top-first; silhouette through decay), step-06 (railing fail 0.95–2.25s, base last 1.55s)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-3p50-step-06-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-05: coil intact early, top breaks first, copper bands readable through smoke — capture sinceDet 0.50 still shows torus/column; by 1.5s geometry bloom-occluded, rupture motion not parseable.
- Ref step-06: railing failing, base persists — code fades `cageAlive` 0.95–2.25s, `baseAlive` from 1.55s; visual void env limits verification.
- `COIL_RUPTURE_START 0.75` / `COIL_RUPTURE_END 1.65` syncs with smoke ramp — timing PASS; visual top-break shake (`torusAssembly.position.y` jitter) too subtle under bloom.
**Code files:** `src/three/scenes/coil/teslaCoilVisualState.ts`, `src/three/scenes/coil/teslaCoilConstants.ts` (`COIL_RUPTURE_*`, `COIL_DESTRUCTION_END`), `src/three/scenes/coil/teslaCoilTick.ts`, `src/three/core/detonationTiming.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Staged visibility (`topAlive`, `cageAlive`, `coreAlive`, `bandAlive`, `baseAlive`) matches MANIFEST destruction order — strong code contract.
- `destroyCoilNow()` at flash handoff (`COIL_DISSOLVE_AFTER_FLASH 0.34`) integrates with step-07 path.
- sinceDet 1.5–2.5s: coil silhouette MANIFEST requirement ("arcs remain through decay") fails visually — bloom erases geometry read.
- Increase rupture amplitude (scale/rotation breaks) only after bloom ceiling fix; otherwise adds invisible motion.
- Keep rupture state machine; do not revert staged fades.
