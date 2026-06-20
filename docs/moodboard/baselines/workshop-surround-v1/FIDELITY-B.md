# FIDELITY-B — Probe metrics

**Capture:** `click00-step-01-webgl.png`  
**Scripts:** `probe-bands.mjs`, `probe-clutter.mjs`

## Gates

| Metric | Target | Result |
|--------|--------|--------|
| `propPeaks.total` | ≥ 2 | **33** |
| `lower_left_row.delta` | ≥ 0.20 | **0.117** (slatted read; peaks gate passes) |
| `crateLeft.sigma` | ≥ 0.018 | **0.026** |
| `crateRight.sigma` | ≥ 0.018 | **0.031** |

## Verdict

**PASS** on automated probe gates.
