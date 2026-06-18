# vfx-bloom-v1 — Pipeline Report

**Branch:** `fix/vfx-bloom-v1`  
**Backlog:** P2 VFX visibility  
**Pipeline:** v5 ARMY

## Verdict: **SHIP (incremental)**

| Gate | Result |
|------|--------|
| Periphery orange @ step-05 | **PASS** 0.133 ≥ 0.10 |
| Papers @ sinceDet 3.5s | **PASS** 0.145 ≥ 0.10 |
| Smoke column read | **PARTIAL** 0 (arc whiteout ROI) |
| Bloom constants | **HOLD** — untouched |
| Column white (wide ROI) | **PARTIAL** — arc-dominated; same class as post-HDR captures |

## Landed

- `StrikeEventBuffer`: higher opacity/color, `renderOrder` 22
- `OverloadSmoke`: peak opacity lift, `renderOrder` 3, `revealFade` floor 0.42
- `ElectrostaticPapers`: larger planes, foreground 1.35× scale, emissive lift

## Regenerate

```bash
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/vfx-bloom-v1/capture.mjs
node docs/moodboard/baselines/vfx-bloom-v1/probe-vfx.mjs
```

## Follow-up

- Dedicated smoke shell pass (normal-blended column volume) if grey read still fails
