# Designer B — Post-Implementation Recheck (workshop-env-v2)

**Date:** 2026-06-18  
**Reviewer:** Designer B (independent recheck)  
**Branch:** `fix/workshop-env-v2` @ `662576b`  
**Pre-ship card:** `DESIGNER-B.md` (v1 post **2.7 / 5**, v2 target **3.5 / 5**)  
**Cross-checks:** `FIDELITY-A.md` (**3.5/5**), `FIDELITY-B.md` (**3.2/5**)  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Captures reviewed:** `capture-step01-b-webgl.png`, `capture-step01-b-full.png`, `click00-step-01-webgl.png`, `ref-step-01-intro-idle.jpg`  
**Probes:** `probe-b.json`, `probe-bands.json`

---

## Executive verdict

v2 is a **clear material step up** from v1 B post (**2.7 → 3.1**, **+0.4**). Lit walls, 3×2 mullions, window spill, and floor de-grid land in capture — the workshop volume is finally readable behind the coil. **Ship gate: FAIL.** Implementation cleared PLAN code gates and Fidelity A’s composite bar, but **does not meet Designer B sign-off**: props remain soft masses without edge-separated silhouettes, fog density landed above B’s inversion target (homogenized upper third), and floor read stops at “reduced moiré” not “continuous stone.”

| Lens | Composite | Ship |
|------|----------:|------|
| Fidelity A (six regions) | **3.5 / 5** | FAIL (props row) |
| Fidelity B (manifest rows) | **3.2 / 5** | BLOCK |
| **Designer B recheck (five regions)** | **3.1 / 5** | **FAIL** |

**Recommendation:** **Do not merge** for hero visual ship. Re-run props contrast pass (hero mesh scale or camera #6 smoke) and fog trial at B density (`×0.78` idle) before second recheck.

---

## Implementation vs Designer B card

Implementation followed **`PLAN.md`** (A-leaning merge), not pure Designer B numerics. Material wins still align with B P0 intent; divergence explains depth/fog miss.

| Parameter | Designer B v2 | Landed (PLAN/code) | Impact on B score |
|-----------|---------------|--------------------|-------------------|
| Idle fog effective | `0.030` (`×0.78`) | **`0.042`** (`0.046 × 0.92`) | Upper third homogenized; depth bar fails |
| Floor `slabSize` | `8.5` | **`8.0`** | Moiré mostly killed; marginal vs B bar |
| Hero prop Z | `3.8–4.6` | **`4.4–4.8`** | Props still outside strong frustum read |
| Hero scale | `1.22–1.28` | **`1.15–1.28`** (mixed) | Silhouettes too soft at VOID Z |
| Spill directional | `0.30` (new) | **Not added** — window directionals `0.88` | Spill story = pane glow + lit wall, not floor gradient |
| Shaft opacity | `0.18` | **`0.17`** | Near target; shafts visible |
| Wall path | `MeshStandardMaterial` | **`MeshStandardMaterial`** ✓ | Primary B P0 landed |

---

## Sign-off checklist (`DESIGNER-B.md`)

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Back wall plane + ≥2 beam edges in webgl | **PARTIAL** | Lit back plane readable in `capture-step01-b-webgl.png`; faint ceiling horizontals — `ceiling_row` Δ **0.29**, edges soft vs haze |
| No checker/tile/moiré floor @ 1440×900 | **PARTIAL** | Diamond grid gone vs v1; macro slab variation + fine grain still readable at periphery (`floor_mid_row` Δ **0.10**) |
| ≥4 foreground prop silhouettes (bottom 35%) | **FAIL** | `propPeaks.total` **0**; visual ~3–4 soft masses, no edge-separated boxes |
| Window cool spill on back wall (not pane-only) | **PASS** | `window_left` **0.317**; `back_wall_center` **0.323**; 3×2 panes + lit wall response |
| Coil/torus read unchanged (no washout) | **PASS** | Torus crown ~12% from top; brass band legible; DOM + webgl agree |
| Re-capture in `workshop-env-v2/` | **PASS** | `click00-step-01-webgl.png`, `capture-step01-b-*.png` on disk |
| Lite tier proportional reductions | **NOT VERIFIED** | No lite capture in baseline folder |

**Checklist: 2 PASS, 2 PARTIAL, 1 FAIL, 1 unverified** → **FAIL**

---

## Per-region scores (Designer B lens)

Baseline: v1 B post **2.7** composite; v2 card target **3.5** per region where listed.

| Region | v1 B | B target | **v2 recheck** | Δ vs v1 | vs target | Evidence |
|--------|-----:|---------:|---------------:|--------:|----------:|----------|
| **Windows** | 2.5 | 3.5 | **3.5** | +1.0 | met | `window_left` **0.317** (bar ≥0.24); cool spill on back wall; symmetric L/R vs ref asymmetry |
| **Fog / haze** | 2.0 | 3.0 | **2.5** | +0.5 | −0.5 | `upper_third` darkRatio **0**; bright wash, not ref volumetric falloff; ROI depth inverted (wall brighter than floor) |
| **Walls / beams** | 1.5 | 3.0 | **3.0** | +1.5 | met | Lit `MeshStandardMaterial`; `ceiling_beams` **0.297** (bar ≥0.188); ≥1 beam edge detectable, not brick-grade |
| **Props FG** | 1.0 | 3.5 | **2.5** | +1.5 | −1.0 | Corner Δlum **≥0.13** PASS; automated peaks **0**; no countable crate silhouettes |
| **Floor** | 1.5 | 3.5 | **3.0** | +1.5 | −0.5 | `floor_mid` **0.157** in band; moiré eliminated vs v1; not ref continuous stone/wood |

**Five-region composite (mean):** **3.1 / 5** (target **3.5** — **miss by 0.4**)

---

## MANIFEST `step-01` rows

| Row | v2 B recheck | Score | Notes |
|-----|--------------|------:|-------|
| **composition** | PARTIAL | 3.5 | Coil centered; workshop volume readable ✓; periphery sparse vs ref clutter |
| **geometry** | PARTIAL | 3.0 | Platform seated ✓; brass torus ✓; copper column near-black |
| **color** | PARTIAL | 3.0 | Cool blue identity ✓; floor dominates over grid ✓; fine floor grain residual |
| **camera** | PASS | — | VOID preset held; torus crown 12% (workshop 55–63% deferred #6) |
| **vfx** | PASS | 4.0 | LightningPool inactive; grid minimal |
| **dom** | PASS | 4.5 | Copy + orb legible; coil above bottom 18% |

### workshop-env-specific (`PLAN.md`)

| Gate | v1 B | v2 recheck | Evidence |
|------|------|------------|----------|
| ≥2 peripheral crates or papers | FAIL | **PARTIAL** | Soft masses present; strict peak count **0** |
| ≥1 ceiling beam silhouette | FAIL | **PARTIAL** | Lum + Δ pass; edge separability marginal |
| Window cool spill on wall/floor | FAIL | **PASS** | Window + back_wall lum bars cleared |
| Atmospheric depth falloff | PARTIAL | **FAIL** | Grey upper wash; not ref haze separation |

**Workshop-env block:** **PARTIAL (2.5 / 5)** — 1 PASS, 2 PARTIAL, 1 FAIL

---

## Visual read (capture comparison)

### What landed

1. **Lit architecture** — Back wall plane and window band are no longer void-black (`back_wall_center` +85% vs v1 B). Primary B P0 (`MeshStandardMaterial` swap) succeeded.
2. **Window story** — 3×2 mullion grid legible; cool pane identity strong; spill reads on wall surface, not emissive-only UI panels.
3. **Floor de-grid** — Diamond checker from v1 is gone in both `click00-step-01-webgl.png` and `capture-step01-b-webgl.png`. Largest perceptual win after walls.
4. **Coil guardrail** — Torus brass read preserved; no washout from window budget increase.
5. **DOM integration** — `capture-step01-b-full.png` shows hero copy + charge orb over readable environment without composition clash.

### What still misses ref / B bar

1. **Props** — Ref shows countable crates, papers, rope in lower thirds with strong darkRatio (**0.45–0.53**). v2 periphery ROIs average **0.13** with darkRatio **~0.03** — luminance in band but **no shape language**. Rim lights and forward layout helped marginally; VOID frustum + soft edges block B’s ≥4 silhouette gate.
2. **Atmosphere** — Ref has volumetric dust, god-rays, and darker periphery. v2 upper third is uniformly bright (`darkRatio 0` on windows/back wall/ceiling). PLAN fog `×0.92` overshot B’s `×0.78` inversion — depth reads as grey wash, not layered haze.
3. **Victorian lab density** — Volume readable; clutter density ~15% of ref. Acceptable at **3.1** bar; blocks **3.5+** without dressing pass.
4. **Floor finish** — Continuous enough for MANIFEST partial; ref stone patina and peripheral darkness absent.

---

## Probe summary

| ROI | v2 capture | Ref | B gate | Verdict |
|-----|-----------|-----|--------|---------|
| `window_left` | 0.317 | 0.288 | ≥ 0.24 | **PASS** |
| `back_wall_center` | 0.323 | 0.212 | gradient ≥ 0.05 L→C | **PARTIAL** (lit, not gradient) |
| `ceiling_beams` | 0.297 | 0.147 | ≥ 0.188 | **PASS** lum |
| `floor_mid` | 0.157 | 0.158 | 0.12–0.18 | **PASS** |
| `lower_left_prop` | 0.129 | 0.094 | silhouettes ≥ 4 | **FAIL** shape |
| `lower_right_prop` | 0.126 | 0.103 | silhouettes ≥ 4 | **FAIL** shape |
| `propPeaks.total` | **0** | — | ≥ 4 | **FAIL** |

Depth note (`probe-bands.json`): `back_wall_center` − `floor_mid` = **42** lum (8-bit) — separation exists but driven by window glow inclusion, not atmospheric falloff.

---

## Fidelity A / B reconciliation (B position)

| Topic | Fidelity A | Fidelity B | **B recheck** |
|-------|------------|------------|---------------|
| Composite | 3.5 PASS target | 3.2 BLOCK | **3.1 FAIL** |
| Floor | 4.0 (moiré gone) | 2.5 (residual) | **3.0** (split — macro win, micro grain remains) |
| Props | 2.5 (faint hints) | 2.5 (peaks 0) | **2.5** (agree — layout ≠ silhouette) |
| Depth | 4.0 (lum separation) | 2.0 (inverted ROI) | **2.5** (lum Δ real; not ref-grade haze) |
| Ship | FAIL (props) | BLOCK | **FAIL** |

A credits lum-bar wins generously; B holds shape and atmosphere bars. Recheck sides with B on props and depth; splits floor difference (A’s “eliminated” vs B’s “residual”).

---

## Recommended next (B priority)

| Priority | Action | Rationale |
|----------|--------|-----------|
| **P0** | Hero non-instanced crate meshes or scale **≥1.35** at **z 3.8–4.2** | Only path to ≥4 silhouettes without camera |
| **P0** | Fog idle trial **`×0.78`** per B card (`~0.030` effective) | Recover upper-third darkRatio and depth cue |
| **P1** | Second floor pass: `slabSize 8.5`, speckle **`0.010`** | Close B floor gap to 3.5 |
| **P1** | Add spill `DirectionalLight` **`0.30`** at `(0, 2.8, -5.5)` | Floor/wall gradient vs pane self-glow |
| **P2** | Camera #6 smoke **Z 7.65** FOV **38** if props still miss | Last resort per B card |

Re-capture after P0; second B recheck requires **≥4 prop peaks** or equivalent visual count with edge separation.

---

## Summary

| Item | Result |
|------|--------|
| **Composite (Designer B five regions)** | **3.1 / 5** |
| **vs v1 B post (2.7)** | **+0.4** |
| **vs B target (3.5)** | **−0.4** |
| **Sign-off checklist** | **FAIL** (props + floor partial) |
| **Ship recommendation** | **FAIL — do not merge** |

v2 proved the lighting-first thesis (lit walls + window spill before fog raise). Remaining blockers are **shape** (props) and **atmosphere** (fog density + depth), not missing code scope. Code gates SHIP; visual ship gate does not.
