# workshop-env-v2 — Fidelity A Report

**Date:** 2026-06-18  
**Target:** `3D-perso` @ `662576b` branch `fix/workshop-env-v2`  
**Server:** `http://localhost:3025`  
**Viewport:** Desktop 1440×900  
**Injection:** idle load (`click00`, charge 0)  
**MANIFEST version:** 1.0.0  
**Reference:** `docs/moodboard/baselines/workshop-env-v1/ref-step-01-intro-idle.jpg`  
**v1 baseline:** `docs/moodboard/baselines/workshop-env-v1/FIDELITY-A.md` (composite **~3.0/5**, ship **FAIL**)

## Captures

| File | Description |
|------|-------------|
| `click00-step-01-full.png` | Idle step-01, DOM visible (hero copy + charge orb) |
| `click00-step-01-webgl.png` | Idle step-01, overlay hidden for material/environment read |

**Reproduce:**

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01.mjs
```

---

## Executive verdict: **PARTIAL**

Idle step-01 improved from v1 **~3.0/5** to **~3.5/5**. Lit walls, window spill, mullion grid, and floor de-grid land clearly in `click00-step-01-webgl.png` — window band lum **65–81** (v1 **35–41**, ref **56–64**). Workshop volume is now readable (back wall plane + cool pane glow). **Props gate still fails:** lower-third periphery averages remain featureless (**lum 32–33**); faint box hints visible in full-frame review but not ≥2 countable crate silhouettes with **Δ ≥ 8** vs adjacent floor.

**Ship gate:** **FAIL** — workshop-env **props** row still fails acceptance; composite target **3.5/5** met.

---

## Region scores (1–5) vs v1 FIDELITY-A / ref

| Region | v1 | **v2** | Δ | Evidence |
|--------|---:|-------:|--:|----------|
| Windows / upper third | 3 | **4** | +1 | `topLeft_window` lum **65** (v1 **35**, ref **64**); `topRight_window` **81** (v1 **36**, ref **56**); 3×2 mullion panes legible in `click00-step-01-webgl.png` |
| Fog / haze / depth | 3 | **3.5** | +0.5 | Cool wash between camera and back wall; `topCenter_backwall` **82** vs `floorMid` **40** (+42 lum ROI separation). No ref-grade volumetric dust |
| Walls / ceiling beams | 2 | **4** | +2 | `ceiling_beams` lum **75** (v1 **37**, bar **≥ 48**); lit `MeshStandardMaterial` walls respond to window key; horizontal beam edges discernible vs haze |
| Props foreground | 2 | **2.5** | +0.5 | Faint periphery masses in webgl capture; `lowerLeft_props` / `lowerRight_props` mean lum **33/32** (v1 **33/31**) — no separable crate peaks in ROI average |
| Floor integration | 3 | **4** | +1 | Diamond checker/moiré eliminated vs v1 `capture-step01-webgl.png`; continuous stone/wood read; `floorLeftPeriphery` **31** (v1 **26**, ref **29**) |
| Coil hero read | 4 | **4** | 0 | `coilTorus` lum **85** (v1 **51**); torus crown **12%** from top; no arcs; coil clear of bottom 18% in `click00-step-01-full.png` |

**Composite (mean of six regions):** **3.5 / 5** (target met)

---

## MANIFEST `step-01` acceptance rows

| Row | Score | Verdict | Notes |
|-----|------:|---------|-------|
| **composition** | 4 | **PARTIAL** | Coil centered; **back wall + window glow readable** ✓; no arcs ✓; periphery still sparse vs ref clutter |
| **geometry** | 3 | **PARTIAL** | Platform @ `FLOOR_Y=-0.85` ✓; brass torus read ✓; secondary column bands weak; no finial ✓ |
| **color** | 4 | **PASS** | Dormant cool blue identity ✓ (`coolBluePct` **100%** windows); no violet ✓; **continuous floor — no checker/moiré** at idle |
| **camera** | 3 | **PARTIAL** | VOID `(0, 1.00, 7.20)` FOV **36** unchanged; torus crown **12%** from top (workshop spec 55–63% deferred #6) |
| **vfx** | 4 | **PASS** | LightningPool inactive; grid/ring pulse minimal |
| **dom** | 5 | **PASS** | Hero copy + charge orb legible in `click00-step-01-full.png`; coil above bottom 18% |

### workshop-env-specific (PLAN § acceptance)

| Check | Score | Verdict | Notes |
|-------|------:|---------|-------|
| ≥2 peripheral crates or papers in lower thirds | 2 | **FAIL** | ROI means flat **32–33**; p90–p10 spread **26** in LL quadrant but peaks cluster near coil platform (y≈540), not distinct crate silhouettes |
| ≥1 ceiling beam silhouette | 4 | **PASS** | `ceiling_beams` lum **75**; horizontal timber edges visible vs cool ceiling haze |
| Window cool spill on wall/floor | 4 | **PASS** | Window lum **≥ 52** ✓; `topCenter_backwall` **82** with cool gradient (v1 **48**) |
| Atmospheric depth falloff | 4 | **PASS** | Back-wall ROI **82** vs mid-floor ROI **40** — **42 lum** separation (bar **≥ 8**) |

---

## Pixel evidence (`click00-step-01-webgl.png`)

Sampler bands (1440×900, stride-4) vs v1 `capture-step01-webgl.png` and ref:

| Band | v2 avg rgb | v2 lum | v1 lum | ref lum |
|------|------------|-------:|-------:|--------:|
| `topLeft_window` | 59,66,77 | **65** | 35 | 64 |
| `topCenter_backwall` | 81,82,86 | **82** | 48 | 57 |
| `topRight_window` | 73,82,94 | **81** | 41 | 56 |
| `ceiling_beams` | 68,76,87 | **75** | 37 | 48 |
| `floorLeftPeriphery` | 33,31,31 | **31** | 26 | 29 |
| `lowerLeft_props` | 35,33,33 | **33** | 33 | 31 |
| `lowerRight_props` | 34,32,32 | **32** | 31 | 46 |
| `coilTorus` | 86,84,84 | **85** | 51 | 43 |
| `floorMid` | 43,39,40 | **40** | 39 | 50 |

Torus crown scan: **12%** from top (v1 **18%**).

---

## What improved (v1 → v2)

- Window band luminance **~2×** (35 → 65 LL; back wall 48 → 82)
- Unlit wall shader → **lit `MeshStandardMaterial`**; beam material split + emissive edge
- Floor **grainFine removed**, `slabSize` **8.0**, moiré checker eliminated
- 3×2 mullion grid + taller windows; shaft opacity **0.17**
- Hero crate forward layout + rim lights + brighter albedo (visual impact limited at VOID Z)

## Remaining gaps

1. **Props frustum/contrast** — primary ship blocker; periphery ROIs still uniform despite layout/rim pass
2. **Ref clutter density** — ref `lower_right_prop` lum **46** with crate/paper shapes; v2 **32** featureless
3. **Blue wash homogenization** — strong window spill lifts entire upper third; acceptable at 3.5 bar, risks coil wash at 4.0+
4. **Camera pose** — void preset keeps torus high (12% crown); props may need #6 camera or hero mesh fallback

---

## Summary

| Scope | Verdict |
|-------|---------|
| **step-01 overall** | **PARTIAL** (**3.5/5** composite) |
| **Composite target (3.5/5)** | **PASS** |
| **workshop-env ship gate** | **FAIL** (props row) |
| **Recommended next** | Hero non-instanced meshes or prop rim bump; re-capture; if props still miss, file camera #6 smoke — do not merge without ≥2 countable periphery silhouettes |
