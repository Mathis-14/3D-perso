# workshop-env-v1 — Fidelity A Report

**Date:** 2026-06-18  
**Target:** `3D-perso` @ `a952b31` branch `fix/workshop-env-v1` (uncommitted env tuning diff)  
**Server:** `http://localhost:3025`  
**Viewport:** Desktop 1440×900  
**Injection:** `window.__arcQA.reset()` (charge 0 / click 0)  
**MANIFEST version:** 1.0.0  
**Reference:** `docs/moodboard/v1/step-01-intro-idle.jpg`

## Captures

| File | Description |
|------|-------------|
| `capture-step01-full.png` | Idle step-01, DOM visible (hero copy + charge orb) |
| `capture-step01-webgl.png` | Idle step-01, overlay hidden for material/environment read |

**Reproduce:**

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v1/capture-step01-a.mjs
```

---

## Executive verdict: **PARTIAL**

Idle step-01 improved from pre-PR **~2/5** void read to **~3/5**. Window shafts, emissive base, fog/ambient lift, and prop reposition land in capture — cool window panes are now visible in the upper third. Step-01 MANIFEST acceptance is **not met**: workshop volume still reads as checker void stage (not Victorian lab), peripheral crates/papers remain invisible, and window spill luminance is ~half the reference.

**Ship gate:** **FAIL** — `composition` and workshop-env-specific props/beam rows still fail acceptance.

---

## Region scores (1–5) vs `step-01-intro-idle.jpg`

| Region | Score | Δ vs audit (~2) | Evidence |
|--------|------:|-----------------|----------|
| Windows / upper third | **3** | +1 | Cool-blue panes legible L/R (`coolBluePct` 43–44%); shaft opacity 0.14 visible. Ref window band lum **74** vs capture **35** — spill still underlit. |
| Fog / haze / depth | **3** | +1 | Idle fog lerp `WINDOW_LIGHT` 0.30 + background lerp 0.12 adds cool haze; back-wall band lum **48** vs floor periphery **26** shows falloff. No dusty volumetric read like ref. |
| Walls / ceiling beams | **2** | 0 | Ceiling band avg rgb **35,37,40**, lum max **101** — no timber beam silhouette separable from void. Back wall warmer than audit but flat. |
| Props foreground | **2** | 0 | Lower-left/right periphery lum **29–31**, uniform; no crate/paper silhouettes despite repositioned `FULL_CRATE_LAYOUT` and brighter `#4a3a2c` crates. |
| Floor integration | **3** | +1 | Stone platform + coil dais read; faint diamond checker still visible on floor/wall. Periphery floor lum **26** vs ref props band **16** (brighter but featureless). |
| Coil hero read | **4** | — | Torus band avg **69,64,57**; railing orange; no arcs; coil clear of bottom 18%. |

---

## MANIFEST `step-01` acceptance rows

| Row | Score | Verdict | Notes |
|-----|------:|---------|-------|
| **composition** | 3 | **PARTIAL** | Coil centered ~45% frame height ✓; cool window panels visible ✓; **workshop volume not fully readable** — periphery void-checker, no lab clutter; no arcs ✓ |
| **geometry** | 3 | **PARTIAL** | Platform @ `FLOOR_Y=-0.85` ✓; brass torus read ✓; secondary column bands not legible; no finial ✓ |
| **color** | 3 | **PARTIAL** | Dormant cool blue identity ✓ (`coolBluePct` 43% windows); no violet ✓; **floor does not dominate grid** — checker still readable mid-floor |
| **camera** | 3 | **PARTIAL** | Torus crown **21%** from top (workshop spec 55–63% — camera out of scope this PR); coil not crushed into bottom 18% ✓ |
| **vfx** | 4 | **PASS** | LightningPool inactive; grid/ring pulse minimal (faint checker remains) |
| **dom** | 5 | **PASS** | Hero copy + charge orb legible in `capture-step01-full.png`; coil above bottom 18% |

### workshop-env-specific (PLAN § acceptance)

| Check | Score | Verdict | Notes |
|-------|------:|---------|-------|
| ≥2 peripheral crates or papers in lower thirds | 1 | **FAIL** | `lowerLeft_props` / `lowerRight_props` uniform dark grey; no silhouette peaks above floor noise |
| ≥1 ceiling beam silhouette | 2 | **PARTIAL** | Faint cool ceiling band; no timber edge vs ref beams |
| Window cool spill on wall/floor | 3 | **PARTIAL** | Windows visible; back-wall spill weak (lum 48 center vs ref 57); floor window tint minimal |
| Atmospheric depth falloff | 3 | **PARTIAL** | Back wall brighter than periphery (+22 lum); not ref-grade haze |

---

## Pixel evidence (`capture-step01-webgl.png`)

Sampler bands (1440×900, stride-4):

| Band | avg rgb | lum | coolBlue% | vs ref |
|------|---------|-----|-----------|--------|
| `topLeft_window` | 34,35,38 | 35 | 43% | ref lum **74** |
| `topCenter_backwall` | 54,46,38 | 48 | 0% | ref lum **57** |
| `topRight_window` | 34,36,39 | 36 | 44% | — |
| `ceiling_beams` | 35,37,40 | 37 | 40% | — |
| `floorLeftPeriphery` | 28,26,26 | 26 | 0% | ref lum **12** (ref has crate edges) |
| `lowerLeft_props` | 31,28,29 | 29 | 0% | ref lum **16** |
| `coilTorus` | 69,64,57 | 64 | 19% | — |

Torus crown scan: **21%** from top (center column peak).

---

## What improved (diff vs `main`)

- Window directionals **0.52→0.78**, points **0.28→0.45**, emissive idle **0.42→0.58**
- Light shaft opacity **0.04→0.14**, taller + closer to camera
- Idle fog color lerp **0.15→0.30**; background idle lerp toward `WINDOW_LIGHT` **0.12**
- Ambient **0.065→0.095**, fill **0.34→0.42**, `environmentIntensity` **0.58→0.62**
- Hero crates pulled inward (`x=±3.2–4.0`, `z=4.8–5.2`); crate albedo `#362a20→#4a3a2c` + `envMapIntensity: 0.35`

## Remaining gaps

1. **Props frustum/contrast** — crates repositioned but still invisible at workshop camera; need rim from window lights or brighter albedo + scale bump.
2. **Beam/wall separation** — ceiling and side walls need edge lighting or material response; cool fog alone insufficient.
3. **Window practical intensity** — capture lum ~50% of ref; Designer A target emissive **0.68** not yet applied (code at **0.58**).
4. **Grid competition** — idle checker still competes with stone floor read (`color` row PARTIAL).
5. **Camera pose** — void preset keeps torus high (21% crown); workshop `(0,1.15,8.50)` FOV 42 may be required for props acceptance (ticket #6, out of scope).

---

## Summary

| Scope | Verdict |
|-------|---------|
| **step-01 overall** | **PARTIAL** (~3.0/5 aggregate) |
| **workshop-env ship gate** | **FAIL** |
| **Recommended next** | Raise window spill + prop rim; verify beam shader response; re-capture after Designer A emissive **0.68** / shaft **0.14+** targets; consider camera smoke on separate ticket if props still miss frame |
