## Feature: Workshop safety railing
**Score (1-5):** 3
**MANIFEST steps:** step-03 (12 posts + rail visible; arcs snap torus → railing at R=1.0), step-04 (railing strike proxy), step-06 (cage/railing failing 0.95–2.25s)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click09-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-03-reveal-railing.jpg, docs/moodboard/v1/step-04-explosion-smoke.jpg
**Code files:** `src/three/scenes/coil/createWorkshopRailing.ts`, `src/three/scenes/coil/teslaCoilConstants.ts`, `src/three/scenes/lightning/boltTargeting.ts`, `src/three/scenes/coil/teslaCoilVisualState.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Geometry matches MANIFEST: `POST_COUNT=12`, `RAILING_RADIUS=1.0` (upgraded from cage fallback 0.58), torus rail at `RAIL_Y=-0.34`, finial spheres on posts. Instanced posts + single torus rail — efficient, correct dispose when sharing `copperMat`.
- Reveal capture (step-03): railing is ** clearly visible** encircling barrel base; arcs reach toward rail/post zone — step-03 composition acceptance largely met for geometry.
- **Material miss:** railing renders bright orange in all captures. Ref shows thin dark brass/iron rail with subtle specular, not safety-orange emissive-looking metal. `createWorkshopRailing` forces `#b87333` on cloned copper mat — wrong for cinematic ref.
- Posts (`POST_R=0.01`) and rail tube (`RAIL_TUBE_R=0.011`) are very thin — ref posts are slender but catch window edge light; ours read as laser lines unless color fixed.
- `createRailingAnchors` wires pool/cageSnap at R=1.0 — bolt targeting audit (agent batch 4) confirms snap behavior; railing module itself is not the arc bug.
- Destruction: `teslaCoilVisualState` fades railing with coil on rupture — step-06 timing aligns with MANIFEST 0.95–2.25s fail window (verify in coil visual agent).
- Fix: dark brass/iron material (metalness 0.9, roughness 0.45, no orange albedo), optional post cap finial scale-up, keep R=1.0 radius and post count. Do not revert to cage fallback.
