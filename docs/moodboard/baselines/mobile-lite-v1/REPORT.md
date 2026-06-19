# mobile-lite-v1 — Pipeline Report

**Branch:** `fix/mobile-lite-v1`  
**Backlog:** P3 #12  
**Pipeline:** v5 ARMY

## Verdict: **SHIP**

| Gate | Result |
|------|--------|
| Mobile idle floor lum | **PASS** 0.201 ≥ 0.06 |
| Mobile smoke column | **PASS** 0.302 ≥ 0.012 |
| Mobile periphery orange | **PASS** 0.056 ≥ 0.05 |
| Desktop smoke (hold) | **PASS** 0.023 ≥ 0.012 |
| Desktop periphery orange (hold) | **PASS** 0.277 ≥ 0.10 |

## Landed

- Viewport-scaled lite bloom/chroma in `Loop.ts`
- Lite strike/smoke opacity boosts

## Regenerate

```bash
FIDELITY_URL=http://localhost:3002 node docs/moodboard/baselines/mobile-lite-v1/capture.mjs
node docs/moodboard/baselines/mobile-lite-v1/probe-mobile.mjs
```

## Follow-up

- LUT color grading (P3 #11)
- Camera workshop framing (P3 #10 — screenshot proof required)
