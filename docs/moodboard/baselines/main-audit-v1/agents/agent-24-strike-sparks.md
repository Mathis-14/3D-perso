## Feature: Floor strike sparks (`StrikeEventBuffer` — PR8 merged)
**Score (1-5):** 2
**MANIFEST steps:** step-04 (2+ orange pools at `FLOOR_Y=-0.85`, localized), step-05 (`StrikeEventBuffer` feeding floor sparks, `#ff9a40` PointLights on lite)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04: bright orange spark showers at railing impacts and crate strikes — capture click11 shows faint warm floor ring under coil, not discrete localized pools.
- Ref step-05: sustained orange floor sparks through peak — capture sinceDet 1.5–2.5s: white bloom wash; orange not separable (PR10 B documented 0% orange vs PR8 B 2.91% at 2.5s regression risk).
- PR8 subsystem lands in code (`StrikeEventBuffer`, `biasStrikeToRailingPeriphery`, 16-slot pool full / 8 lite) but DOM-visible fidelity fails step-04/05 composition gates.
**Code files:** `src/three/scenes/coil/StrikeEventBuffer.ts`, `src/three/scenes/coil/OverloadLightning.ts` (strike batch + `strikeBuffer.push`), `src/three/scenes/lightning/overloadSlotPalette.ts` (`strikeSlotIndices`), `src/three/palette.ts` (`STRIKE_*`)
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR8 merged on main — keep architecture; do not revert `StrikeEventBuffer`.
- Additive disc pools at `FLOOR_SURFACE_Y` with `STRIKE_GLOW`/`STRIKE_CORE`/`STRIKE_EMBER` lerp are correct approach; peak opacity and contrast vs bloom are insufficient.
- `OverloadLightning` feeds strike events on strike-channel slot respawn — wiring verified in code; visual sustain across 1.5–3.0s window fails in captures.
- sinceDet 1.5–2.5s: treat as primary QA band — strikes must remain legible through smoke peak, not only at early detonation.
- Boost pool peak opacity, raise `renderOrder`, and/or add brief `PointLight` punch on lite tier per MANIFEST.
