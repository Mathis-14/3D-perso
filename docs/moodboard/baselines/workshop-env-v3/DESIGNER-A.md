# Designer A — Workshop Environment v3 Tuning Card

**Baseline:** `workshop-env-v3` (inherits `workshop-env-v2` @ composite **3.5 / 5**, props gate **FAIL**)  
**Frame:** `step-01`  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**v2 captures:** `docs/moodboard/baselines/workshop-env-v2/click00-step-01-webgl.png`  
**v2 recheck:** `docs/moodboard/baselines/workshop-env-v2/DESIGNER-A-RECHECK.md`  
**Camera preset:** Void idle `(0, 1.15, 7.2)` FOV 42 — **unchanged** (camera smoke deferred to P2)  
**Score target:** **3.7 / 5** composite; **workshop-env props gate PASS**  
**Sources:** `workshop-env-v2/REPORT.md`, `DESIGNER-A-RECHECK.md`, `FIDELITY-A.md`, `FIDELITY-B.md`, `probe-bands.json`, `WorkshopProps.ts`, `WorkshopLighting.ts`, `Stage.ts`, `stageConstants.ts`

---

## Executive summary

v2 closed four of five region targets and met the **3.5** composite bar. The **sole ship blocker** is foreground props: luminance rose to **32–33** but `probe-bands` reports **0** separable silhouette peaks at VOID `Z=7.2`. Instanced crates, rim lights, and hero meshes added mass without hard-edged, countable box reads.

v3 is a **narrow contrast pass** — props silhouettes first, fog idle **×0.85** trial second. No window, wall, floor, or camera regressions.

| Region | v2 post | v3 target | Est. lift |
|--------|--------:|----------:|----------:|
| Props FG | 2.5 | **3.3** | **+0.8** |
| Fog / haze | 3.2 | **3.3** | +0.1 |
| Windows | 4.0 | 4.0 | 0 (KEEP) |
| Walls / beams | 3.8 | 3.8 | 0 (KEEP) |
| Floor | 3.8 | 3.8 | 0 (KEEP) |
| **Composite** | **3.5** | **3.7** | **+0.2** |

**Coil guardrail:** `coilTorus` lum **85** (bar ≥ **35**); no prop/fog budget that washes torus crown or emissive band.

**Ship gate:** `propPeaks.total` **≥ 2** in `probe-bands.json`; MANIFEST `≥2 peripheral crates` row **FAIL → PASS**.

---

## v2 disposition (KEEP / FIX / REVERT)

| Region | KEEP (do not regress) | FIX (v3 scope) | REVERT |
|--------|----------------------|----------------|--------|
| **Windows** | Emissive **0.66**, 3×2 mullions, directional **0.88**, point **0.52 / range 16**, shaft opacity **0.17**, window ROI lum **65–81** | — | — |
| **Walls / beams** | `MeshStandardMaterial` walls `#3a3028`, fill **0.48** @ `y 2.0`, beam emissive edge, ceiling beam lum **75** | — | — |
| **Floor** | `grainFine` removed, `slabSize` **8.0**, grain budget **≤0.014**, wood/stone mult **0.56/0.54** | — | — |
| **Fog / haze** | `FOG_BASE_DENSITY` **0.046**, fog color lerp **0.34**, bg lerp **0.14**, shaft×fog coupling | Idle multiplier **×0.92 → ×0.85** | — |
| **Props** | Hero band `z 4.5–4.8`, albedo `#5a4838`, layout direction, rim light wiring | **P0:** contrast bump, scale **≥1.35**, hard-edged proxies, rim **0.28+** | — |

**Nothing to REVERT** — v2 env lift is directionally correct; v3 adds silhouette edge, not new geometry classes.

---

## Priority order

| Priority | Region | Change cluster | Ship gate unlocked |
|----------|--------|----------------|-------------------|
| **P0** | Props | Rim **0.30**, scale **≥1.35**, 3 hard-edged box proxies, emissive/env bump, forward pull | MANIFEST `≥2 peripheral crates`; `propPeaks.total ≥ 2` |
| **P0** | Verify | Re-capture webgl + `probe-bands.mjs` | Evidence for merge |
| **P1** | Fog | Idle multiplier **×0.85** (effective **0.0391**) | B depth-falloff bar; upper-third `darkRatio` recovery |
| **P2** | Camera | Preset `(0, 1.15, 7.6)` FOV **38** | Last resort if P0 peaks still **0** |
| **Defer** | Walls, floor, volumetrics | `beamY` **9.15**, `RingGeometry` dais, god-rays, workbenches | 4.0+ bar |

---

## Region tuning card

### 1. Props (foreground) — **P0**

**Ref:** Dense crates, papers, rope in lower third; matte weathered wood; ≥2 separable box silhouettes in bottom **35%**.

**v2 failure diagnosis:** Instanced `BoxGeometry(0.6, 0.5, 0.6)` at scale **1.18–1.28** subtends **&lt;12 px** edge at VOID distance; soft `MeshStandardMaterial` + shared instance matrix blurs corners; rim **0.22** lifts mean lum (**32–33**) without local peaks above `probe-bands` threshold **0.04**.

| Parameter | File | v2 landed | **v3 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| Prop rim `PointLight` intensity (idle) | `WorkshopLighting.ts` | `0.22` | **`0.30`** | Recheck bar **0.28+**; asymmetric spill OK |
| Prop rim range | same | `5.5` | **`6.5`** | Cover widened periphery `|x| ≤ 5.0` |
| Prop rim position (L) | same | `(-3.2, 1.6, 4.4)` | **`(-3.4, 1.75, 4.15)`** | Closer to hero row, higher catch |
| Prop rim position (R) | same | `(3.2, 1.6, 4.4)` | **`(3.4, 1.75, 4.15)`** | Mirror |
| Prop rim fade start | same tick | `signal / 0.15` | **hold** | Idle-only rim preserved |
| Crate `emissiveIntensity` | `WorkshopProps.ts` | `0.08` | **`0.12`** | Window-edge separation without bloom wash |
| Crate `envMapIntensity` | same | `0.48` | **`0.52`** | Specular corner catch |
| Crate albedo | same | `#5a4838` | **`#5a4838`** (KEEP) | Already landed |
| Paper `emissiveIntensity` | same | `0.04` | **`0.06`** | Secondary silhouette cue on hero indices 0–5 |
| Hero instanced scale floor | same `FULL_CRATE_LAYOUT` | `1.18` min | **`1.35` min** on indices **0, 1, 8, 9, 10, 11** | Screen-space edge ≥ **14 px** at scan row y≈648 |
| Hero instanced `z` band | same | `4.5–4.8` | **`4.2–4.6`** | +0.3 m toward camera |
| Hero instanced `|x|` (periphery) | same | `3.4–4.2` | **`3.5–4.8`** | Occupy LL/LR scan bands (x &lt; 33% / x &gt; 67%) |
| Non-instanced proxy count | same | `2` | **`3`** | Hard-edged silhouettes independent of instance batching |
| Proxy material | same | shared `crateMaterial` | **`flatShading: true`** on proxy-only material clone | Hard normals → peak-friendly edges |
| Proxy scale | same | `1.15` | **`1.38`** | Above instanced floor; visible above floor noise |
| Proxy geometry | same | `BoxGeometry(0.6, 0.5, 0.6)` | **`BoxGeometry(0.65, 0.55, 0.65)`** | Slightly chunkier read |
| Proxy placements (full tier) | same | 2 at `(-3.5,4.4)`, `(3.6,4.7)` | **see layout patch below** | Spread across both periphery bands |

**Hero instanced layout patch (indices 0, 1, 8, 9, 10, 11 only):**

```
{ x: -3.4, z: 4.2, scale: 1.38, rotY: 0.35 }   // index 0
{ x:  3.4, z: 4.2, scale: 1.35, rotY: -0.45 }  // index 1
{ x: -3.9, z: 4.5, scale: 1.36, rotY: 0.55 }  // index 8
{ x:  3.9, z: 4.5, scale: 1.38, rotY: -0.65 }  // index 9
{ x: -4.6, z: 4.6, scale: 1.35, rotY: 0.40 }  // index 10 — deep LL
{ x:  4.6, z: 4.6, scale: 1.35, rotY: -0.50 } // index 11 — deep LR
```

**Non-instanced proxy layout (full tier only):**

```
{ x: -4.4, z: 4.35, scale: 1.38, rotY: 0.50, tiltX: 0.08 }  // LL anchor
{ x:  4.5, z: 4.40, scale: 1.38, rotY: -0.60, tiltX: 0.15 } // LR anchor
{ x: -3.2, z: 4.25, scale: 1.35, rotY: 0.30, tiltX: 0.00 }  // mid-left stack
```

**Lite tier (proportional):** 4 crates, scale floor **`1.28`**, rim **`0.30 × 0.65`**, **no** non-instanced proxies (per v2 convention).

**Acceptance cues (automated + visual):**

| Probe | v2 | **v3 bar** |
|-------|-----|------------|
| `propPeaks.lower_left` | **0** | **≥ 1** |
| `propPeaks.lower_right` | **0** | **≥ 1** |
| `propPeaks.total` | **0** | **≥ 2** |
| `lower_left_row.delta` | **0.137** | **≥ 0.14** with peaks, not floor noise |
| `lower_right_row.delta` | **0.133** | **≥ 0.14** |
| ROI mean lum LL/LR | **32–33** | **34–42** with **≥ 2** local maxima |
| Peak threshold | `0.04` | **hold `0.04`** (harness unchanged) |
| Edge contrast vs floor | not met | adjacent floor lum Δ **≥ 8** (8-bit) at peak columns |

**Expected lift:** **2.5 → 3.3** (+0.8) — unblocks workshop-env ship gate if peaks land.

---

### 2. Fog / haze — **P1 trial**

**Ref:** Thick blue-cyan particulate; depth falloff; upper third retains beam/window separation.

**v2 issue:** Idle `×0.92` yields effective density **0.0423**; combined with lit walls + window spill, upper-third `darkRatio` collapses to **0** (Fidelity B depth FAIL). Props contrast pass may still leave periphery homogenized — fog trial restores z-axis separation without touching `FOG_BASE_DENSITY`.

| Parameter | File | v2 landed | **v3 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| `FOG_BASE_DENSITY` | `stageConstants.ts` | `0.046` | **`0.046`** (KEEP) | Do not compound with multiplier change |
| `FOG_BASE_DENSITY_LITE` | same | `0.038` | **`0.038`** (KEEP) | Proportional lite base |
| Idle density multiplier | `Stage.ts` tick | `fogBaseDensity * 0.92` → **0.0423** | **`fogBaseDensity * 0.85` → 0.0391** | PLAN fallback; −8% vs v2 idle |
| Active (non-idle) density | same | `fogBaseDensity + signal × ramp` | **hold** | Scroll/charge unchanged |
| Idle fog color lerp → `WINDOW_LIGHT` | same | `0.34` | **`0.34`** (KEEP) | Avoid double cool wash |
| Idle `scene.background` lerp | same | `0.14` | **`0.14`** (KEEP) | — |
| `FOG_WORKSHOP` | `palette.ts` | `#1a2230` | **hold** | — |
| Shaft × fog coupling coeff | `WorkshopShell.ts` tick | `fogDensity × 8` | **`fogDensity × 9`** | Compensate shaft fade at lower idle density |
| Reduced-motion lite idle | `Stage.ts` | `× 0.92` | **`× 0.85`** | Match full-tier trial |

**Trial protocol:** Apply fog change **after** P0 props capture. If `propPeaks.total ≥ 2` but B depth gate still FAIL, ship fog trial. If props still **0**, do **not** attribute failure to fog — finish P0 first.

**Acceptance cues:**

| Cue | v2 | **v3 bar** |
|-----|-----|------------|
| Effective idle density | **0.0423** | **0.0391** (full), **0.0323** (lite) |
| Back-wall vs floor-mid lum Δ | **42** (ROI) | **≥ 38** (allow −4; props must not regress) |
| Upper-third `darkRatio` | **0** | **≥ 0.08** in B band scan (qualitative + probe) |
| Shaft survival at idle | PASS | **PASS** — shafts legible in webgl |
| Coil lum | **85** | **≥ 35** (guardrail) |

**Expected lift:** **3.2 → 3.3** (+0.1) — depth band recovery; not ref-grade volumetrics (4.0+ deferred).

**Risk:** Lower fog may slightly dim periphery props — if `propPeaks` drops after fog trial, revert multiplier to **×0.88** compromise before re-tuning props.

---

### 3. Regions held at v2 (no v3 edits)

| Region | v2 score | Action |
|--------|--------:|--------|
| Windows | 4.0 | **KEEP** all v2 constants |
| Walls / beams | 3.8 | **KEEP**; `beamY` / section bump deferred P2 |
| Floor | 3.8 | **KEEP**; speckle/moiré polish deferred |
| Coil | guardrail | **KEEP**; verify after props rim bump |

---

## Implementation map

| Priority | Module | Touch |
|----------|--------|-------|
| **P0** | `WorkshopProps.ts` | Scale floor, z/x pull-forward, 3 flat-shaded proxies, emissive/env bump |
| **P0** | `WorkshopLighting.ts` | Rim intensity **0.30**, range **6.5**, position tweak |
| **P1** | `Stage.ts` | Idle fog multiplier **×0.85** |
| **P1** | `WorkshopShell.ts` | Shaft×fog coeff **8 → 9** (if shafts fade) |
| **P0** | `docs/moodboard/baselines/workshop-env-v3/` | Capture + `probe-bands.json` |

**Do not touch:** `Camera.ts`, `WorkshopFloor.ts`, wall/window/floor shader blocks, coil modules.

**Verify:** `npm run typecheck`; capture `step-01` desktop 1440×900 webgl + full; `probe-bands.mjs` on webgl PNG.

---

## Top 5 changes (ranked)

| Rank | Numeric change | Region | Impact | Effort |
|------|----------------|--------|--------|--------|
| **1** | **3 flat-shaded box proxies** scale **`1.38`**, positions LL/LR periphery | Props | Primary peak unlock; bypasses instancing softness | M |
| **2** | Hero instanced scale floor **`1.18 → 1.35`**, `z` **`4.5–4.8 → 4.2–4.6`** | Props | Screen-space edge + forward occlusion | S |
| **3** | Prop rim **`0.22 → 0.30`**, range **`5.5 → 6.5`** | Props | Local contrast for peak threshold **0.04** | S |
| **4** | Crate emissive **`0.08 → 0.12`**, paper **`0.04 → 0.06`** | Props | Edge luminance without coil washout | S |
| **5** | Fog idle multiplier **`×0.92 → ×0.85`** (effective **`0.0391`**) | Fog | B depth bar; upper-third separation | S |

---

## Score projection

| Region | v2 post | v3 est. | Δ |
|--------|--------:|--------:|--:|
| Props FG | 2.5 | **3.3** | +0.8 |
| Fog / haze | 3.2 | **3.3** | +0.1 |
| Windows | 4.0 | 4.0 | 0 |
| Walls / beams | 3.8 | 3.8 | 0 |
| Floor | 3.8 | 3.8 | 0 |
| **step-01 composite** | **3.5** | **3.7** | **+0.2** |

**Workshop-env gates (projected):**

| Gate | v2 | v3 est. |
|------|-----|---------|
| ≥2 peripheral crate/paper silhouettes | **FAIL** (peaks **0**) | **PASS** (peaks **≥ 2**) |
| ≥1 ceiling beam silhouette | PASS | PASS (KEEP) |
| Window cool spill | PASS | PASS (KEEP) |
| Atmospheric depth falloff | PASS (A) / FAIL (B) | **PASS** (A+B with fog trial) |

Rows still **partial** at 3.7: Victorian clutter density, brick texture, volumetric god-rays, dais `RingGeometry` — defer 4.0+.

---

## Designer A sign-off criteria

- [ ] Webgl `step-01`: back wall + window glow readable (back-wall lum ≥ **35**) — regression check
- [ ] No checker/tile floor or back-wall moiré at idle — regression check
- [ ] **`propPeaks.total ≥ 2`** in `probe-bands.json`
- [ ] ≥ **2** foreground crate silhouettes visible in bottom **35%** (visual + probe)
- [ ] Cool haze visible between camera and back wall — regression check
- [ ] Coil/torus read unchanged (lum ≥ **35**, no washout)
- [ ] Lite tier: scale floor **`1.28`**, rim **`0.195`**, 4 crates, no hero proxies
- [ ] Fog idle effective density **`0.0391`** (full) documented in capture REPORT

---

## Capture artifacts (v3)

| File | Role |
|------|------|
| `click00-step-01-webgl.png` | DOM-off ship gate |
| `click00-step-01-full.png` | DOM-on context |
| `probe-bands.json` | Prop peak count + row deltas |
| `probe-b.json` | ROI luminance vs v2 baseline |

Regenerate from v2 harness pattern into `docs/moodboard/baselines/workshop-env-v3/`.

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs
node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs
```

---

## Fallback ladder (if P0 still fails)

| Step | Action | Trigger |
|------|--------|---------|
| 1 | Bump rim to **`0.34`**, proxy scale **`1.42`** | `propPeaks.total === 1` |
| 2 | Add dedicated warm `DirectionalLight` **`0.12`** from `(−2, 2.5, 3.5)` toward hero row | Peaks **0**, lum OK |
| 3 | Fog compromise **`×0.88`** instead of **×0.85** | Props pass, coil lum **&lt; 40** |
| 4 | Camera #6 smoke `(0, 1.15, 7.6)` FOV **38** | Peaks **0** after steps 1–2 |

**Do not** combine camera move + fog trial in the same capture — isolate variables per PLAN.
