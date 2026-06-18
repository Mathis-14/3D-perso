# Fidelity B — workshop-env-v2 (step-01 idle)

**Date:** 2026-06-18  
**Branch:** `fix/workshop-env-v2` @ `662576b`  
**URL:** `http://localhost:3025`  
**Viewport:** 1440×900 desktop full tier  
**Injection:** `window.__arcQA.reset()` → charge 0, idle  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Reference:** `PLAN.md` ship gate + Designer B v2 card (`DESIGNER-B.md`)

## Captures

| File | Description |
|------|-------------|
| `capture-step01-b-full.png` | Idle, DOM visible (hero copy + charge orb) |
| `capture-step01-b-webgl.png` | Idle, overlay hidden for material/env read |
| `click00-step-01-webgl.png` | Standard harness cross-check (matches B webgl after harness fix) |
| `probe-b.json` | ROI luminance probe (capture vs ref) |
| `probe-bands.json` | Horizontal pixel-band scans + prop peak counts |

**Harness:**

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01-b.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/probe-b.mjs
node docs/moodboard/baselines/workshop-env-v2/probe-bands.mjs
```

**Note:** First B capture pass used a single-page DOM-hide flow and produced a black webgl frame; harness was corrected to reload per mode (same pattern as `capture-step01.mjs`). All scores below use the corrected `capture-step01-b-webgl.png`.

---

## Fidelity A cross-check

`FIDELITY-A.md` not present at assessment time — B scored independently. Expected A divergence: A will likely credit incremental PLAN wins (lit walls, window lum, mullions) as **PARTIAL→PASS** on composition/color and call **PARTIAL SHIP** near **3.5/5**. B holds stricter silhouette and depth-falloff bars below.

| Topic | Expected A | Fidelity B | Notes |
|-------|------------|------------|-------|
| Window spill | PASS / 4 | **PASS / 3.5** | Lum bars cleared; spill is symmetric pane glow, not ref asymmetry |
| Lit walls / back plane | PASS / 4 | **PARTIAL / 3** | Back wall readable; upper third homogenized (darkRatio → 0) |
| Floor de-grid | PARTIAL / 3.5 | **PARTIAL / 2.5** | Checker/moiré residual still visible at 1440×900 |
| Props | PARTIAL / 3 | **FAIL / 2.5** | Soft masses only; peak scan = 0 separable boxes |
| Ceiling beams | PARTIAL / 3 | **PARTIAL / 2.5** | Faint horizontals; lum pass, edge pass marginal |
| Depth falloff | PARTIAL / 3 | **FAIL / 2** | Literal PLAN probe direction wrong; grey wash vs ref haze |
| **Composite** | ~3.5 PARTIAL SHIP | **3.2/5 BLOCK** | Below **3.5** gate; 2+ workshop-env rows fail B bar |

---

## ROI probe summary

Luminance mean on 0–1 scale (×255 ≈ 8-bit lum). Ref from `step-01-intro-idle.jpg`.

| ROI | v2 capture | v1 B capture | Ref | v2 PLAN bar | Read |
|-----|-----------|--------------|-----|-------------|------|
| upper_third | **0.3031** | 0.1823 | 0.1673 | — | Much brighter; structure now window-driven, not void |
| back_wall_center | **0.3228** | 0.1742 | 0.2122 | ≥ 0.204 (52) | **PASS** lum; darkRatio **0** vs v1 **0.237** — lit wall landed |
| window_left | **0.3167** | 0.1594 | 0.2882 | ≥ 0.204 (52) | **PASS** — near ref band |
| window_right | **0.3162** | 0.1593 | 0.0823 | ≥ 0.204 (52) | **PASS** lum; lost ref L/R asymmetry |
| floor_mid | 0.1574 | 0.1519 | 0.1580 | 0.12–0.18 | **PASS** band |
| floor_left_periphery | **0.1221** | — | 0.0761 | ≥ 0.110 (28) | **PASS** periphery lum |
| lower_left_prop | 0.1292 | 0.1272 | 0.0938 | 0.125–0.157 (32–40) | Lum in band; **no crisp silhouettes** |
| lower_right_prop | 0.1256 | 0.1210 | 0.1027 | 0.125–0.157 (32–40) | Same |
| ceiling_beams | **0.2969** | 0.1739 | 0.1466 | ≥ 0.188 (48) | **PASS** lum; edge separability **PARTIAL** |

**Δ vs v1 B:** window_left **+99%**, back_wall **+85%**, ceiling **+71%** — largest wins match PLAN P0 targets (lit walls + spill + emissive bump).

---

## Pixel band samples (`probe-bands.json`)

Horizontal scans at fixed Y (1440×900 webgl capture):

| Band | Y | min | max | mean | Δ (max−min) | Gate / read |
|------|---|-----|-----|------|-------------|-------------|
| **lower_left_prop** | 648 | 0.073 | 0.210 | 0.141 | **0.137** | Δ ≥ 0.08 (**PASS**); peaks @ threshold 0.04 = **0** |
| **lower_right_prop** | 648 | 0.085 | 0.218 | 0.145 | **0.133** | Same — contrast without separable peaks |
| **floor_mid** | 738 | 0.075 | 0.173 | 0.126 | 0.099 | Macro variation OK; **fine checker** still visible visually |
| **ceiling_beams** | 108 | 0.198 | 0.489 | 0.316 | **0.291** | Beam/window contrast present; edges soft in capture |

**Prop peak count (automated):** lower_left **0**, lower_right **0**, total **0** (Designer B `prop-silhouette-count-min` **4** → **FAIL**). Visual review: **~3–4 soft box masses** at LL/LR — above PLAN “≥2 peaks” only if credited loosely; B does not count without edge-separated peaks.

**Depth note:** ROI `back_wall_center` (0.323) **brighter** than `floor_mid` (0.157) — inverted vs PLAN “back ≥ 8 lum darker than mid-floor” when sampled as screen ROIs. Atmospheric depth exists floor→window but not ref-grade falloff.

---

## step-01 — `intro` (idle)

### composition
*Coil centered ~38–48% frame height; workshop volume readable (back wall + window glow); no arcs*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Coil centered ~38–48% height | **PASS** | Torus crown ~40–45% from top |
| Workshop volume readable | **PARTIAL** | 3×2 windows + lit back plane readable; peripheral props soft; no Victorian lab density |
| No arcs | **PASS** | Zero arc geometry |

**→ Row: PARTIAL** (3.5 / 5)

### geometry
*Platform seated at FLOOR_Y=-0.85; brass/copper torus read; no finial spike*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Platform @ FLOOR_Y=-0.85 | **PASS** | Pedestal seated on floor plane |
| Brass/copper torus read | **PARTIAL** | Brass torus legible; copper column near-black |
| No finial spike | **PASS** | — |

**→ Row: PARTIAL** (3.0 / 5)

### color
*Dormant cool blue identity; no overload violet; wood/stone floor dominates over neon grid at idle*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Dormant cool blue identity | **PASS** | Cool window panes + fog tint; stronger than v1 |
| No overload violet | **PASS** | — |
| Wood/stone floor dominates | **PARTIAL** | Checker/moiré **reduced** but still readable on floor periphery; not ref continuous stone |

**→ Row: PARTIAL** (2.5 / 5)

### camera
*VOID (0, 1.00, 7.20) FOV 36 — unchanged*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Preset unchanged | **PASS** | No `Camera.ts` diff in v2 scope |

**→ Row: PASS** (N/A — no regression)

### vfx
*LightningPool invisible; grid/ring pulse minimal*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| LightningPool invisible | **PASS** | — |
| Grid/ring pulse minimal | **PASS** | `gridMix=0` at idle |

**→ Row: PASS** (4.0 / 5)

### dom
*Hero copy + charge orb legible; coil not in bottom 18%*

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Copy + orb legible | **PASS** | `capture-step01-b-full.png` |
| Coil not in bottom 18% | **PASS** | Coil mid-frame |

**→ Row: PASS** (4.5 / 5)

### workshop-env-specific (`PLAN.md` gates)

| Gate | v1 B | v2 B | Evidence |
|------|------|------|----------|
| ≥2 peripheral crates or papers | **FAIL** | **PARTIAL** | ~3–4 soft masses visually; automated peaks **0**; not ref-countable |
| ≥1 ceiling beam silhouette | **FAIL** | **PARTIAL** | Ceiling band Δ **0.29**; faint horizontals vs haze |
| Window cool spill on back wall or floor | **FAIL** | **PASS** | window_left **0.317**; back_wall lit; shafts visible |
| Depth falloff (back darker/foggier than mid-floor) | **PARTIAL** | **FAIL** | Upper third uniform bright wash (darkRatio **0**); ROI depth inverted |

**→ Workshop-env block: PARTIAL** (2.5 / 5) — **2 of 4 gates fail B bar** (props strict, depth)

---

## Subsystem scores (agents 07–10 lens)

| Agent | Feature | v1 B | v2 B | Δ | Notes |
|-------|---------|------|------|---|-------|
| 07 | Workshop shell | 2.5/5 | **3.5/5** | +1.0 | Lit walls + 3×2 mullions; checker floor persists |
| 08 | Window & practical lighting | 2.5/5 | **3.5/5** | +1.0 | Spill lum bars met; symmetric vs ref |
| 09 | Fog / atmosphere | 2.0/5 | **2.5/5** | +0.5 | Less void-black; homogenized upper third |
| 10 | Peripheral props | 2.0/5 | **2.5/5** | +0.5 | Forward layout + rim help marginally; silhouettes still fail strict count |

**Aggregate step-01:** **3.2 / 5** (PLAN target **3.5**; Designer B target **3.5**)

---

## Summary table

| Row | Verdict | Score |
|-----|---------|-------|
| composition | **PARTIAL** | 3.5 |
| geometry | **PARTIAL** | 3.0 |
| color | **PARTIAL** | 2.5 |
| camera | **PASS** (N/A) | — |
| vfx | **PASS** | 4.0 |
| dom | **PASS** | 4.5 |
| workshop-env block | **PARTIAL** | 2.5 |
| **Overall step-01** | **PARTIAL** | **3.2 / 5** |

## Verdict: **BLOCK**

v2 is a **material step up** from v1 B (**2.2 → 3.2**, +1.0) — lit walls, window luminance, and back-plane read land in capture. Does **not** clear the **3.5/5** composite gate or full workshop-env PASS set:

1. **Floor checker/moiré** — reduced but still visible; MANIFEST color row not fully met.
2. **Props** — soft peripheral masses; fail Designer B silhouette count and strict PLAN “separable peaks.”
3. **Depth falloff** — grey upper wash; not ref atmospheric separation.
4. **Ceiling beams** — lum pass only; edges remain marginal.

**Re-review after:** second floor freq pass (slab/macro only), prop contrast bump or hero mesh scale, fog multiplier trial per PLAN fallback (`× 0.85`) if periphery stays homogenized. Camera nudge (#6) remains last resort.

---

## Repro

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01-b.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/probe-b.mjs
node docs/moodboard/baselines/workshop-env-v2/probe-bands.mjs
```
