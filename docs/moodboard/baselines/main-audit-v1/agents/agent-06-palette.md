## Feature: Cinematic palette (`palette.ts`)
**Score (1-5):** 3
**MANIFEST steps:** step-01 (dormant cool blue; wood/stone floor dominates), step-02 (`BOLT_EDGE`), step-04/05 (`ACCENT_OVERLOAD` ice-white, strike orange localized)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/palette.ts`, consumers in `Stage.ts`, `workshopMaterials.ts`, VFX bolt batches
**Fix complexity:** S
**Recommendation:** fix
**Notes:**
- Token set is directionally correct: ice-blue electrical identity (`ACCENT_ARC` `#5a88b8`, `BOLT_EDGE` `#72a8d8`) and strike-localized orange (`STRIKE_LIGHT` `#ff9a40`) match PR23/MANIFEST intent; no violet overload leak in captures.
- MANIFEST hex drift is small but measurable: `BOLT_EDGE` is `#72a8d8` vs acceptance `#7ec4ff`; `ACCENT_OVERLOAD` is `#d8ecf8` vs `#e4f2ff`. Arcs in step-03/05 read slightly desaturated vs ref.
- Workshop tokens exist (`WORKSHOP_WOOD` `#2c241c`, `WORKSHOP_STONE` `#3a3228`, `WINDOW_LIGHT` `#9eb8d4`, `FOG_WORKSHOP` `#141820`) but idle capture does not express them — scene reads flat black/grey with gold coil, not the ref's warm copper/brass against cool window practicals.
- `PRACTICAL_WARM` (`#d4c4a8`) is defined but underused in environment modules audited in batch 2; ref shows warm wood bounce under cool skylight — palette has the token, lighting/materials don't pull it through.
- Floor acceptance ("wood/stone dominates over neon grid at idle") fails visually despite palette values: capture floor reads as high-contrast checker/tile grid, not the dark worn stone/wood in ref.
- Strike/orange policy is sound (localized only); overload peak stays blue-white in step-05 capture — no revert needed on electrical identity.
