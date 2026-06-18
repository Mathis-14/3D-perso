# hdr-pmrem-v1 — Implementer checklist

**Branch:** `fix/hdr-pmrem-v1`  
**PLAN compliance:** P1 #4 HDR PMREM

## Files changed

| File | Change |
|------|--------|
| `public/env/workshop-studio-1k.hdr` | CC0 Poly Haven brown_photostudio_02 1k |
| `public/env/README.md` | Asset citation |
| `createStageEnvironment.ts` | **NEW** — HDR + RoomEnv factory |
| `Stage.ts` | IBL extracted; `setStageEnvironment` |
| `createHeroExperience.ts` | Async HDR swap + dispose guard |
| `workshopMaterials.ts` | wall/beam env **0.36** |
| `WorkshopProps.ts` | crate **0.42**, paper **0.34**, proxy **0.46** |
| `src/three/AGENTS.md` | IBL tier table |

## Intensity landing

- Full HDR: **0.56** (PLAN 0.52 + probe retune); metal envMap torus **1.12**, copper **1.05**
- Lite RoomEnv: **0.60**
- Placeholder: **0.65**

## typecheck

PASS
