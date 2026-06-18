## Feature: Coil insulation column core
**Score (1-5):** 2
**MANIFEST steps:** step-01 (coil geometry readable), step-02 (arcs target mid copper column — downward trunks), step-03 (column silhouette behind reveal arcs)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg, docs/moodboard/v1/step-02-signal-arcs.jpg
**Code files:** `src/three/scenes/coil/createCoilColumnCore.ts`, `src/three/scenes/coil/teslaCoilConstants.ts`, `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- `createCoilColumnCore` builds thin insulation cylinder (`COIL_INNER_RADIUS=0.30`, height 1.85) at `COIL_CORE_Y` plus four partial-cylinder strips — correct PR24 layering intent (copper bands outside insulation).
- **Captures show a solid matte-black pillar** with no copper band read. Ref column is dominated by stacked polished copper rings with dark gaps — the hero silhouette is copper, not black.
- Insulation material `#141008` with metalness 0 / roughness 0.68 absorbs all light; bands in `createSecondaryBandRings` sit outside but are visually lost (see agent-18). Column fails step-02 geometry acceptance ("Secondary reads as bands or warm helix").
- Four strip meshes (π/8 arc cylinders) read as mysterious black curved pipes in captures — unintended silhouette noise, not ref helix/band language.
- Bolt anchors use `COIL_CORE_RADIUS=0.42` (outer bolt radius) while visual inner radius is 0.30 — targeting may hit invisible shell; arcs visually terminate on black column mid-body which is acceptable but ref shows copper landing zones.
- Fix: narrow insulation visual radius or lighten gap rings, ensure copper bands protrude beyond black core by ≥0.04 m with specular catch, reconsider strip geometry (ref has no outward arch pipes). PR24 column/base split is keep; execution needs contrast pass.
