# REPORT — workshop-background-v5

**Date:** 2026-06-23  
**Branch:** `fix/workshop-background-v5`  
**MANIFEST:** step-01 (primary), step-02 (window cap), step-04 (spot-check)

## Summary

Added missing step-01 background elements: side-wall windows, ceiling hoist garnish, midground stool/pipes/shelf/wall-rope via `WorkshopBackgroundProps`, and window emissive cap during signal glow.

## Env delta

| | Before | After |
|---|--------|-------|
| Windows | Back wall only @ x ±4.2 | Side-wall @ ±SIDE_WALL_X; back narrow |
| Ceiling | 4 beams | + pulley/rope/plumb bob (full tier) |
| Midground | Bench + floor rope | + stool, shelf, 4 pipes, wall rope |
| Window boost | Uncapped | `effectiveWindowBoost` cap 0.30 @ signal > 0.5 |

## Probes

- Frustum 1440×900: **PASS**
- Frustum 375×812: **PASS**
- Clutter σ: **PASS**
- Platform Δ: **PASS** (0.233)

## Captures (gitignored `screenshots/`)

- `idle-desktop-1440x900-webgl.png`
- `idle-mobile-375x812-webgl.png`
- `signal-mid-charge-webgl.png`

Dev server: `http://localhost:3003`

## Owner gate

Side-by-side step-01 idle vs `generated-image-1.jpg` required before merge.
