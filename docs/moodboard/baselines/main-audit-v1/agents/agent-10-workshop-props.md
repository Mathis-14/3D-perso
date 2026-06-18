## Feature: Workshop peripheral props
**Score (1-5):** 2
**MANIFEST steps:** step-01 (foreground clutter: crates, papers, rope — establishes lab scale), step-06 (papers `#e8e4dc` orbit coil; cage/railing fail)
**Screenshots cited:** captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-full.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png, captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png
**vs ref:** deltas vs docs/moodboard/v1/step-01-intro-idle.jpg
**Code files:** `src/three/scenes/environment/WorkshopProps.ts`, `src/three/scenes/environment/createWorkshopEnvironment.ts`, `src/three/scenes/environment/stageConstants.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Full tier places 12 instanced crates (`FULL_CRATE_LAYOUT` at z≈3.6–7.0, |x|≈2.4–6.2), 8 paper sheets on crate tops, and one rope tube curve from anchor crate — efficient instancing, correct dispose pattern.
- **Idle capture shows zero peripheral props.** Coil + railing are the only scene objects besides environment planes. Ref foreground is dense with crates, coiled rope, scattered parchment, benches, and brass instruments — props code exists but does not appear in frame QA.
- Likely causes: props sit beyond camera frustum at idle workshop pose (z=8.5), crushed by fog/contrast, and are untextured dark boxes (`#362a20`) with no edge highlight — same luminance as void.
- Paper color `#e8e4dc` matches MANIFEST step-06 acceptance, but papers are static floor decoration here, not the electrostatic orbit system (that lives in coil VFX). At idle they should still be visible on crates per ref.
- Rope is a single small tube on one crate — ref has multiple heavy rope coils on floor and hanging from ceiling; one curve is insufficient Victorian dressing.
- No workbenches, gauges, glassware, or ceiling pulleys from ref; props are placeholder geometry only.
- Pull nearest crates into z≈4.5–5.5 and |x|≈3–4 so they enter lower-third periphery at `WORKSHOP_PRESET` camera; add prop-specific rim catch.
- Upgrade at least 2–3 hero crates to distinct silhouettes (open lid, tilted stack) before adding more instances; keep instancing for depth rows.
