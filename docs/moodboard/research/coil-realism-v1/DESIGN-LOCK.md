# DESIGN-LOCK — Coil Realism v1

**Source of truth:** `docs/moodboard/MANIFEST.json` `cross_cutting` + `teslaCoilConstants.ts`

## Frozen geometry & layout

| Constant | Value | Module |
|----------|-------|--------|
| `floor_y` | **-0.85** | MANIFEST |
| `coil_core_y` | **0.475** | MANIFEST |
| `torus_y` | **1.6** | MANIFEST |
| `TORUS_TUBE_RADIUS` | **0.16** | teslaCoilConstants |
| `TORUS_RIM_RADIUS` | **0.85** | teslaCoilConstants |
| `RING_OUTER_R` / `BAND_INNER_R` | **0.46 / 0.418** | teslaCoilConstants |
| `SECONDARY_RING_Y` | 6 positions unchanged | teslaCoilConstants |
| `RAILING_RADIUS` | **1.0** | teslaCoilConstants |
| `POST_COUNT` | **12** (full) | teslaCoilConstants |
| `COIL_CORE_RADIUS` | **0.42** | bolt anchors |
| `FINIAL_VISIBLE` | **false** | teslaCoilConstants |

## Frozen policies

- **Emissive:** copper-only sustained heat (PR23); torus/railing/platform zero baseline emissive
- **Architecture:** procedural factories in `src/three/scenes/coil/`; no React in three layer
- **Camera:** VOID preset — no PR15 click keyframes without screenshot proof
- **Bloom:** do not bundle bloom retune in coil PRs

## Allowed changes

- Map resolution, albedo, roughness, normal, AO, clearcoat, anisotropy
- Material hex retints (railing decouple)
- UV repeat tuning
- Insulation arc strip de-noise (no radius change)
- Loader extensions (PNG → KTX2)
- Probe/capture gates

## Acceptance screenshots (reference)

| Frame | Path |
|-------|------|
| step-01 idle | `docs/moodboard/v1/step-01-intro-idle.jpg` |
| step-02 arcs | `docs/moodboard/v1/step-02-signal-arcs.jpg` |
| step-03 railing | `docs/moodboard/v1/step-03-reveal-railing.jpg` |

## Baseline capture (current main)

- `docs/moodboard/baselines/coil-maps-v1/click00-step-01-webgl.png`
- Probe: torusLum ~70, bandPeaks 5, copperColumn 0.268

## Bump protocol

Any change to frozen constants requires **MANIFEST.json bump + owner approval**.
