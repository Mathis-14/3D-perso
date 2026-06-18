## Feature: Camera shake (pre-burst + overload envelope)
**Score (1-5):** 3
**MANIFEST steps:** step-04 (explosion smoke — shake mult 0.85 at click 12), step-05 (overload peak — shake mult 1.0→0.6), step-06 (readable through shake — cited for envelope tail only)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04/05 are still frames, but implied handheld energy comes from smoke, sparks, and layered arcs — shake should feel like structural vibration, not chroma blur.
- Capture click11 (pre-detonation): mild coil/railing jitter visible; ref step-04 shows tense stillness before burst, not geometric wobble.
- Capture sinceDet-0p50: detonation shock reads as bloom/chroma blowout more than positional shake; ref step-04 keeps workshop legible under arcs.
- Capture sinceDet-2p50: overload storm is visually chaotic but coil silhouette is lost; ref step-05 keeps coil + railing readable through shake.
**Code files:** `src/three/core/Camera.ts` (`applyCameraShake`, `computeCameraShakeMultiplier`), `src/three/core/Loop.ts`, `src/three/scenes/coil/teslaCoilTick.ts`, `src/three/scenes/coil/OverloadLightning.ts`, `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** S
**Recommendation:** fix
**Notes:**
- Pipeline is correct: `updateCamera` then `applyCameraShake(camera, stage.shakeAmount(), time, reducedMotion, shakeMult)` in Loop.
- `computeCameraShakeMultiplier` matches MANIFEST bands: post-detonation 1.2 for 0.75s, overload lerp 1.0→0.6, pre-burst `0.35 + explosion*0.65`, hard zero at `sinceDetonation >= 4.3`, portrait ×0.75.
- Pre-detonation shake sourced from `preBurstShake * 0.85` in `teslaCoilTick` (MANIFEST step-04 0.85 target met at code level).
- Shake amplitudes are conservative (`position ±0.12/0.08 * amount`, rotation ±0.012 rad); combined with heavy bloom, perceptual shake is weaker than ref storm intensity.
- Coil geometry also jitters (torus/railing/core offsets) — can read as object wobble rather than camera shock; may fight MANIFEST “readable through shake.”
- `OverloadLightning._shake` spikes to 1 on fire and decays at `dt*0.5`; envelope shape is abrupt, not synced to smoke peak t≈1.5–3.0s.
