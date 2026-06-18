# smoke-shell-v1 — Plan

**Follow-up:** vfx-bloom-v1 smoke PARTIAL  
**Branch:** `fix/smoke-shell-v1`

## Goal

Readable grey smoke volume at step-05 peak without touching bloom.

## Scope

- Open cylinder shell (`BackSide`, normal blend) in `OverloadSmoke.ts`
- Plane layers → NormalBlending
- Probe uses **wide column ROI** (arc core is white-saturated at center)

## Gates

| Probe | Bar |
|-------|-----|
| `smokeColumnRead` (wide ROI) | **≥ 0.012** |
| `peripheryOrangeRatio` | **≥ 0.10** HOLD |

## Result

```
smokeColumnRead: 0.025, peripheryOrange: 0.160
```

**Verdict: SHIP**
