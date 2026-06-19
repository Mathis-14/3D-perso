# smoke-shell-v1 — Pipeline Report

**Branch:** `fix/smoke-shell-v1`  
**Pipeline:** v5 ARMY

## Verdict: **SHIP**

| Gate | Result |
|------|--------|
| Smoke column read (wide ROI) | **PASS** 0.025 ≥ 0.012 |
| Periphery orange | **PASS** 0.160 ≥ 0.10 |
| Bloom constants | **HOLD** |

## Landed

- Normal-blended open cylinder smoke shell around column
- All plane layers normal-blended (no additive front)

## Regenerate

```bash
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/smoke-shell-v1/capture.mjs
node docs/moodboard/baselines/smoke-shell-v1/probe-smoke.mjs
```
