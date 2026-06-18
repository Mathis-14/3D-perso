## Feature: Renderer + resize pipeline
**Score (1-5):** 2
**MANIFEST steps:** step-01 (dormant cool identity, wood/stone floor), step-02–05 (arc/s smoke readability, floor sparks at FLOOR_Y=-0.85)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-mobile-click00-step-01-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-01: PBR copper/brass, weathered wood platform, stone floor, window god-rays, contact shadows — capture shows checkerboard void, flat materials, no contact shadow, orange railing prototype.
- Ref step-02–04: arcs illuminate environment; floor reads wood/stone with localized orange strike pools — capture floor is dark grid with faint emissive patches, not MANIFEST `FLOOR_Y=-0.85` spark pools.
- Ref step-05: thick volumetric smoke, cool floor breathe — capture sinceDet-0p50 has minimal smoke read; white core dominates before atmosphere builds.
- Overall fidelity gap to `public/new_gen/` 4K cinematic ref is the largest cross-cutting miss; renderer config is not the root cause but exposes it.
**Code files:** `src/three/core/Renderer.ts`, `src/three/core/Resize.ts`, `src/three/createHeroExperience.ts` (wiring)
**Fix complexity:** L
**Recommendation:** fix
**Notes:**
- `createRenderer`: `SRGBColorSpace`, `NoToneMapping` (ACES in composer — correct split), `pixelRatio` capped at 1.8, `antialias: false` (relies on SMAA pass).
- `createResizeHandler` is minimal and correct: `setSize` + composer + camera aspect on resize; no DPR re-sync on `devicePixelRatio` change after mount.
- Aliasing visible on orange railing and thin arcs in step-02/03 captures; SMAA helps edges but not subpixel lightning filaments.
- `alpha: false`, `depth: true` — fine for opaque hero; no exposure control at renderer layer.
- Lite tier (`cross_cutting.lite_tier_width_px: 800`) not audited in Renderer.ts itself; mobile capture step-01 shows same void env, not degraded tier differentiation.
- Fixing renderer alone cannot close MANIFEST gap — workshop env, materials, and lighting are upstream; renderer is keep-as-baseline, scene tier is fix.
