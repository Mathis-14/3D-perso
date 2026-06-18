## Feature: Coil side pipe & valve (PR24 base detail)
**Score (1-5):** 3
**MANIFEST steps:** step-01 (ref left-side copper fitting on base — establishes lab machinery scale)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-full.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/coil/createCoilSidePipe.ts`, `src/three/scenes/coil/createCoilPedestal.ts`, `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** S
**Recommendation:** fix
**Notes:**
- Full tier builds horizontal run (0.55 m), elbow, valve sphere, flange at `(-0.72…-0.95, PLATFORM_UPPER_Y+0.12, 0.35)` — positioned on left base per ref. Lite tier correctly skips geometry.
- Capture shows a small dark stub/nozzle on barrel left — **present and locatable** but reads as black plastic, not ref's warm copper pipe cluster with valve wheel and vertical feed.
- Materials are flat `#2a2824` / `#3a3630` steel — ref fitting shares weathered copper/brass palette with coil base. PR23 copper heat does not apply to pipe (acceptable if albedo matched brass).
- Scale is roughly correct (~0.55 m run) but ref assembly is denser (multiple joints, vertical riser, gauge). Current 4-primitive stub is minimum viable silhouette.
- Pipe parented to `pedestal.platformGroup` — moves correctly with platform/destruction. No dispose leak on full tier.
- Fix: retint to copper/brass, add one vertical segment + flange detail, slight emissive-free specular boost. Low-cost PR24 polish — not revert.
