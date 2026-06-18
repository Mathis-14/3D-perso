## Feature: Overload electrical palette (`palette.ts` + overload consumers)
**Score (1-5):** 3
**MANIFEST steps:** step-04 (`ACCENT_OVERLOAD #e4f2ff` ice, 2+ orange pools), step-05 (cool white floor breathe `#b8e8ff→#e4f2ff`, strike `#ff9a40`), step-06 (papers `#e8e4dc`, field edge `#c8d8ff`)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-3p50-step-06-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04/05: ice-blue arcs + localized orange strikes + grey-blue smoke — capture peak band (sinceDet 1.5–2.5s) collapses to monolithic white; orange strike palette not separable from bloom wash.
- Ref step-06: off-white papers with blue-white overload dominant — papers tint correct in code (`#e8e4dc`) but peak frame is white, not blue-white dominant with paper contrast.
- No violet overload leak (MANIFEST pass on color axis); hex drift: `BOLT_EDGE #72a8d8` vs acceptance `#7ec4ff`, `ACCENT_OVERLOAD #d8ecf8` vs `#e4f2ff`.
- Smoke tints in `OverloadSmoke` (`#6a88b8` / `#a8cce8`) diverge from sampled ref `#8aaede` — contributes to smoke invisibility at peak.
**Code files:** `src/three/palette.ts`, `src/three/scenes/coil/OverloadLightning.ts`, `src/three/scenes/coil/OverloadSmoke.ts`, `src/three/scenes/coil/ElectrostaticPapers.ts`, `src/three/scenes/coil/StrikeEventBuffer.ts`, `src/three/core/bloomConstants.ts`
**Fix complexity:** S
**Recommendation:** fix
**Notes:**
- Strike-localized orange policy (`STRIKE_LIGHT #ff9a40`) is architecturally correct — separate `colorChannel: 'strike'` in overload palette and `StrikeEventBuffer` materials.
- `heatColor()` copper Planckian path exists for windings; under-expressed at reveal (see agent-06).
- Peak sinceDet 1.5–2.5s: floor breathe cool white not readable — bloom lifts entire floor to warm white pools, failing MANIFEST `#b8e8ff→#e4f2ff` breathe row.
- Align smoke tint to MANIFEST/PR23 samples and lower bloom ceiling before widening palette tokens.
