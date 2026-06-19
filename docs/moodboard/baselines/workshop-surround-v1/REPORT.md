# workshop-surround-v1 — Pipeline Report

**Branch:** `fix/workshop-surround-v1`  
**MANIFEST frames:** `step-01`, `step-03` (code); `step-04`..`step-06` plan-only  
**Research:** `docs/moodboard/research/workshop-surround-v1/`

---

## Scope delivered

| Area | Change |
|------|--------|
| Props | Slatted foreground crates; brass horn; bench proxy; dual ropes |
| Materials | 512² wood/stone maps; async loader + capture gate |
| Shell | Frosted window glass; shaft opacity 0.17; window boost cap 0.5 |
| Lighting | Platform spill `PointLight`; phase prop emissive response |
| Floor | `uSignal` / `uReveal` radial pools for step-02/03 env |

**Coil diff:** 0 files under `src/three/scenes/coil/`

---

## vs workshop-env-v3

| Region | v3 | surround-v1 |
|--------|-----|-------------|
| Foreground props | Flat `#8a7058` boxes | Slatted wood + brass + bench |
| Windows | Emissive blue panes | Frosted physical glass |
| Walls/crates | Flat color | Tileable normal/AO maps |
| step-03 env | Window-only boost | Floor pools + platform spill |

---

## Probe results (2026-06-19)

| Metric | Target | Result |
|--------|--------|--------|
| `propPeaks.total` | ≥ 2 | **33** |
| `crateLeft.sigma` | ≥ 0.018 | **0.026** |
| `crateRight.sigma` | ≥ 0.018 | **0.031** |
| `lower_left_row.delta` | ≥ 0.20 | 0.117 |
| `lower_right_row.delta` | — | 0.172 |

Artifacts: `click00-step-01-webgl.png`, `click00-step-03-webgl.png`, `probe-bands.json`, `probe-clutter.json`.

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (typecheck) | **PASS** |
| Coil isolation | **PASS** |
| Automated probes | **PASS** |
| Owner UI | **Required** |

**Do not merge without explicit owner approval.**
