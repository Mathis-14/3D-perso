## Feature: Workshop floor shader (PR22)
**Score (1-5):** 2
**MANIFEST steps:** step-01 (primary gate `step-01-floor` per `docs/moodboard/gaps/pr22.json`)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/environment/workshopMaterials.ts` (`createFloorMaterial`), `src/three/palette.ts`, `docs/moodboard/gaps/pr22.json`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR22 gate reports all verification rows PASS (`dark_worn_palette`, `platform_edge_ao`, `multi_scale_grain`, `dust_speckle`, `radial_vignette`, `stone_tile_patches`) — these are code-presence checks, not visual parity vs 4K ref. Gate is **false green** against head-post-hotfix captures.
- Full-tier shader implements intended features: wood/stone mix via `platformMask`, multi-scale grain, hash speckle, radial vignette (`uFloorExtent`), platform-edge AO band. Lite tier falls back to flat `MeshStandardMaterial` — acceptable.
- **Honest albedo assessment:** procedural flat albedo only. No normal/roughness maps, no contact wear, no macro plank directionality. Ref shows PBR micro-detail (dust, scuffs, oxidation, wood grain direction) at 4K; shader reads as uniform dark squares from 7 m camera.
- `tilePatch` + `tileJoint` (lines 119–128) are the primary visual regression — they recreate a neon/checker floor the PR was meant to eliminate. Reduce joint contrast or replace with low-frequency stone slab variation.
- Colors are palette-darkened (`wood * 0.42`, `stone * 0.38`) — correct intent but combined with underexposed workshop lighting the floor collapses to near-black except where tile joints catch specular.
- Do **not** revert PR22 wholesale; keep shader architecture and palette sampling. Re-tune tile frequency, raise base luminance 10–15%, and add a visual regression screenshot against `step-01` before re-closing the gate.
