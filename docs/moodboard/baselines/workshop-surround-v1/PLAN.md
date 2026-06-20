# Workshop Surround v1 — Baseline Plan

**Branch:** `fix/workshop-surround-v1`  
**Scope:** Option B — step-01 idle + step-03 reveal env (no `coil/*` edits)  
**Research:** `docs/moodboard/research/workshop-surround-v1/MASTER-PLAN.md`

## Commit checklist

| # | Slug | Status |
|---|------|--------|
| 1 | `props-realism` — slatted crates, brass horn, bench, ropes | done |
| 2 | `materials-maps` — `public/textures/workshop/*`, loader | done |
| 3 | `shell-read` — frosted glass, shaft 0.17 | done |
| 4 | `lighting-haze` — idle fog ×0.85, prop rim | done |
| 5 | `phase-tint` — floor uSignal/uReveal, platform spill | done |
| 6 | `baseline docs` | this folder |

## Gates

| Gate | Target |
|------|--------|
| `propPeaks.total` | ≥ 2 |
| Clutter σ (crate ROIs) | ≥ 0.018 vs flat proxy baseline |
| step-01 composite | ≥ 4.0/5 (owner recheck) |
| Coil diff | **0 files** |

## Capture

```bash
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-surround-v1/capture-step01.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-surround-v1/capture-step03.mjs
node docs/moodboard/baselines/workshop-surround-v1/probe-bands.mjs
node docs/moodboard/baselines/workshop-surround-v1/probe-clutter.mjs
```
