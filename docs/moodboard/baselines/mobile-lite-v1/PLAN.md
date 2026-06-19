# mobile-lite-v1 — Plan

**Backlog:** P3 #12 mobile lite tier  
**Branch:** `fix/mobile-lite-v1`

## Goal

Improve mobile/lite viewport VFX + idle env read without changing desktop Profile C bloom base.

## Scope

- `liteTierConstants.ts` — bloom ramp ×0.78, chroma ×0.62 on viewport `<800px`
- `StrikeEventBuffer` lite opacity ×1.12
- `OverloadSmoke` lite shell 0.58, planes ×1.08

**Out of scope:** Camera.ts, desktop bloom constants.

## Gates

| Probe | Bar |
|-------|-----|
| Mobile idle floor lum | **≥ 0.06** |
| Mobile smoke @ 2.5s | **≥ 0.012** |
| Mobile periphery orange | **≥ 0.05** |
| Desktop smoke/orange | **HOLD** ≥ 0.012 / ≥ 0.10 |

## Result

```
mobile: idle 0.201, smoke 0.302, orange 0.056
desktopHold: smoke 0.023, orange 0.277
```

**Verdict: SHIP**
