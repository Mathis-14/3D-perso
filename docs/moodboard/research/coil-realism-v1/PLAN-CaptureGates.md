# PLAN-CaptureGates — P09

**Scope:** Probe + capture gates for coil PRs  
**Modules:** extend `docs/moodboard/baselines/coil-maps-v1/probe-coil.mjs`  
**Gate:** step-01–03

## Problem

Existing probe: torusContrast, torusLum, bandPeaks, copperColumn. Need gates for albedo/railing/pedestal.

## Proposed gates (per implementation PR)

| Metric | Bar | Frame |
|--------|-----|-------|
| torusLum | 80–92 | step-01 |
| torusContrast σ | ≥ 0.045 | step-01 |
| bandPeaks | ≥ 4 | step-02 |
| copperColumn | ≥ 0.22 | step-02 |
| railingOrangeRatio | ≤ 0.08 | step-03 |
| pedestalWoodVariance | ≥ 0.04 | step-01 ROI base |

## Capture matrix

- 1440×900 desktop idle (step-01)
- 1440×900 signal click 3 (step-02)
- 1440×900 click 6 (step-03)
- 375×812 lite idle (regression)

## Does NOT change

- Camera presets (PR15 reverted path)

## Effort / risk

**M** / low  
**Depends on:** each implementation PR

## Artifact path

`docs/moodboard/baselines/{slug}/capture.mjs`, `probe-coil.mjs`, `REPORT.md`
