## Feature: Workshop floor plane
**Score (1-5):** 2
**MANIFEST steps:** step-01 (wood/stone floor dominates; platform at FLOOR_Y=-0.85), step-04 (orange floor sparks localized at FLOOR_Y), step-05 (floor breathe cool white)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-full.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-05-overload-peak.jpg
**Code files:** `src/three/scenes/environment/WorkshopFloor.ts`, `src/three/scenes/environment/stageConstants.ts`, `src/three/scenes/environment/createWorkshopEnvironment.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- `createWorkshopFloor` is structurally correct: 40×36 m plane at `FLOOR_SURFACE_Y` (-0.84), `renderOrder = 1`, proper dispose — architecture matches AGENTS render stack.
- Idle capture fails step-01 color acceptance: floor reads as a high-contrast dark checker/tile grid, not the ref's solid worn stone/wood with a raised circular dais. The dominant ground read is wrong for a workshop intro.
- Root cause is downstream in `createFloorMaterial` (PR22): sin/cos tile patches at `tileSize 1.75` + `tileJoint` grooves produce a game-dev grid at camera distance. Wood/stone palette tokens exist but the pattern overwhelms material identity.
- Ref 4K floor has macro clutter (papers, rope, crate contact shadows) on a **continuous** dark surface; implementation is a bare procedural plane with no raised platform lip matching the coil pedestal silhouette.
- Overload capture (step-05) loses workshop floor entirely under bloom/storm — ref still shows wooden platform rim and localized orange strike pools on stone. Floor plane is present in code but not readable in peak QA.
- `PLATFORM_CLEAR_RADIUS` (1.35) is wired for grid suppression but does not create the ref's visible two-tier stone dais — pedestal geometry carries platform read alone.
- Fix path: soften/remove tile grid in floor shader, add platform-edge geometry or stronger AO ring, pull floor albedo brighter under window practicals so wood/stone beats void black at idle.
