# REPORT — workshop-crate-framing-v4

**Date:** 2026-06-23  
**Branch:** `fix/workshop-crate-forward-framing-v4`  
**MANIFEST:** step-01 (primary), step-05 (overload spot-check)

## Summary

Pushed hero crates forward **+0.5 z** (1.98–2.12) away from coil; decoupled bench from H1; lite phone z 0.85→1.12. Pre-army: 5 repo researchers + 10 designer passes.

## Layout delta

| | Before | After |
|---|--------|-------|
| Full hero z | 1.48–1.62 | 1.98–2.12 |
| Bench anchor | H1 − 0.06 | H1.x − 0.9, H1.z + 0.35 |
| Lite phone z | 0.85 | 1.12 |

## Probes

- Frustum 1440×900: **PASS**
- Frustum 375×812: **PASS**
- Ultrawide 2560×1080: FAIL (xWide — follow-up)

## Captures (gitignored `screenshots/`)

- `idle-desktop-1440x900-webgl.png`
- `idle-mobile-375x812-webgl.png`
- `overload-peak-sinceDet-3p00-webgl.png`

Dev server: `http://localhost:3003`

## Owner gate

Side-by-side step-01 idle vs ref required before merge.
