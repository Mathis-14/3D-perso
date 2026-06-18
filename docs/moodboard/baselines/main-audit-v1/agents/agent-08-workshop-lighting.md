## Feature: Workshop window & practical lighting
**Score (1-5):** 2
**MANIFEST steps:** step-01 (window glow readable at idle), step-04 (localized floor sparks, not ambient wash), step-05 (cool white floor breathe `#b8e8ff→#e4f2ff`)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/environment/WorkshopLighting.ts`, `src/three/scenes/environment/WorkshopShell.ts` (window emissive tick), `src/three/scenes/Stage.ts` (rim/fill/ambient/breathe)
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- `WorkshopLighting` provides per-window `DirectionalLight` (0.52 full / 0.32 lite) and `PointLight` (0.35, range 14) with scroll-driven flicker — reasonable structure, insufficient intensity for MANIFEST idle read.
- Shell window emissive base is 0.42 (full) with scroll boost to ~0.97; paired light shafts are nearly invisible (`MeshBasicMaterial` opacity 0.04). Ref shows strong cool window practicals and overhead skylight spill — capture shows flat grey panes with no glow spill on walls/floor.
- Stage-level lights (`AmbientLight` 0.065, rim 0.62, fill 0.34) center drama on the coil; periphery stays crushed black. Ref has readable wall/floor falloff and warm wood bounce under cool key light.
- No god-ray / volumetric window shafts in implementation; ref's defining idle cue is crepuscular rays through dusty air onto the machine. Current setup cannot reproduce that with emissive panes + FogExp2 alone.
- Signal/reveal captures (step-03 webgl): arcs light the coil but environment remains a void — window lights do not participate in composition framing.
- Overload capture (step-05): floor breathe glow appears localized under the storm (good) but workshop shell still absent — lighting budget is 100% VFX-driven at peak, acceptable for step-05 but idle failure propagates.
- `PRACTICAL_WARM` fill exists in `Stage.ts` but is too weak and too coil-centric to sell Victorian warmth; boost window directionals, add low ceiling bounce, and tie emissive intensity to fog color lerp in `Stage.ts` tick.
