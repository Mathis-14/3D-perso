## Feature: Coil materials & PR23 emissive policy
**Score (1-5):** 3
**MANIFEST steps:** step-01 (brass/copper torus, dormant cool blue), step-02 (`copperT≈0.15` Planckian on winding only), step-04/05 (no violet overload; ice-white accent)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-02-signal-arcs.jpg
**Code files:** `src/three/scenes/coil/teslaCoilMaterials.ts`, `src/three/palette.ts`, `src/three/scenes/coil/teslaCoilTick.ts`, `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR23 policy is correctly encoded: platform/torus/railing/finial start at **zero baseline emissive**; only `applyCopperHeat` drives Planckian copper glow via `heatColor()`. Strike orange stays out of coil materials. No revert needed on policy architecture.
- Material tokens: copper `#c07840`, torus `#917a58`, steel `#484038`, core `#2a1e16` — directionally warm vs ref, but **flat albedo MeshPhysicalMaterial** throughout. Ref 4K shows oxidation, oil sheen, wood grain, and light-driven specular — not uniform hex fills.
- Idle capture: torus reads polished gold, column dead black, railing **bright orange** (`railingMat` cloned from copper then forced `#b87333`). Ref railing/base metals are dark iron/brass with subtle reflection — orange railing is a QA miss.
- Signal capture (step-02): arcs are white/cyan (good); copper heat on winding not visibly Planckian at `COPPER_HEAT_SIGNAL_TARGET=0.15` — bands too dark to show heat. Ref copper bands glow warm orange under arcs.
- Overload (step-05): ice-blue electrical identity holds — no violet leak. Bloom blows torus to white (expected) but pre-overload metal read is still too game-clean vs cinematic ref.
- `hotRim` MeshBasicMaterial (`HOT_RIM #dce8f8`, opacity 0.22) is appropriate arc anchor — keep.
- Fix: retune copper/base/torus albedos with roughness variation, fix railing to dark brass/iron (not safety orange), verify `applyCopperHeat` visible on band stack at signal phase. Textures optional later; roughness + color breakup first.
