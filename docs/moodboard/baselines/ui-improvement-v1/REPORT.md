# ui-improvement-v1 — Pipeline Report

**Branch:** `feat/ui-improvement`  
**Pipeline:** v5 ARMY (planning + implementation)  
**MANIFEST:** step-01, step-02–04 (charge path), DOM post-landing

---

## Subagent roster

| Step | Agent | Artifact | Verdict |
|------|-------|----------|---------|
| 1 | **Planner** | [PLAN.md](PLAN.md) | Spec ready |
| 2 | **Designer A** | [DESIGNER-A.md](DESIGNER-A.md) | Boot curtain + floor macro |
| 3 | **Designer B** | [DESIGNER-B.md](DESIGNER-B.md) | Hold + theme polish |
| 4 | **Implementer** | (this PR) | PR1–4 implemented |
| 5 | **Verifier** | [VERIFY.md](VERIFY.md) | **SHIP** (code) |
| 6 | **Quality** | [QUALITY.md](QUALITY.md) | **SHIP** |
| 7 | **Fidelity A** | [FIDELITY-A.md](FIDELITY-A.md) | Pending owner capture |
| 8 | **Fidelity B** | [FIDELITY-B.md](FIDELITY-B.md) | Pending owner capture |
| 9–10 | **Designer recheck** | — | Awaiting owner UI |

---

## Feedback → change map

| Feedback | Fix |
|----------|-----|
| Live texture load on first open | Boot scrim + `hero:assets-ready` + canvas fade |
| Floor paving / tiling | `slabSize` 8m, lower map UV + warp |
| Hold to charge (trackpad) | Pointer hold tick loop |
| Space/Enter discovered late | Global keyboard + visible hint |
| Post-landing themes top | Tokenized themes + OpenAlpha accent |
| Sketchfab coil | **Deferred** (procedural lock) |
| HDRI background | **Deferred** (IBL-only policy; clarify intent) |

---

## Key files

- `src/three/createHeroExperience.ts` — composite asset gate
- `src/components/HeroCanvas.tsx` — `data-assets-ready`
- `src/components/ImmersiveLanding.tsx` — scrim, hold, keyboard
- `src/three/scenes/environment/workshopMaterials.ts` — floor shader
- `src/components/projects/showroomThemes.ts` — theme tokens
- `src/three/scenes/openalpha/createOpenAlphaAccentScene.ts` — new accent

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (Verifier) | **SHIP** |
| Typecheck | **PASS** |
| Owner UI | **PENDING** |
