# PR #55 — Phase 5 Verify (post-framing)

**Date:** 2026-06-22  
**Branch:** `fix/workshop-crate-framing`  
**FIDELITY_URL:** http://localhost:3025  
**Captures:** `click00-step-01-full.png`, `click00-step-01-webgl.png` (refreshed)  
**Ref:** `public/new_gen/generated-image-1.jpg` (step-01 idle)

---

## Probe results

| Metric | Target | Result | Gate |
|--------|--------|--------|------|
| `propPeaks.total` | ≥ 2 | **12** | PASS |
| `crateLeft.sigma` | ≥ 0.035 | **0.1333** | PASS |
| `crateRight.sigma` | ≥ 0.035 | **0.0716** | PASS |
| `platform.delta` | ≥ 0.12 | **0.2326** | PASS |
| `floorCenter.sigma` | — | **0.0770** | — |

Artifacts: `probe-bands.json`, `probe-clutter.json`, `probe-platform.json`

---

## vs 2026-06-20 baseline (REPORT.md)

| Metric | 2026-06-20 | 2026-06-22 |
|--------|------------|------------|
| `propPeaks.total` | 0 (FAIL) | 12 (PASS) |
| `crateLeft.sigma` | 0.0082 (FAIL) | 0.1333 (PASS) |
| `crateRight.sigma` | 0.0104 (FAIL) | 0.0716 (PASS) |
| `platform.delta` | 0.2105 (PASS) | 0.2326 (PASS) |

Framing + clutter fixes moved automated crate/prop gates from FAIL → PASS.

---

## Code

- `npm run typecheck`: **PASS**
- Uncommitted local: papers hide at explosion end (not in this capture set)

---

## Merge gate

| Gate | Result |
|------|--------|
| Automated probes | **PASS** |
| Owner UI vs ref | **Required** — side-by-side at 1440×900, 375×812, 2560×1080 |

**Do not merge without explicit owner approval.**
