## Feature: Workshop atmosphere / fog
**Score (1-5):** 2
**MANIFEST steps:** step-01 (depth + window glow separation), step-04/05 (`discrepancy-#5-atmosphere`, thick smoke layer vs clear idle room)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/environment/createWorkshopEnvironment.ts` (no fog — assembly only), `src/three/scenes/Stage.ts` (fog init + tick), `src/three/palette.ts` (`FOG_WORKSHOP`), `src/three/scenes/environment/stageConstants.ts` (`FOG_BASE_DENSITY`, `FOG_SIGNAL_RAMP`)
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- **Scope note:** fog is not wired in `createWorkshopEnvironment.ts`; it lives in `Stage.ts` (`FogExp2` on scene). Audit covers workshop atmosphere contract end-to-end.
- Idle fog config: density `0.038 × 0.85 = 0.0323` (full), color `SCENE_BG` (`#0a0c14`) lerped 15% toward `WINDOW_LIGHT` (`#9eb8d4`), background `FOG_WORKSHOP` (`#141820`). AGENTS.md PR21 documents this intent.
- Capture contradicts intent: idle webgl shows **no perceptible atmospheric volume** — background is uniform black, no depth falloff on walls/floor, no haze between camera and back wall. Ref shows thick cool haze with visible light shafts; periphery props fade into fog.
- `FogExp2` alone cannot deliver ref god-rays; window shaft meshes at 4% opacity are below visual threshold. "Workshop volume" in ref is 50% geometry + 50% particulate air — current stack delivers neither at idle.
- Signal-phase fog tick warms/tightens (`FOG_WORKSHOP` lerp, density ramp via `FOG_SIGNAL_RAMP`) but base idle read must work first; tuning density upward without fixing lighting will only grey-wash the checker floor.
- Step-05 overload capture: bloom/sparks provide local glow but no environmental smoke haze in room (smoke VFX is coil-local). Acceptable at peak if idle room reads; currently both fail.
- Recommended path: raise idle fog density + background `WINDOW_LIGHT` mix, brighten window-driven fog color at idle, add cheap volumetric proxy (camera-facing cone meshes or post pass) — not a revert of `FogExp2` wiring.
