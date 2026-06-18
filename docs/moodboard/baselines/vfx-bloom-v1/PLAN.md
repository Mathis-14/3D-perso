# vfx-bloom-v1 — Plan

**Backlog:** P2 #7–9 — strike/smoke/papers vs bloom  
**Branch:** `fix/vfx-bloom-v1`  
**Constraint:** **Do not touch** `bloomConstants.ts`

## Gates

| Probe | Bar |
|-------|-----|
| `peripheryOrangeRatio` | **≥ 0.10** |
| `paperRatio` @ sinceDet 3.5s | **≥ 0.10** |
| `smokeColumnRead` | **≥ 0.012** (incremental) |
| `columnWhiteRatio` | **HOLD** — bloom unchanged |

## Result

```
peripheryOrange: 0.133, papers: 0.145, smoke: 0 (PARTIAL)
```

**Verdict: SHIP (incremental)**
