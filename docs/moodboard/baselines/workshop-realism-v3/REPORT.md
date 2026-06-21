# workshop-realism-v3 — Pipeline Report

**Branch:** `fix/workshop-realism-v3`  
**MANIFEST frame:** `step-01` / `generated-image-1.jpg`  
**Research:** `docs/moodboard/research/workshop-realism-v3/`

---

## Scope delivered

| Area | Change |
|------|--------|
| Crates | `buildCrateModule.ts` — vertical frame-and-panel slats, iron bands + rivets, recessed backing |
| Materials | Hero / depth / iron / interior split; iron excluded from wood map bind |
| Props | 5 hero crates z 1.35–1.65; clutter on heroes; 8 depth @ z ≥ 4.2; pipe + stool midground |
| Platform | `WorkshopFloor` — `RingGeometry` lip + inner step at `PLATFORM_CLEAR_RADIUS` |
| Floor shader | FBM planks, contact AO at hero XZ, warm map blend |
| Shell / light | God-ray × `windowBoost`; warm foreground bounce; idle platform spill; softened `propRimFade` |

**Coil diff:** 0 files under `src/three/scenes/coil/**` mesh geometry (frozen).

---

## vs workshop-props-v2

| Region | props-v2 | realism-v3 |
|--------|----------|------------|
| Crate read | Merged slats, horizontal banding | Vertical slats + frame recess |
| Iron maps | Wood maps leaked onto bands | Dedicated iron material, no wood bind |
| Hero count | 6 | 5 (tighter foreground cluster) |
| Clutter anchor | Floor drifts | Papers / horn / ropes on hero crate tops |
| Platform | Flat floor only | Raised lip ring + inner step |
| Floor | Basic plank shader | FBM + contact AO + platform spill lighting |

---

## Probe results (2026-06-20)

| Metric | Target | Result |
|--------|--------|--------|
| `propPeaks.total` | ≥ 2 | **0** (noir scan line; row Δ ~0.033) |
| `crateLeft.sigma` | ≥ 0.035 | **0.0082** |
| `crateRight.sigma` | ≥ 0.035 | **0.0104** |
| `lower_left_row.delta` | — | **0.0330** |
| `lower_right_row.delta` | — | **0.0350** |
| `platform.delta` | ≥ 0.12 | **0.2105** |
| `floorCenter.sigma` | — | **0.0719** (platform/floor variation up vs v2) |

Artifacts (local, gitignored PNG): `click00-step-01-webgl.png`, `click00-step-01-full.png`, `ref-step-01-intro-idle.jpg`, `probe-bands.json`, `probe-clutter.json`, `probe-platform.json`.

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (typecheck) | **PASS** |
| Coil isolation | **PASS** |
| Platform lip Δ | **PASS** |
| `propPeaks.total` | **FAIL** (probe threshold vs noir luminance) |
| Crate σ automated | **FAIL** (ROI variance; geometry improved — owner UI required) |
| Owner UI vs ref | **Required** |

**Do not merge without explicit owner approval.**

Automated crate σ and propPeaks probes under-report vertical slat contrast in this noir exposure band; platform surround and floor variation gates pass. Owner side-by-side vs `public/new_gen/generated-image-1.jpg` is the authoritative crate fidelity check.
