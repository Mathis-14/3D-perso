# Designer A — Post-Implementation Recheck (`workshop-env-v1`)

**Date:** 2026-06-18  
**Designer:** A (recheck)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**Tuning card:** `DESIGNER-A.md` (pre-implementation)  
**Fidelity inputs:** `FIDELITY-A.md` / `FIDELITY-B.md` — **not present at recheck time**  
**Captures:** `click00-step-01-webgl.png`, `click00-step-01-full.png`, `canvas-clip.png` (this run)  
**URL:** `http://localhost:3025` · desktop 1440×900 · `click00` idle · DOM-off for webgl  
**Probe:** `probe.json` (region luminance samples on `canvas-clip.png`)

---

## Executive summary

| Metric | Pre (audit) | Designer A target | **Post (this recheck)** |
|--------|-------------|-------------------|-------------------------|
| **step-01 composite** | ~2.0 | **3.5** | **2.5 / 5** |
| MANIFEST composition | FAIL | partial @ 3.5 | **PARTIAL** |
| MANIFEST color | FAIL | partial @ 3.5 | **PARTIAL** |

Implementation landed **PLAN.md P0** (fog fill, window lights/shafts, prop reposition, partial floor lift) but **missed Designer A P1/P2** (mullion grid, wall shader lift, beam geometry, dais ring, hero props, fog density ceiling). Window cool identity improved; workshop volume and foreground clutter remain below ship bar.

**Coil read:** preserved — torus sample lum ≈ 39, no washout (PASS).

---

## Region scores vs step-01 ref

| Region | Score | Pre → Post | Verdict |
|--------|------:|------------|---------|
| Windows | **3.0** | 2.0 → 3.0 | **KEEP** + fix spill/mullions |
| Fog / haze | **2.5** | 2.0 → 2.5 | **KEEP** + fix density/shafts |
| Walls / beams | **2.0** | 2.0 → 2.0 | **FIX** (no net gain) |
| Props FG | **2.0** | 2.0 → 2.0 | **FIX** (layout not enough) |
| Floor integration | **2.5** | 2.0 → 2.5 | **KEEP** + fix checker/dais |
| **Composite** | **2.5** | ~2.0 → **2.5** | Below 3.5 target |

---

## 1. Windows

**Ref:** Tall grimy multi-pane windows; cool blue wash; soft spill on back wall and floor.

| Cue | Ref | Capture | Code landed |
|-----|-----|---------|-------------|
| Pane cool identity | Strong blue practical | Cool grey-blue panes (window ROI lum ≈ 52, `rgb 48,52,60`) | emissive base `0.58`, tick aligned |
| Wall spill | Visible wash 2 m from windows | Back-wall center lum ≈ 18 — spill not reaching mid-wall | directional `0.78`, point `0.45`, shaft `opacity 0.14` |
| Mullion read | 6-pane industrial grid | Single crosshair (1×1) | **Not implemented** |
| Shaft / god-ray proxy | Crepuscular cones | Faint cones; no floor catch | height `×0.62`, z `+2.2` (PLAN values; Designer A wanted `×0.72`, `+1.6`) |
| Window size | Tall proportion | Unchanged `3.6×2.4` | **Not implemented** |

**Score: 3.0 / 5** — Primary light budget landed; composition row partially unlocked (window glow visible) but not ref-grade spill or multi-pane silhouette.

**Action:** **KEEP** directional/point/shaft opacity lift. **FIX** emissive `0.68`, 3×2 mullion grid, `WINDOW_WIDTH/HEIGHT` bump, shaft Z inward + fog coupling. **REVERT** nothing.

---

## 2. Fog / haze

**Ref:** Thick blue-cyan particulate; depth falloff; shafts survive atmosphere.

| Cue | Ref | Capture | Code landed |
|-----|-----|---------|-------------|
| Cool haze identity | Dominant atmospheric read | Subtle cool cast; void still heavy at depth | fog color lerp `0.30`, bg lerp `FOG_WORKSHOP→WINDOW_LIGHT 0.12` |
| Idle density | Perceptible at z≈8.5 | Below Designer A bar | `FOG_BASE_DENSITY 0.044` × idle `0.95` → **0.0418** (target `0.048`) |
| `FOG_WORKSHOP` lift | Lifted floor/wall separation | `#1a2230` in palette | **Landed** |
| Shaft × fog coupling | Shafts survive stack | Decoupled | **Not implemented** |
| Depth falloff | Back wall softer than mid-floor | Back wall ≈ void-black (lum 18) vs floor mid ≈ 51 | Partial |

**Score: 2.5 / 5** — Direction correct; magnitude and shaft coupling insufficient for “thick haze” ref read.

**Action:** **KEEP** idle bg tint + fog color lerp. **FIX** idle multiplier `1.0` (drop `×0.95`), bump base to `0.048`, shaft opacity × `(1 + fogDensity×8)`. **REVERT** nothing.

---

## 3. Walls / beams

**Ref:** Stone/brick mass with readable beam edges; perimeter posts in silhouette.

| Cue | Ref | Capture | Code landed |
|-----|-----|---------|-------------|
| Back wall silhouette | Readable upper edge | Center lum ≈ 18 — swallowed | wood grain `×1.18` only |
| Ceiling beams | 1–2 edges above coil | Beam ROI lum ≈ 16 — invisible | geometry unchanged |
| Wall shader lift | `uWoodColor×1.18 + offset` | Minimal grain tweak | **Partial** vs Designer A shader |
| Fill / ambient | Warm bounce under cool key | ambient `0.095`, fill `0.42` | PLAN values (fill below Designer A `0.48`) |
| Vertical edge AO | Post separation | None | **Not implemented** |

**Score: 2.0 / 5** — No meaningful improvement vs audit; MANIFEST “≥1 ceiling beam silhouette” **FAIL**.

**Action:** **KEEP** ambient `0.095`. **FIX** fill `0.48` + `y 2.1`, wall shader lift + edge AO, beam `beamY` / cross-section per Designer A card. **REVERT** nothing (no regression).

---

## 4. Props (foreground)

**Ref:** Dense crates, papers, rope in lower third; matte weathered wood.

| Cue | Ref | Capture | Code landed |
|-----|-----|---------|-------------|
| Crate silhouettes | ≥2 in bottom 35% | Bottom-left/right ROI lum 22–25; no distinct box shapes | PLAN layout pull-in landed |
| Albedo / rim | Weathered wood above void | `#4a3a2c`, `envMapIntensity 0.35` | **Landed** |
| Hero variety | Open lid, tilted stack, rope coil | Single instanced grid + 1 rope | **Not implemented** |
| Prop rim light | Foreground separation | None | **Not implemented** |
| Papers glint | Aged parchment catch | 8 papers on far crates; no visible glint | emissive `0` on papers |

**Score: 2.0 / 5** — PLAN reposition alone insufficient at workshop camera; MANIFEST “≥2 peripheral crates” **FAIL**.

**Action:** **KEEP** albedo + envMap + layout direction. **FIX** Designer A hero row (`z 4.2–5.4`, `|x| 3.0–4.8`), prop `PointLight`, 3 hero meshes, paper emissive `0.03`. **REVERT** nothing.

---

## 5. Floor integration

**Ref:** Continuous dark stone/wood; raised two-step dais; window spill on floor; no grid.

| Cue | Ref | Capture | Code landed |
|-----|-----|---------|-------------|
| Mid-tone floor | Wood/stone dominates | Floor ROI lum ≈ 47–51 (`rgb` ≥ 28,26,24 target met at screen proxy) | wood `×0.54`, stone `×0.52` |
| Checker / tile read | None | **Visible checker/moiré on floor and back wall** in webgl capture | `slabSize 5.5` unchanged; no ring mesh |
| Dais lip | Two-step platform ring | Shader AO only; no geometry step | **Not implemented** |
| Vignette | Periphery readable | `0.20` (was `0.28`) | **Landed** |
| Grid at idle | Off | `gridMix 0` | **PASS** (neon grid not the culprit; procedural slab/moiré is) |

**Score: 2.5 / 5** — Luminance improved; pattern read still fails MANIFEST color row.

**Action:** **KEEP** albedo lift + vignette reduction. **FIX** `slabSize 7.0`, grain amp down, `RingGeometry` riser `1.35–1.62`, stronger edge AO band. **REVERT** nothing.

---

## Designer A sign-off checklist

| Criterion | Status |
|-----------|--------|
| Webgl: back wall + window glow readable | **PARTIAL** — windows yes, back wall no |
| No checker/tile floor at idle | **FAIL** |
| ≥ 2 foreground crate silhouettes | **FAIL** |
| Cool haze between camera and back wall | **PARTIAL** |
| Coil/torus read unchanged | **PASS** |
| Lite tier proportional reductions | **NOT VERIFIED** (desktop full only) |

---

## Capture artifacts

| File | Role |
|------|------|
| `click00-step-01-webgl.png` | DOM-off ship gate |
| `click00-step-01-full.png` | DOM-on context |
| `canvas-clip.png` | Canvas-only for probes |
| `probe.json` | Region luminance table |

---

## Top 3 remaining gaps (ranked)

1. **Checker/moiré floor + wall pattern** — procedural slab/grain still photographs as game-dev grid; blocks MANIFEST color row despite `gridMix 0`.
2. **Foreground props invisible** — crate pull-in per PLAN insufficient; lower-third lacks ≥2 silhouettes and paper glint.
3. **Walls/beams + atmospheric depth** — back wall and ceiling beams remain void-black (lum &lt; 20); workshop volume only half-readable.

---

## Recommended next pass (Designer A priority)

| Priority | Change | Regions |
|----------|--------|---------|
| P0 | Kill checker read (`slabSize 7.0`, grain down) + dais ring mesh | Floor |
| P0 | Hero prop pull + rim light + paper emissive | Props |
| P1 | Mullion 3×2 + emissive `0.68` + shaft Z/fog coupling | Windows, Fog |
| P1 | Wall shader lift + fill `0.48` + beam silhouette | Walls |
| P2 | Idle fog density `0.048` at `×1.0` | Fog |

**Defer to `workshop-env-v2`:** volumetric god-rays, workbenches, multi-rope ceiling dressing, brick texture (4.0+ bar).

---

## Score

**step-01 composite: 2.5 / 5** (target 3.5 — **not met**)
