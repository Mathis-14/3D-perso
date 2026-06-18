## Feature: Ground visual policy (`computeGroundVisualState`)
**Score (1-5):** 4
**MANIFEST steps:** step-01 (no neon grid at idle), step-04 (localized orange floor sparks separate from grid), step-05 (floor breathe `#b8e8ff→#e4f2ff` via breathe PointLight)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-04-explosion-smoke.jpg, docs/moodboard/v1/step-05-overload-peak.jpg
**Code files:** `src/three/scenes/environment/groundVisualPolicy.ts`, `src/three/scenes/Stage.ts`, `src/three/scenes/environment/stageConstants.ts`
**Fix complexity:** S
**Recommendation:** keep
**Notes:**
- Policy correctly gates grid/ring/breathe to post-detonation overload only (`overload > GRID_MIX_OVERLOAD_START`, `bright < 0.52`). Pre-detonation signal/explosion/manualCharge do not leak into grid mix — matches AGENTS.md rule.
- `smoothstep01` envelope prevents grid pop-in; cap at 0.38 avoids PR2-era neon wash. Reduced-motion path scales breathe down (2.4 vs 5.5) — good accessibility tradeoff.
- Stage wiring is clean: `ground.gridSignal` → grid uniforms, `ground.ringSignal` → ground ring, `ground.breatheIntensity` → floor PointLight with overload color lerp (`ACCENT_SURGE` → `ACCENT_OVERLOAD`).
- Step-04 capture shows floor breathe pools under detonation — policy working. Ref wants **orange** strike pools localized at FLOOR_Y; orange comes from `StrikeEventBuffer` (separate agent), not ground policy — no conflict.
- Remaining gap is visual, not policy: breathe at step-05 reads warm-white bloom patches on dark grid, while ref shows cool floor wash on stone/wood. Policy amplitude (5.5) may be high once workshop floor is brighter — retune after PR22 fix, not revert policy.
- `bright` handoff fade (`× (1 - bright × 0.65)`) correctly kills ground VFX before step-07 flash.
