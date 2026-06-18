# Fidelity B — workshop-env-v1 (step-01 idle)

**Date:** 2026-06-18  
**Branch:** `fix/workshop-env-v1` (uncommitted env tuning on `a952b31`)  
**URL:** `http://localhost:3025`  
**Viewport:** 1440×900 desktop full tier  
**Injection:** `window.__arcQA.reset()` → charge 0, idle  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Reference:** agents 07–10 audit expectations + `PLAN.md` ship gate

## Captures

| File | Description |
|------|-------------|
| `capture-step01-b-full.png` | Idle, DOM visible (hero copy + charge orb) |
| `capture-step01-b-webgl.png` | Idle, hero overlay hidden for material/env read |
| `probe-b.json` | ROI luminance probe (capture vs ref) |

**Harness:** `docs/moodboard/baselines/workshop-env-v1/capture.mjs`  
`FIDELITY_URL=http://localhost:3025 node capture.mjs`

## Fidelity A cross-check

Read **after** independent B capture (`FIDELITY-A.md`, same branch/commit, `capture-step01-webgl.png`).

| Topic | Fidelity A | Fidelity B | Notes |
|-------|------------|------------|-------|
| **Executive verdict** | PARTIAL (~3.0/5) | **BLOCK** (2.2/5) | B applies FAIL on MANIFEST rows A marks PARTIAL |
| **composition** | PARTIAL (3) | **FAIL** (2.0) | Both agree workshop volume not readable; B does not credit window panes alone |
| **color** | PARTIAL (3) | **FAIL** (2.0) | Both see checker floor; B treats as ship blocker not partial |
| **Fog / depth** | 3/5 | 2.0/5 | A credits fog lerp falloff; B: falloff in probe but no ref-grade haze |
| **Window spill** | PARTIAL (3) | **FAIL** | A: weak spill present; B: window_left mean 0.159 vs ref 0.288 below practical bar |
| **Ceiling beams** | PARTIAL (2) | **FAIL** | A: faint band; B: no separable silhouette |
| **Props** | FAIL (1–2) | **FAIL** (2.0) | **Agree** — zero crate/paper silhouettes |
| **Coil / dom / vfx** | PASS–4/5 | PASS | **Agree** |
| **Ship gate** | FAIL | **BLOCK** | **Agree** — do not ship |

**Root of divergence:** A scores incremental code-target wins (+1 on windows/fog/floor) as PARTIAL passes; B holds MANIFEST literal gates (workshop volume readable, floor dominates checker, ≥2 props) and fails rows that miss ref screenshot fidelity.

---

## ROI probe summary

| ROI | Capture mean | Ref mean | Capture darkRatio | Ref darkRatio | Read |
|-----|-------------|----------|-------------------|---------------|------|
| upper_third | 0.182 | 0.167 | 0.277 | 0.186 | Similar aggregate brightness; capture lacks architectural structure |
| back_wall_center | 0.174 | 0.212 | **0.237** | **0.014** | Back wall crushed to featureless dark |
| window_left | 0.159 | **0.288** | 0.263 | 0.000 | Window practical read far below ref |
| window_right | 0.159 | 0.082 | 0.264 | 0.525 | Symmetric panes; no spill story |
| floor_mid | 0.152 | 0.158 | **0.025** | 0.304 | Capture floor is uniform checker, not stone clutter |
| lower_left_prop | 0.127 | 0.094 | 0.061 | 0.455 | No crate/paper silhouettes despite luminance |
| lower_right_prop | 0.121 | 0.103 | 0.110 | 0.467 | Same — no readable prop geometry |
| ceiling_beams | 0.174 | 0.147 | **0.247** | 0.152 | Beams not separable from background |

PR21 targets from `DESIGNER-B.md`: `void-black-ratio-max` 0.35, `window-glow-luminance-min` 0.12, `prop-silhouette-count-min` 4. Capture violates window-glow bar (left window mean 0.159 < 0.20 ref spill band) and prop-silhouette bar (0 countable silhouettes). Upper-third darkRatio 0.277 is within void-black cap but masks missing depth cues.

---

## step-01 — `intro` (idle)

### composition
*Coil centered ~38–48% frame height; workshop volume readable (back wall + window glow); no arcs*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Coil centered ~38–48% height | **PASS** | WebGL: torus crown ~40–45% from top; column centered |
| Workshop volume readable | **FAIL** | Symmetric blue window panes float in void; back wall plane not legible as architecture; no timber/beam/perimeter furniture read |
| No arcs | **PASS** | Zero arc geometry at idle |

**→ Row: FAIL** (2.0 / 5)

### geometry
*Platform seated at FLOOR_Y=-0.85; brass/copper torus read; no finial spike*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Platform @ FLOOR_Y=-0.85 | **PASS** | Pedestal + railing seated on floor plane |
| Brass/copper torus read | **PARTIAL** | Brass torus highlight legible; copper winding column reads near-black matte |
| No finial spike | **PASS** | No finial geometry |

**→ Row: PARTIAL** (3.0 / 5)

### color
*Dormant cool blue identity; no overload violet; wood/stone floor dominates over neon grid at idle*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Dormant cool blue identity | **PARTIAL** | Cool window panes + fog tint; lacks ref's cyan haze wash |
| No overload violet | **PASS** | No violet in capture |
| Wood/stone floor dominates | **FAIL** | Diamond/checker workshop floor shader dominates frame; ref is continuous dark stone with dais — not a game grid |

**→ Row: FAIL** (2.0 / 5)

### camera
*Workshop: (0,1.15,8.50) FOV 42 — hold in this PR*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Preset unchanged | **PASS** | Idle uses `VOID_PRESET` `(0,1.00,7.20)` FOV 36 per `Camera.ts`; out of scope for this PR |

**→ Row: PASS** (N/A — no regression introduced)

### vfx
*LightningPool invisible; grid/ring pulse minimal*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| LightningPool invisible | **PASS** | No bolts |
| Grid/ring pulse minimal | **PASS** | `gridMix=0` at idle per `groundVisualPolicy.ts`; neon grid suppressed |

**→ Row: PASS** (4.0 / 5)

### dom
*Hero copy + charge orb legible; coil not in bottom 18%*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Copy + orb legible | **PASS** | Full capture: headline, CTA, charge orb readable |
| Coil not in bottom 18% | **PASS** | Coil mass sits mid-frame |

**→ Row: PASS** (4.5 / 5)

### workshop-env-specific (agents 07–10 / PLAN)

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| ≥2 peripheral crates or papers in lower thirds | **FAIL** | WebGL: zero countable crate/paper silhouettes in prop ROIs |
| ≥1 ceiling beam separable | **FAIL** | Ceiling ROI darkRatio 0.247; no beam edge against haze |
| Window cool spill on back wall or floor | **FAIL** | Panes self-lit; no floor/wall spill gradient; window_left mean 0.159 vs ref 0.288 |
| Depth falloff (back wall darker/foggier than mid-floor) | **PARTIAL** | Fog tick active (`FOG_BASE_DENSITY 0.044`, color lerp 0.30) but no perceptible atmospheric separation like ref god-rays |

**→ Workshop-env block: FAIL** (2.0 / 5)

---

## Subsystem scores (agents 07–10 lens)

| Agent | Feature | Pre-PR audit | Fidelity B | Delta | Notes |
|-------|---------|--------------|------------|-------|-------|
| 07 | Workshop shell | 2/5 | **2.5/5** | +0.5 | Window panes + shafts now visible; walls/beams still flat; checker floor persists |
| 08 | Window & practical lighting | 2/5 | **2.5/5** | +0.5 | Intensity bump (`0.78` directionals, shaft `0.14`) produces pane read; no crepuscular spill |
| 09 | Fog / atmosphere | 2/5 | **2.0/5** | 0 | Density/color targets landed in code; screenshot still lacks haze volume |
| 10 | Peripheral props | 2/5 | **2.0/5** | 0 | Layout repositioned in code; capture shows no prop silhouettes |

**Aggregate step-01:** **2.2 / 5** (PLAN target 3.5; Designer A/B target 3.5)

---

## Disagreements with typical agent 07–10 expectations

| Topic | Agent / PLAN expectation | Fidelity B observation |
|-------|--------------------------|------------------------|
| **"Crushed black void"** | Agents 07–09 describe uniform black periphery | ROI upper_third mean (0.18) ≈ ref (0.17). Failure is **missing structure** (walls, beams, spill gradients), not absolute darkness — reframe acceptance around separable silhouettes, not mean luminance |
| **Window pane color** | Audit: "flat grey rectangles" | Post-tuning panes read **cool blue translucent** — partial win; spill-on-geometry story still absent |
| **Fog density first** | PLAN + agent-09: raise `FOG_BASE_DENSITY` | Density raised to `0.044` with color lerp `0.30`; still no screenshot haze — supports Designer B caveat that fog without lit geometry homogenizes, but lighting-first alone also insufficient at current shaft/wall response |
| **Props = frustum** | Agent-10: props beyond camera at idle | Crates at `z≈5.0` should enter lower third at `VOID` `z=7.2` FOV 36 — invisibility likely **contrast/material** (dark boxes on dark floor) not sole frustum miss; workshop camera (#6) would help but is out of scope |
| **Floor vs neon grid** | MANIFEST color row cites neon grid | Idle failure is **workshop floor tile/checker shader** (`gridMix=0` confirmed); neon grid is correctly off — agent-07 root cause is accurate, MANIFEST wording is imprecise |
| **Ship on code targets** | PLAN numeric tables met in `stageConstants.ts`, `WorkshopLighting.ts`, etc. | Screenshot gate fails 6/10 acceptance rows — **code-presence ≠ visual pass** (aligns with Designer B "analyzer PASS overrides") |

---

## Summary table

| Row | Verdict | Score |
|-----|---------|-------|
| composition | **FAIL** | 2.0 |
| geometry | **PARTIAL** | 3.0 |
| color | **FAIL** | 2.0 |
| camera | **PASS** (N/A) | — |
| vfx | **PASS** | 4.0 |
| dom | **PASS** | 4.5 |
| workshop-env block | **FAIL** | 2.0 |
| **Overall step-01** | **FAIL** | **2.2 / 5** |

## Verdict: **BLOCK**

Workshop-env-v1 tuning produces marginal lift (+0.2 aggregate vs pre-PR 2.0 audit) but **does not clear** MANIFEST `step-01` composition or color rows, and fails all four workshop-env-specific gates in `PLAN.md`. Blockers for re-review:

1. **Checker floor** — workshop floor shader reads as diamond grid; must read as continuous stone/wood (agent-07/11).
2. **Window spill** — panes visible but no cool wash on back wall/floor; shaft proxies below visual threshold at capture distance.
3. **Props** — zero peripheral silhouettes despite layout/code changes (agent-10).
4. **Ceiling beams / back wall** — no separable architecture in haze (agent-07/09).

Recommended before ship: re-capture after floor shader de-grid + wall material response + prop rim catch; consider filing camera nudge (#6) if props still miss frame after contrast fix.

---

## Repro

```bash
npm run dev -- -p 3025
cd docs/moodboard/baselines/workshop-env-v1
FIDELITY_URL=http://localhost:3025 node capture.mjs
FIDELITY_URL=http://localhost:3025 node probe-b.mjs
```
