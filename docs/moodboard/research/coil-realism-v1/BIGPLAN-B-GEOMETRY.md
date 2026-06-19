# BIGPLAN-B — Geometry & Design-Lock Track

**Inputs:** P06, P09–P10, R04, R09, MANIFEST discrepancy-#2  
**Date:** 2026-06-19

## Executive summary

**Zero silhouette drift.** Geometry changes limited to de-noise (arc strips) and optional micro-rivet tuning gated by probe failure after map PRs.

## Frozen anchors (verified unchanged across all PRs)

```
floor_y = -0.85
coil_core_y = 0.475
torus_y = 1.6
TORUS_TUBE_RADIUS = 0.16
RING_OUTER_R = 0.46, BAND_INNER_R = 0.418
SECONDARY_RING_Y[] — 6 positions
railing_radius_target = 1.0, POST_COUNT = 12
FINIAL_VISIBLE = false
COIL_CORE_RADIUS = 0.42 (bolt anchors)
```

## Geometry proposals

| Item | Action | PR |
|------|--------|-----|
| Arc strips on column | Remove or reduce to 2 thin strips | `coil-column-read-v1` (#6) |
| Rivets/grooves | **Normal-first**; optional RIVET_RADIUS +0.002 only if probe fails post-1k | defer |
| Band extrusion | **No change** (copper-bands-v1 landed) | — |
| Side pipe mesh | **No change** | — |
| glTF coil | **Rejected** (R04) | — |

## Probe ROI definitions

| Subsystem | ROI (1440×900) | Metric |
|-----------|----------------|--------|
| Torus crown | center-top 40%×25% | torusLum, torusContrast |
| Copper column | center 15%×50% | copperColumn, bandPeaks |
| Railing | bottom ring periphery | railingOrangeRatio |
| Pedestal | bottom 35% center | pedestalWoodVariance |

## Lite tier (P10)

- Maps skipped `<800px`
- Flat hex fallbacks updated to albedo averages after PR1
- Segment reduction unchanged

## Ranked PR (geometry track)

| # | Slug | Scope |
|---|------|-------|
| 6 | `coil-column-read-v1` | Arc strip de-noise + insulation darken |

## Merge with Big Planner A

Combined program: **7 PRs** (1–7), geometry PR6 independent of material PR1–5 sequencing but recommended after PR2 for clean step-02 probe.
