## Feature: Explosion VFX bundle (`ExplosionVfx`)
**Score (1-5):** 3
**MANIFEST steps:** step-04 (detonation burst, dense arcs + smoke onset), step-05/06 (debris/sparks through overload decay)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04: cohesive detonation — smoke column + arc storm + orange strikes as one beat — capture sinceDet 0.50 shows debris shards + secondary arcs but lacks smoke/strike pairing; reads as VFX stack not unified explosion.
- Ref step-05/06: debris/papers/smoke co-exist with readable coil — capture sinceDet 1.5–2.5s: dark triangular debris visible in arc web but not integrated with smoke or strikes; expanding sphere overlay bloom-dominated.
- `?novfx=` QA hooks (`shards`, `debris`, `sparks`, `sec`, `sphere`) correctly wired in `TeslaCoil`.
**Code files:** `src/three/scenes/coil/ExplosionVfx.ts`, `src/three/scenes/TeslaCoil.ts`, `src/three/scenes/coil/teslaCoilTick.ts`
**Fix complexity:** L
**Recommendation:** fix
**Notes:**
- Subsystems: secondary ribbon lightning (68 slots), coil disintegration (250 shards), debris (168), sparks (280), expanding sphere with `renderOverlay` — ambitious scope, partially visible in captures.
- Debris reads as dark low-contrast triangles against white arcs — not ref's bright spark showers or copper shard glints.
- `VFX_FLASH_FADE_START 4.42` aligns with handoff; visibility gated by `revealFade` from bright pulse — correct coupling to DOM flash.
- sinceDet 1.5–2.5s: explosion debris present but secondary to bloom; does not sell "detonation" as distinct from overload storm.
- Tune debris emissive, coordinate timing with smoke ramp and strike pools before adding new subsystems.
