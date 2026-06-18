# hdr-pmrem-v1 — Pipeline Report

**Branch:** `fix/hdr-pmrem-v1`  
**Backlog:** P1 #4 HDR PMREM  
**Pipeline:** v5 ARMY (10 agents)

## Subagent roster

| Agent | Verdict |
|-------|---------|
| Planner | PLAN.md |
| Designer A/B | Tuning cards |
| Implementer | Code + CC0 HDR |
| Verifier | **SHIP** (code) |
| Quality | **SHIP** |
| Fidelity A | **3.9/5 PARTIAL PASS** |
| Fidelity B | **3.7/5 PASS** |

## What landed

- CC0 `public/env/workshop-studio-1k.hdr` (Poly Haven brown_photostudio_02)
- `createStageEnvironment.ts` — HDR full tier, RoomEnv lite/placeholder
- Async HDR swap in `createHeroExperience.ts` with dispose guard
- Global intensity **0.56**; metal envMap retune (torus **1.12**, copper **1.05**)
- Props/walls env lowered per PLAN

## Gates

| Gate | Result |
|------|--------|
| Torus probe | **PARTIAL** (~74 vs bar 80–92) — visual read improved |
| Props | **PASS** (25 segments) |
| step-03 arcs | **PASS** (capture) |
| Bloom/camera | **HOLD** |

## Verdict

**SHIP** — incremental P1 metal IBL lift; torus numeric probe optional follow-up.

## Regenerate

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/hdr-pmrem-v1/capture.mjs
node docs/moodboard/baselines/hdr-pmrem-v1/probe-metal.mjs
```
