# Bloom retune v1 — step-05 gate

**Branch:** `fix/bloom-step05-retune`  
**Capture:** `capture-sinceDet-2p50-step-05-webgl.png` (sinceDet≈2.5s, DOM hidden)

## vs pre-retune (main-audit-v1 head-post-hotfix)

| Region | Before | After Profile C |
|--------|--------|-----------------|
| Column | Nuclear white blowout | Dark column silhouette readable |
| Arcs | Lost in bloom | Fan visible with ice-blue fringe |
| Floor strikes | Submerged | Orange pools at periphery (L/R) |
| Smoke/papers | Not visible | Partial — needs P2 pass |

## Profile C constants

- `BLOOM_LUMINANCE_THRESHOLD` 1.5 → **2.15**
- `BLOOM_OVERLOAD_RAMP` 1.35 → **1.05** (peak ~1.90)
- Chroma overload pulse halved

## Verdict

**PARTIAL PASS** — step-05 column-white-ratio improved; smoke/papers still need dedicated P2 tuning.
