# lightning-charge-legibility-v1 — Planner

**Branch:** `cursor/lightning-charge-legibility-v1-a3fc`  
**Follow-up:** ui-improvement-v1 (#71 merged)  
**MANIFEST:** step-02 (signal arcs), step-03 (reveal), step-05 unchanged (no `bloomConstants` edits)

## Problem

Charge-phase `LightningPool` arcs were enabled in code but nearly invisible — suppressed by `scroll.progress` ramp on `boltIntensity` and low additive read under bloom Profile C threshold.

## Changes

1. `teslaCoilTick.ts` — charge bolt intensity tied to `mCharge` + `signal`, not only `scroll.progress`
2. `LightningPool.ts` — wider ribbons, higher `coreBoost`, `setGlobalIntensity` / `setWidthScale` lift
3. `boltTargeting.ts` — profile intensity gain
4. `layout.tsx` — preload HDR + key albedo textures
5. `record-walkthrough.mjs` — stepped charge dwell at clicks 3/6/9/11

## Out of scope

- `bloomConstants.ts` (step-05 column-white-ratio hold)
- HDRI skybox / Sketchfab coil
