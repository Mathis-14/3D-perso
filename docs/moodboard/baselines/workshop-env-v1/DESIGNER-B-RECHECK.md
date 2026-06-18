# Designer B — Post-Implementation Recheck (workshop-env-v1)

**Date:** 2026-06-18  
**Reviewer:** B (independent)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**Pre baseline:** `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png`  
**Post captures:** `click00-step-01-webgl.png`, `click00-step-01-full.png` (this folder)  
**Capture:** 1440×900 desktop, click 0, `FIDELITY_URL=http://localhost:3000` (workspace uncommitted diff)  
**Designer A card:** `DESIGNER-A.md` (projected **3.5 / 5** post-tuning)

---

## Score

| MANIFEST row | Ref bar (3.5) | Pre (est.) | **Post (B)** | Δ vs pre |
|--------------|---------------|------------|--------------|----------|
| composition | Back wall + window glow; coil centered | 1.5 | **2.5** | +1.0 |
| geometry | Platform @ FLOOR_Y; torus read | 3.0 | **3.0** | — |
| color | Cool blue identity; wood/stone beats grid | 2.0 | **2.5** | +0.5 |
| camera | Workshop preset; crown placement | 2.5 | **2.5** | — |
| vfx | Grid/ring minimal | 4.0 | **4.0** | — |
| dom | Copy + orb legible | 4.5 | **4.5** | — |
| **Weighted step-01** | **3.5** | **~1.8** | **~2.7** | **+0.9** |

**Designer B verdict:** Meaningful lift on window wash and global cool tint, but **not** the 3.5 partial-pass Designer A projected. MANIFEST composition and color rows remain **FAIL** at the screenshot gate.

**Disagreement with Designer A score:** A estimated **~3.5** after this tuning pass. B scores **~2.7** (−0.8). Numeric PR21 thresholds now green; visual MANIFEST gates still red.

---

## Capture read vs step-01 ref

### `click00-step-01-webgl.png` (primary)

| Region | Ref (`step-01-intro-idle.jpg`) | Post capture | vs ref | vs pre (`head-post-hotfix` webgl) |
|--------|--------------------------------|--------------|--------|-----------------------------------|
| **Windows** | Tall grimy multi-pane industrial windows; cool wash fills upper third; spill on walls/floor | Blue-cyan emissive panes + faint vertical shafts; single crosshair mullions; no wall spill gradient | **Partial** — glow exists, not practical light story | **Improved** — top-band median lum 0.173 → **0.275**; window-L ROI 0.120 → **0.189** |
| **Fog / haze** | Thick cool particulate; crepuscular god-rays; periphery depth fade | Uniform cool grey atmosphere; shafts below perceptual god-ray threshold; no depth gradient on props | **Fail** — haze carrier missing | **Improved** — void-black ratio 0.183 → **0.138**; still not ref particulate |
| **Walls / beams** | Brick/stone texture, timber posts, readable ceiling beams | Back wall plane indistinguishable from fog; no beam edges in frame | **Fail** | **Marginal** — ceiling ROI 0.128 → **0.156** (passes B's 0.09 bar numerically; no edge read in screenshot) |
| **Props FG** | Dense crates, papers, rope in lower-third gutters | No distinct crate/paper/rope silhouettes; gutters brighter but homogeneous floor tone | **Fail** | **Marginal** — gutter median 0.092 → **0.127** (no shape separation) |
| **Floor** | Continuous dark stone/wood; raised dais; clutter on plane | Checkered/moiré grid still dominates peripheral read; procedural stone slightly brighter | **Fail** — MANIFEST grid rule | **Marginal** — floor-mid ROI 0.148; checker pattern still visible in `click00-step-01-webgl.png` |

### `click00-step-01-full.png`

DOM overlay unchanged and legible. Window tint and floor lift consistent with webgl pass. No additional environment readability from DOM-on capture.

---

## PR21 metrics (webgl, desktop click 0)

| Metric | Target (`pr21.json`) | Pre | Post | Screenshot truth |
|--------|----------------------|-----|------|------------------|
| `void-black-ratio-max` | ≤ 0.35 | 0.183 | **0.138** | PASS — but ref uses *lit* void, not empty black |
| `window-glow-luminance-min` | ≥ 0.12 | 0.173 (top band) | **0.275** | PASS — ref window-L swatch band ~0.24–0.29 (`img21-s01-window-l.json`); post **0.189** left ROI, still under ref peak |
| `prop-silhouette-count-min` | ≥ 4 | 0 | **0** | **FAIL** — gutters lack distinct blobs (ref crate-L ~0.074–0.165 separation) |
| `floor-stone-read-min` | ≥ 0.08 | 0.092 | **0.123** | PASS numerically — **FAIL** visually (checker beats stone) |

Designer B position unchanged: **JSON PASS without silhouette/shape read is not ship.**

---

## Disagreements with Designer A

| Topic | Designer A | Designer B recheck | Who's right on evidence |
|-------|------------|--------------------|-------------------------|
| **Post score** | **~3.5** weighted | **~2.7** weighted | **B** — `click00-step-01-webgl.png` fails composition (no back-wall plane, no props) and color (checker floor) |
| **Fog density direction** | Raise `FOG_BASE_DENSITY` to **0.048**; idle ×1.0 | Lower idle to **~0.027**; lights/shafts first | **Split** — A/PLAN path (0.044 × 0.95) lifted global luminance; ref *quality* (particulate rays, depth falloff) still absent. B's sequence warning validated: fog without lit geometry = grey homogenization |
| **Priority #2 "idle fog lift"** | Ranked #2 impact | Ranked #4; disagree on fog-first | **B** — window directionals + shafts (`WorkshopLighting.ts`, `WorkshopShell.ts`) account for most of the +0.9 gain; fog tick alone did not deliver haze read |
| **Shaft opacity** | **0.14** | **0.16–0.18** | **Leaning B** — at 0.14 (`click00-step-01-webgl.png`) shafts are faint blue columns, not ref god-rays; A's 0.14 meets code threshold, not moodboard |
| **Emissive idle** | **0.68** | **0.62** | **Leaning A** — impl landed **0.58**; windows still read as UI panels; A's higher emissive + A's 3×2 mullion (not built) would help pane identity |
| **Wall material** | Shader albedo ×1.18 + edge AO | `MeshStandardMaterial` or rim shader | **B** — only `grain * 1.18` shipped; backwall ROI 0.160 has luminance without plane/beam silhouette. Unlit wall shader remains blocker |
| **Props layout** | Hero z **4.2–5.4**, scale to **1.1**, 3 non-instanced heroes | z **4.6–5.4**, scale **1.15–1.30** | **B** — PLAN/A positions implemented; **zero** distinct silhouettes in `click00-step-01-webgl.png`. B's forward pull + scale still required; camera ticket #6 may be unavoidable |
| **Mullion grid 3×2** | Specified | Not in B card | **A** — still single cross in post capture; ref multi-pane identity missing |
| **Dais `RingGeometry`** | Specified | Not in B card | **A** — no riser lip in post capture; platform read flat |
| **Ambient/fill boost** | Ambient **0.092**, fill **0.48** | Not primary in B top-5 | **A** — shipped ambient **0.095**, fill **0.42** (PLAN not A); ceiling luminance improved but beams not visible |
| **Analyzer PASS = ship** | Implied by 3.5 projection | Screenshot gate overrides JSON | **B** — post metrics green, MANIFEST rows still fail |

### Agreements with Designer A

- **Window lighting budget** (directionals 0.78, tick base 0.82, shaft proxy) was the correct P0 — clearest win in `click00-step-01-webgl.png`.
- **Floor albedo + vignette** (`workshopMaterials.ts` ×0.54/×0.52, vignette 0.20) helped gutter luminance without washing the coil.
- **Idle `scene.background` lerp** (`Stage.ts` @ 0.12) reduced void-edge harshness vs pre capture.

---

## MANIFEST step-01 acceptance (screenshot gate)

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Coil centered ~38–48% height | **PASS** | `click00-step-01-webgl.png` |
| Workshop volume readable (back wall + window glow) | **PARTIAL** | Window glow **PASS**; back wall plane **FAIL** |
| Wood/stone floor dominates over neon grid | **FAIL** | Checker/moiré in `click00-step-01-webgl.png` |
| ≥2 peripheral crates / papers | **FAIL** | No separable silhouettes |
| ≥1 ceiling beam silhouette | **FAIL** | Ceiling lum up; no edge |
| Window cool spill on wall/floor | **PARTIAL** | Pane glow only; no spill gradient |
| Depth falloff (back wall foggier than mid-floor) | **FAIL** | Flat atmospheric grey |

---

## What would move B's score to 3.5

Ranked — incorporates A targets where B agrees, retains B disagreements where capture proved them:

1. **Shafts 0.16–0.18 + spill directional** (`WorkshopLighting.ts`) — god-ray proxy, not just pane emissive (`click00-step-01-webgl.png` upper band).
2. **Lit wall material** (`workshopMaterials.ts`) — `MeshStandardMaterial` or rim shader; `#3a3028` wood lift (B #3; A shader path insufficient).
3. **Props forward + scale** (`WorkshopProps.ts`) — B hero row z ≤5.0, scale ≥1.15; if still missing, file camera #6 (B warned; A deferred).
4. **Emissive 0.62–0.68 + 3×2 mullions** (`WorkshopShell.ts`) — A geometry A/B both want; not shipped.
5. **Fog inversion trial** — after (1–3), test B idle density **0.027** and lerp **0.38**; do not raise density if periphery stays flat (B disagrees with A's 0.048 target).

---

## Artifacts cited

| File | Role |
|------|------|
| `ref-step-01-intro-idle.jpg` | MANIFEST reference (copied) |
| `click00-step-01-webgl.png` | Primary ship-gate evidence |
| `click00-step-01-full.png` | DOM-on dual fidelity |
| `capture-head-post-hotfix-desktop-click00-step-01-webgl.png` | Pre-implementation baseline |

---

## Summary for parent agent

- **Designer B score: 2.7 / 5** vs step-01 ref (target 3.5).
- **Disagree with Designer A** on post score (−0.8), fog-first priority, and sufficiency of shader-only wall lift.
- **Agree with Designer A** on window lighting as P0 and floor albedo direction.
- **Block ship** until back-wall plane, prop silhouettes, and checker-free floor read land in a re-capture of `click00-step-01-webgl.png`.
