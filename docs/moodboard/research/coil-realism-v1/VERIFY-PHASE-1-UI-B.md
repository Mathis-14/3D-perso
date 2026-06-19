# VERIFY-PHASE-1-UI-B — Live Baseline Spot-Check

**Phase:** 1  
**Verdict:** PARTIAL (capture deferred to existing baseline)

## Method

Compared audit findings + existing baseline captures vs research gap claims:

- `docs/moodboard/baselines/coil-maps-v1/click00-step-01-webgl.png`
- `docs/moodboard/baselines/copper-bands-v1/` probe JSON (bandPeaks 5, torus lum ~70)

## Confirmed gaps (match research)

| Gap | Evidence |
|-----|----------|
| Flat torus albedo | step-01 webgl — uniform brass tone |
| Torus lum PARTIAL | probe ~70/255 (bar 80–92) |
| Orange railing | agent-17/20 audit; copper mat clone |
| Bands readable post copper-bands-v1 | bandPeaks PASS |
| Pedestal untextured | flat base in step-01 capture |

## Note

Live `npm run dev` capture for `captures/phase-1-baseline.png` skipped — existing coil-maps-v1 capture sufficient to anchor phase-1 research. Phase-4 will require fresh capture per plan.

## Verdict

**PARTIAL** — acceptable for docs-only phase 1; no visual regression expected.
