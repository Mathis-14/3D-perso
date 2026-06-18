## Feature: Electrostatic papers (`ElectrostaticPapers` — PR12/PR20 merged)
**Score (1-5):** 2
**MANIFEST steps:** step-06 (64 instanced papers, orbit `COIL_CORE_Y≈0.475`, spawn `overload>0.6`, fade by 4.20s)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-3p50-step-06-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-06: paper-forward chaos — dozens of palm-sized off-white sheets orbiting torus→barrel band, readable through smoke — capture is storm-forward; papers are sub-scale glints.
- **sinceDet 1.5–2.5s band:** papers visible as small rects at 1.5s but lost in bloom whiteout by 2.5s; not legible as electrostatic sheets at chaos peak (PR12 B FAIL on composition gate).
- sinceDet 0.50 (step-04 window): papers spawn early (overload>0.6) — visible orbit ring; timing slightly ahead of ref step-06 framing but acceptable for overlap phase.
- A/B proof from PR12: `?novfx=papers` adds +20.8pp paper pixels — subsystem contributes; scale/contrast insufficient.
**Code files:** `src/three/scenes/coil/ElectrostaticPapers.ts`, `src/three/scenes/coil/teslaCoilConstants.ts` (`COIL_CORE_Y`), `src/three/core/detonationTiming.ts` (`PAPERS_FADE_END` 4.2), `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR12/PR20 merged — keep 64-instance architecture, full-tier gating, fade by 4.20s.
- Orbit math (`yOffset ±0.35`, burst envelope 0.8–2.5s) matches MANIFEST placement intent; plane scale `0.42×0.54` too small vs void-scale coil.
- `PAPERS_SPAWN_OVERLOAD = 0.42` vs MANIFEST `>0.6` — code uses 0.42 constant name but threshold comment says 0.6 in MANIFEST; verify tick uses `overload > 0.42` (earlier spawn than spec).
- **sinceDet 1.5–2.5s papers quality: FAIL at peak** — enlarge foreground sheets, boost emissive/contrast, reduce bloom occlusion; ref requires papers as compositional subject.
- Foreground count 20/64 is good hook — push scale on `FOREGROUND_COUNT` instances first.
