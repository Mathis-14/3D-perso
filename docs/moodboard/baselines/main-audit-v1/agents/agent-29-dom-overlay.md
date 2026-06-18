## Feature: DOM overlay & detonation handoff (`ImmersiveLanding`)
**Score (1-5):** 4
**MANIFEST steps:** step-04 (detonation imminent readable; pre-burst shake visible), step-05 (no UI handoff yet), step-06 (still detonating phase in React), step-07 (event order flash→handoff)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-1p50-step-05-full.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-full.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-4p25-step-06-full.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-04/05/06: no portfolio chrome — full captures show persistent nav (`MATHIS VILLARET — HEC × ENSAE`, GitHub/LinkedIn); acceptable for Fidelity B DOM-visible audit, not moodboard composition.
- `data-transition-state='detonating'` through peak band — charge overlay correctly removed after detonation (webgl captures hide copy; full captures confirm nav only).
- step-07 handoff: sinceDet-4.25-full shows cream wash + `ProjectShowcase` fan — aligned with agent-05 keep verdict.
**Code files:** `src/components/ImmersiveLanding.tsx`, `src/components/HeroCanvas.tsx`, `src/three/core/Loop.ts` (`hero:*` dispatch/listen), `src/three/core/detonationTiming.ts`
**Fix complexity:** S
**Recommendation:** keep
**Notes:**
- Event contract preserved: `hero:charge` → `hero:detonate-requested` → `hero:detonated` → `hero:flash-covering` / `hero:ui-cover-ready` → `hero:intro-killed-by-flash` → `hero:handoff-ready`.
- Charge overlay (`chargeOverlay`, orb, meter) blocks interaction appropriately pre-detonation; hidden when `detonationActive` — VFX unobstructed during step-04–06 window.
- `brightStage` + `handoffCover` mounted from start so flash reveals real UI — correct per MANIFEST DOM-primary flash policy.
- Detonation timeout fail-open to projects is safety net — not triggered in capture run.
- Minor improvement: optional capture mode to hide nav for moodboard A/B; not a product revert.
