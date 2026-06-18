## Feature: Charge-phase arc pool (`LightningPool` + `buildChargeBoltProfile`)
**Score (1-5):** 3
**MANIFEST steps:** step-03 (5–7 slots, cageSnap 45%, railing snap), step-04 (8–10 pool slots pre-detonation, dense arcs + smoke onset)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-0p50-step-04-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-03/04: downward trunks torus → railing/column with workshop depth and smoke hugging the coil — capture click06 shows correct downward snap to orange railing but void background and thin white arcs without atmospheric pairing.
- Ref step-04: 8–10 simultaneous arcs with orange floor sparks — capture click11 (pre-detonation) delivers ~6–8 arcs with cageSnap/radial mix but no readable floor strikes and no smoke column at detonation edge.
- sinceDet 0.50: overload storm supersedes charge pool; arcs omnidirectional (expected handoff) but coil silhouette lost vs ref's intact coil through step-04 window.
**Code files:** `src/three/scenes/lightning/LightningPool.ts`, `src/three/scenes/lightning/boltTargeting.ts` (`buildChargeBoltProfile`, `SIGNAL_WEIGHTS` / `REVEAL_WEIGHTS` / `EXPLOSION_WEIGHTS`, `activeSlotsForClicks`), `src/three/scenes/coil/teslaCoilTick.ts`, `src/three/scenes/TeslaCoil.ts`
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- Slot ramp (2–4 signal → 5–7 reveal → 8–10 explosion) and mode weights align with MANIFEST click bands; `colorT = signal×0.6 + charge×0.4` implements reveal tint policy.
- Targeting modes (`downwardColumn`, `cageSnap`, `torusToRing`, `radial`) exist with railing radius `R=1.0` — geometry snap is wired; visual read fails on void env + bloom, not arc logic.
- Charge pool correctly goes to zero active slots at click 12 before overload takes over (`activeSlotsForClicks` returns 0 at 12).
- Arcs read sharp/low-bloom vs ref's soft cyan cores — composer threshold tuning (see agent-04) blocks charge-phase moodboard gate.
- No revert on pool architecture; fix targeting visibility (env + bloom) and step-04 strike/smoke pairing.
