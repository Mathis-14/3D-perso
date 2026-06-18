# Designer A — Post-Implementation Recheck (`workshop-env-v2`)

**Date:** 2026-06-18  
**Designer:** A (recheck)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**Tuning card:** `DESIGNER-A.md` (pre-implementation)  
**Fidelity inputs:** `FIDELITY-A.md` (composite **3.5/5**), `FIDELITY-B.md` (composite **3.2/5**, **BLOCK**)  
**Captures:** `click00-step-01-webgl.png`, `click00-step-01-full.png`, `capture-step01-b-webgl.png`  
**Probes:** `probe-b.json`, `probe-bands.json`  
**URL:** `http://localhost:3025` · desktop 1440×900 · `click00` idle · DOM-off for webgl

---

## Executive summary

| Metric | v1 post | Designer A target | **v2 post (this recheck)** |
|--------|---------|-------------------|----------------------------|
| **step-01 composite** | 2.5 | **3.5** | **3.5 / 5** |
| MANIFEST composition | PARTIAL | partial @ 3.5 | **PARTIAL** (volume readable; clutter sparse) |
| MANIFEST color | FAIL | partial @ 3.5 | **PASS** (checker/moiré eliminated) |
| workshop-env props gate | FAIL | PASS | **FAIL** (primary ship blocker) |

v2 landed **four of five** Designer A region targets: lit walls, window spill + mullions, floor de-grid, and atmospheric depth all cleared the **3.5** bar. **Props foreground** missed the **3.3** target (**2.5** landed) — hero layout, rim lights, and meshes added mass but not ≥2 separable crate silhouettes at VOID camera distance.

**Coil read:** preserved — `coilTorus` lum **85** (guardrail ≥ 35); torus crown **12%** from top; no washout (**PASS**).

**Ship gate:** composite target **met**; workshop-env **props row still FAIL** — do not merge on props gate alone.

---

## Region scores vs Designer A target (3.5 composite)

| Region | v1 post | DA target | **v2 post** | Δ vs target | Verdict |
|--------|--------:|----------:|------------:|------------:|---------|
| Windows | 3.0 | 3.5 | **4.0** | +0.5 | **KEEP** |
| Fog / haze | 2.5 | 3.2 | **3.2** | 0 | **KEEP** + minor FIX |
| Walls / beams | 2.0 | 3.0 | **3.8** | +0.8 | **KEEP** |
| Props FG | 2.0 | 3.3 | **2.5** | −0.8 | **FIX** |
| Floor integration | 2.5 | 3.5 | **3.8** | +0.3 | **KEEP** |
| **Composite** | **2.5** | **3.5** | **3.5** | **0** | Target **met** |

*Composite = mean of five environment regions (coil tracked as guardrail only, per v1 recheck convention).*

---

## Post-implementation disposition (KEEP / FIX / REVERT)

| Region | KEEP (landed — do not regress) | FIX (v3 scope) | REVERT |
|--------|-------------------------------|----------------|--------|
| **Windows** | 3×2 mullion grid; emissive base **0.66**; pane opacity **0.92**; directional **0.88** / point **0.52** range **16**; shaft **z +1.8** height **×0.68** opacity **0.17**; window ROI lum **65–81** | Ref L/R spill asymmetry (optional 4.0+); scroll emissive boost coeff still high for charge transitions | — |
| **Fog / haze** | `FOG_BASE_DENSITY` **0.046**; idle **×0.92**; fog color lerp **0.34**; bg lerp **0.14**; shaft×fog coupling; back-wall vs floor-mid **+42** lum separation | Upper-third homogenization (`darkRatio → 0`); trial idle multiplier **×0.85** if periphery stays flat | — |
| **Walls / beams** | `MeshStandardMaterial` walls `#3a3028`; fill **0.48** @ `y 2.0`; beam emissive edge; ceiling beam ROI lum **75**; back-wall center **82** | `beamY` lift to **9.15** + section **0.42×0.32** if beam edges soften at lite tier | — |
| **Props** | Hero band `z 4.5–4.8`, albedo `#5a4838`, emissive rim **0.08**, prop rim lights **0.22**, paper emissive **0.04**, 3 hero meshes | **P0 ship blocker:** contrast bump (rim **0.28+** or dedicated fill), scale **≥1.35** periphery, non-instanced hero silhouettes; camera #6 smoke if still &lt;2 peaks | — |
| **Floor** | `grainFine` removed; `slabSize` **8.0**; grain budget **≤0.014**; wood/stone mult **0.56/0.54**; continuous stone read at 1440×900 | Residual fine speckle (B bar); shader-only dais lip — `RingGeometry` riser deferred | — |

**Nothing to REVERT** — v2 changes are directionally correct; magnitude on props and optional fog/beam polish remain.

---

## 1. Windows

**Ref:** Tall grimy 6-pane industrial windows; cool blue wash; spill on back wall + floor.

| Cue | Ref | v2 capture | vs DA target |
|-----|-----|------------|--------------|
| Pane cool identity | Strong blue practical | Cool grey-blue panes; `window_left` **0.317**, `window_right` **0.316** | **PASS** — lum bar ≥ 0.204 |
| Mullion read | 6-pane grid | 3×2 grid legible in `click00-step-01-webgl.png` | **PASS** (was P1 gap in v1) |
| Wall spill | Wash 2 m from windows | `back_wall_center` **0.323** (v1 **0.174**) | **PASS** — exceeded DA bar |
| Window size | Tall proportion | `4.0×3.0` (DA card `4.2×3.4`; close enough) | **PASS** at 3.5 bar |
| L/R asymmetry | Right window darker | Symmetric pane glow | Acceptable at 3.5; v3 optional |

**Score: 4.0 / 5** (target **3.5**) — largest clear win vs v1; composition spill row unlocked.

**Action:** **KEEP** all v2 window/lighting constants. **FIX** none required for 3.5 ship. **REVERT** nothing.

---

## 2. Fog / haze

**Ref:** Thick blue-cyan particulate; depth falloff; shafts survive atmosphere.

| Cue | Ref | v2 capture | vs DA target |
|-----|-----|------------|--------------|
| Cool haze identity | Dominant atmospheric read | Cool cast between camera and back wall; shafts visible | **PASS** |
| Idle density | Perceptible at z≈7.2 | `0.046 × 0.92 = 0.042` (DA wanted **0.048** at ×1.0) | **PARTIAL** — ~12% under DA ceiling |
| Depth falloff | Back softer than mid-floor | ROI delta **42** lum (bar ≥ 8) | **PASS** (A); B notes inverted screen-ROI read |
| Upper-third uniformity | Dark posts/beams vs bright windows | `upper_third` `darkRatio` **0** — grey wash | **PARTIAL** — risks 4.0+ flattening |
| Shaft × fog coupling | Shafts survive stack | Implemented; shafts readable at idle | **PASS** |

**Score: 3.2 / 5** (target **3.2**) — met DA fog target; not ref-grade volumetric dust.

**Action:** **KEEP** base density lift + shaft coupling + color lerps. **FIX** optional idle multiplier **×0.85** trial if v3 props need local contrast. **REVERT** nothing.

---

## 3. Walls / beams

**Ref:** Stone/brick mass; readable beam edges; perimeter posts in silhouette.

| Cue | Ref | v2 capture | vs DA target |
|-----|-----|------------|--------------|
| Back wall response | Lit under window key | `MeshStandardMaterial`; center lum **82** | **PASS** — v1 blocker cleared |
| Ceiling beams | ≥1 edge above coil | `ceiling_beams` **0.297**; horizontals visible vs haze | **PASS** — MANIFEST beam gate |
| Fill bounce | Warm under cool key | Fill **0.48** @ `(-2.6, 2.0, 2.8)` | **PASS** |
| Beam geometry | Larger section, higher Y | `beamY` held; section **0.38×0.28** (DA wanted **9.15**, **0.42×0.32**) | **PARTIAL** — lum pass despite geometry shortfall |
| Brick / post texture | Victorian mass | Flat lit timber | Deferred 4.0+ |

**Score: 3.8 / 5** (target **3.0**) — exceeded; unlit-wall regression fully reversed.

**Action:** **KEEP** lit walls + fill + emissive beam edge. **FIX** beam Y/section only if lite-tier edges regress. **REVERT** nothing.

---

## 4. Props (foreground)

**Ref:** Dense crates, papers, rope in lower third; matte weathered wood.

| Cue | Ref | v2 capture | vs DA target |
|-----|-----|------------|--------------|
| Crate silhouettes | ≥2 in bottom 35% | Soft corner masses; automated prop peaks **0** | **FAIL** |
| ROI luminance | Shape peaks Δ ≥ 8 | `lower_left_prop` **0.129**, `lower_right_prop` **0.126** — flat means | **FAIL** — in lum band, no shape |
| Hero layout | Forward + scale ≥1.2 | `z 4.5–4.8`, scale **1.18–1.28**, rim lights **0.22** | **PARTIAL** — code landed, visual insufficient |
| Hero meshes | Open lid, stack, rope | 3 meshes at `(-3.5,4.4)` `(3.6,4.7)` | **PARTIAL** — too soft at VOID Z |
| Paper glint | Aged parchment catch | emissive **0.04** on hero papers | **NOT VISIBLE** at idle |

**Score: 2.5 / 5** (target **3.3**) — **primary ship blocker**; MANIFEST `≥2 peripheral crates` **FAIL**.

**Action:** **KEEP** layout direction, albedo lift, rim light wiring. **FIX** v3: prop contrast bump (rim **0.28+**, periphery scale **≥1.35**, dedicated warm fill on hero row), consider non-instanced box proxies with hard edges; **last resort** camera #6 smoke. **REVERT** nothing.

---

## 5. Floor integration

**Ref:** Continuous dark stone/wood; raised dais; window spill; no grid/checker.

| Cue | Ref | v2 capture | vs DA target |
|-----|-----|------------|--------------|
| Checker / moiré | None | Diamond grid eliminated vs v1 webgl; macro stone read | **PASS** (A); B notes faint residual |
| Mid-tone floor | Wood/stone dominates | `floor_mid` **0.157**; periphery **0.122** | **PASS** band |
| Dais lip | Two-step platform ring | Shader AO only (`WorkshopFloor.ts` untouched) | **PARTIAL** — acceptable at 3.5 |
| `slabSize` / grain | Low-freq macro only | `8.0`, `grainFine` removed, total grain **≤0.014** | **PASS** |
| Grid at idle | Off | `gridMix 0` | **PASS** |

**Score: 3.8 / 5** (target **3.5**) — unblocks MANIFEST `color` row.

**Action:** **KEEP** slab/grain/speckle pass. **FIX** optional speckle scale down if B-validated moiré persists on floor periphery. **REVERT** nothing.

---

## Designer A sign-off checklist

| Criterion | v1 post | **v2 post** |
|-----------|---------|-------------|
| Webgl: back wall + window glow readable | PARTIAL | **PASS** — back-wall lum **82** |
| No checker/tile floor or back-wall moiré at idle | FAIL | **PASS** |
| ≥ 2 foreground crate silhouettes in bottom 35% | FAIL | **FAIL** |
| Cool haze visible between camera and back wall | PARTIAL | **PASS** |
| Coil/torus read unchanged (lum ≥ 35) | PASS | **PASS** — lum **85** |
| Lite tier proportional reductions | NOT VERIFIED | **NOT VERIFIED** (desktop full only) |

**Checklist: 4 / 6 PASS** — props gate + lite tier outstanding.

---

## Fidelity A / B reconciliation (Designer A lens)

| Topic | Fidelity A | Fidelity B | Designer A ruling |
|-------|------------|------------|-------------------|
| Window spill | 4.0 PASS | 3.5 PASS | **Side with A** — lum + mullions landed |
| Floor de-grid | 4.0 PASS | 2.5 PARTIAL | **Side with A** — v1 diamond gone in webgl review |
| Props | 2.5 FAIL | 2.5 FAIL | **Agree FAIL** — ship blocker |
| Depth falloff | 3.5 PASS | 2.0 FAIL | **Split** — lum separation passes PLAN bar; B's inverted ROI is valid 4.0+ concern |
| Ceiling beams | 4.0 PASS | 2.5 PARTIAL | **Side with A** — silhouette visible at idle |
| **Composite** | **3.5** | **3.2** | **3.5** — A region model + visual webgl review |

---

## Top 3 remaining gaps (ranked)

1. **Foreground props not countable** — soft periphery masses; peak scan **0**; blocks workshop-env ship gate despite P0 code landing.
2. **Upper-third homogenization** — lit walls + window spill lift entire band (`darkRatio 0`); acceptable at 3.5, caps 4.0+ depth read.
3. **Lite tier + dais geometry unverified** — desktop full only; `RingGeometry` riser still deferred.

---

## v3 recommendations (if props gate still fails after contrast pass)

| Priority | Change | Regions | Rationale |
|----------|--------|---------|-----------|
| **P0** | Prop rim **0.22 → 0.28+**; hero scale **≥1.35**; 2–3 non-instanced box proxies with hard normals | Props | Close Δ ≥ 8 silhouette gap without camera move |
| **P0** | Re-capture + `probe-bands.mjs` — require prop peaks **≥ 2** | Verify | Ship gate evidence |
| **P1** | Fog idle multiplier trial **×0.85** | Fog | Restore upper-third darkRatio for depth |
| **P1** | `beamY` **9.15**, section **0.42×0.32** | Walls | DA card geometry not fully landed |
| **P2** | Camera #6 smoke `(0, 1.15, 7.6)` FOV **38** | Camera | Last resort — PLAN defers |
| **Defer 4.0+** | Volumetric god-rays, workbenches, multi-rope ceiling, brick texture, `RingGeometry` dais | — | Out of 3.5 scope |

---

## Capture artifacts

| File | Role |
|------|------|
| `click00-step-01-webgl.png` | DOM-off ship gate (Fidelity A harness) |
| `click00-step-01-full.png` | DOM-on context |
| `capture-step01-b-webgl.png` | DOM-off cross-check (Fidelity B harness) |
| `ref-step-01-intro-idle.jpg` | Local ref copy |
| `probe-b.json` | ROI luminance vs ref |
| `probe-bands.json` | Horizontal band scans + prop peak counts |

---

## Score

**step-01 composite: 3.5 / 5** (Designer A target **3.5** — **met**)

Workshop-env ship gate: **FAIL** (props row) — merge blocked until ≥2 countable periphery silhouettes in webgl capture.
