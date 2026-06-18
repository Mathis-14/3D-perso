## Feature: Void grid overlay (`createGridFloor`)
**Score (1-5):** 3
**MANIFEST steps:** step-01 (grid/ring pulse minimal at idle), step-05 (overload storm; floor breathe cool white — grid secondary to workshop read)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-05-overload-peak.jpg
**Code files:** `src/three/scenes/Stage.ts` (`createGridFloor`, `createGroundRing`), `src/three/scenes/environment/stageConstants.ts`
**Fix complexity:** S
**Recommendation:** keep
**Notes:**
- Idle policy is correct: `computeGroundVisualState` returns `gridMix: 0` pre-overload; fragment shader `discard`s when `uGridMix < GRID_IDLE_DISCARD_EPS` (0.008). The idle checkerboard in step-01 captures is **not** the void grid — it is the PR22 floor tile pattern (see agent-12).
- Overload envelope (step-04/05) correctly ramps grid via `GRID_MIX_OVERLOAD_START` (0.12) capped at `GRID_MIX_OVERLOAD_CAP` (0.38). Platform suppress radius (`GRID_PLATFORM_SUPPRESS_RADIUS`) keeps coil dais clear.
- Step-04/05 captures show cyan/white grid lines and ground-ring pulse under storm — behavior matches overload intent. Ref step-05 keeps a continuous workshop floor under smoke; our grid adds a holodeck read the ref does not have, but at acceptable subtle alpha (max 0.2).
- Fine + coarse grid lines, distance fade (4→22 m), and pulse ring are well implemented. `renderOrder = -1` sits below opaque floor per AGENTS stack.
- Risk: if PR22 floor fix removes tile checker, void grid may become the only floor pattern at overload and read too game-like. Tune cap down (0.25) if workshop floor fix lands.
- Companion `createGroundRing` additive band at y=-0.83 is appropriately subtle pre-overload; visible only when `ringSignal > 0`.
