# copper-bands-v1 — Pipeline Report

**Branch:** `fix/copper-bands-v1`  
**Backlog:** P1 #6  
**Pipeline:** v5 ARMY

## Verdict: **SHIP**

| Gate | Result |
|------|--------|
| `bandPeaks` (multi-x scan) | **PASS** 5 ≥ 4 |
| `copperColumn` | **PASS** 0.268 ≥ 0.22 |
| Torus lum | **PARTIAL** ~70/255 (hdr bar unchanged) |
| hdr-pmrem / props | **HOLD** |

## Landed

- Extruded `TorusGeometry` bands with full radial annulus tube radius
- Darker gap/core contrast; 2× rivets; copper material lift
- Probe harness scans x ∈ [0.44, 0.56] — center column occluded by struts

## Regenerate

```bash
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/copper-bands-v1/capture.mjs
node docs/moodboard/baselines/copper-bands-v1/probe-coil.mjs
```
