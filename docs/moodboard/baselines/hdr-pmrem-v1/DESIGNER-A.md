# Designer A — HDR PMREM v1 Tuning Card

**Baseline:** `hdr-pmrem-v1` (inherits `workshop-env-v3` @ composite **3.7 / 5**, props gate **PASS**)  
**Frame:** `step-01` (primary); regression spot-check `step-02`, `step-05`  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**v3 captures:** `docs/moodboard/baselines/workshop-env-v3/click00-step-01-webgl.png`  
**v3 probes:** `docs/moodboard/baselines/workshop-env-v3/probe-b.json`, `probe-bands.json`  
**Camera preset:** Void idle `(0, 1.00, 7.20)` FOV **36** — **unchanged**  
**Score target:** **3.9 / 5** composite; **geometry / materials row** partial → **3.5** (copper column + brass specular)  
**Sources:** `workshop-env-v3/REPORT.md`, `DESIGNER-A-RECHECK.md`, `FIDELITY-A.md`, `docs/moodboard/research/cinematic-three-v1.md` §3, `docs/moodboard/gaps/master-audit-v1.json` P1 HDR item, `Stage.ts`, `Renderer.ts`, `Composer.ts`, `bloomConstants.ts`, `teslaCoilMaterials.ts`, `workshopMaterials.ts`, `WorkshopProps.ts`

---

## Executive summary

`workshop-env-v3` closed the props gate and held windows/walls/floor at **4.0**. Metals still read from **procedural `RoomEnvironment`** — neutral gray PMREM with no authored window direction. Copper column stays near-black; brass torus specular is adequate but not ref-grade.

`hdr-pmrem-v1` is a **narrow IBL swap pass**: replace procedural PMREM with an **authored 2k equirectangular HDR** baked through `PMREMGenerator`, then tune **global intensity**, **environment rotation**, and **composer exposure** under the existing **NoToneMapping renderer + ACES post** split. No workshop geometry, fog, prop layout, or camera changes.

| Region | v3 post | hdr-v1 target | Est. lift |
|--------|--------:|--------------:|----------:|
| Materials / metals | 2.5 | **3.5** | **+1.0** |
| Color (cool identity) | 4.0 | **4.0** | 0 (KEEP) |
| Windows | 4.0 | **4.0** | 0 (KEEP) |
| Walls / beams | 4.0 | **3.9** | −0.1 (specular risk) |
| Props FG | 3.5 | **3.5** | 0 (KEEP) |
| Floor | 4.0 | **4.0** | 0 (KEEP) |
| Fog / haze | 3.5 | **3.5** | 0 (KEEP) |
| **Composite** | **3.7** | **3.9** | **+0.2** |

**Coil guardrail:** `coilTorus` 8-bit lum **82–92** (v3 band **80–90**); crown position **12% ± 2%** from top; no idle bloom halo on torus rim.

**Ship gate:** Authored HDR PMREM live at idle; copper column ROI mean lum **≥ 0.18** (v3 ≈ **0.08**); no double tone-map; `step-05` column-white-ratio **≤ 0.40** regression hold.

---

## Pipeline contract — NoToneMapping × ACES × HDR IBL

Why this matters: HDR IBL injects energy **before** the post stack. The renderer deliberately does **not** tone-map; ACES runs in the composer **after** bloom on the HDR buffer. Mis-tuning exposure at both layers crushes metals or double-applies the curve.

| Layer | Current landed | hdr-v1 rule |
|-------|----------------|-------------|
| `renderer.toneMapping` | `NoToneMapping` | **HOLD** — never enable renderer ACES/Reinhard |
| `renderer.toneMappingExposure` | default **1.0** | **HOLD 1.0** — inactive while `NoToneMapping`; do not use as tuning knob |
| `renderer.outputColorSpace` | `SRGBColorSpace` | **HOLD** |
| Composer `ToneMappingEffect` | `ACES_FILMIC` | **HOLD mode**; **whitePoint** is the sole display-referred exposure knob |
| Composer `ToneMappingEffect.whitePoint` | default **4.0** | **HOLD 4.0** at `step-01` idle unless ROI mids rise **> 8%** vs v3 after intensity lock → trial **3.75** (one knob per capture) |
| `BLOOM_LUMINANCE_THRESHOLD` | **2.15** | **HOLD** at idle; if torus specular blooms, **2.30** max — do not lower below **2.10** |
| `BLOOM_BASE_INTENSITY` | **0.85** | **HOLD** — env swap must not chase brightness via bloom |
| `scene.environment` source | `RoomEnvironment` PMREM | **Authored HDR → PMREM** |
| `scene.environmentIntensity` | **0.65** | **Retune** — see §1 (HDR carries more radiance; expect **drop**) |
| `scene.environmentRotation` | unset (**0**) | **Retune Y** — see §2 |

**Exposure interaction rule (normative):** Tune **`environmentIntensity` first**, then **`environmentRotation`**, then **`whitePoint` last**. Never change `environmentIntensity` and `whitePoint` in the same capture. If metals blow out pre-ACES, **lower intensity** before touching exposure. If mids lift post-ACES without specular blowout, **lower whitePoint** in **0.125** steps.

**Double tone-map stop rule:** If anyone enables renderer tone mapping or adds a second `ToneMappingEffect`, **REVERT** — treat as ship blocker.

---

## v3 disposition (KEEP / FIX / REVERT)

| Region | KEEP (do not regress) | FIX (hdr-v1 scope) | REVERT |
|--------|----------------------|--------------------|--------|
| **IBL source** | PMREM path, `scene.environment` assignment, dispose on teardown | Replace `RoomEnvironment` with authored HDR equirect | — |
| **Global intensity** | Tier split pattern (full vs lite) | `environmentIntensity` **0.65 → ~0.44** idle | — |
| **Rotation** | — | Lock Y so HDR window practical aligns back-wall panes | — |
| **Exposure stack** | NoToneMapping + ACES composer split | `whitePoint` trim only if mids hot after intensity lock | — |
| **Per-material env** | Walls **0.42**, crates **0.48**, proxies **0.55** | Minor offsets — see §3 | — |
| **Stage lights** | Ambient **0.088**, fill **0.48**, rim **0.58** | **HOLD** — do not compensate HDR with light bumps | — |
| **Fog / props / shell** | All v3 landed constants | **HOLD** | — |

**Nothing to REVERT** from v3 — procedural env was a placeholder, not a look target.

---

## HDR asset criteria (selection, not implementation)

Pick **one** primary HDR for tuning; document slug in capture `REPORT.md`.

| Criterion | Target |
|-----------|--------|
| License | CC0 or equivalent; ship-safe |
| Resolution | **2k** equirect full tier; **1k** lite tier (pre-downsample OK) |
| Mood | Indoor industrial / warehouse; **cool window spill** in upper hemisphere + **warm practical** fill; no outdoor sky dominance |
| Dynamic range | EV −1 to +1 usable; avoid clipped sun disk |
| Color temp | Window cluster **5500–7000 K** read; practicals **2800–3500 K** |
| Rejects | Beach, sunset, neon city, pure studio white — wrong MANIFEST `step-01` identity |

**Alignment intent:** Brightest HDR cluster should correspond to **back-wall window row** after Y rotation — not ceiling or side door.

---

## Priority order

| Priority | Knob cluster | Ship gate unlocked |
|----------|--------------|-------------------|
| **P0** | HDR asset + PMREM swap | P1 backlog item closed |
| **P0** | `environmentIntensity` idle lock | Metal read without washout |
| **P0** | `environmentRotation.y` sweep → lock | Window-direction specular on back wall |
| **P1** | Per-material `envMapIntensity` offsets | Copper column + brass separation |
| **P1** | `whitePoint` trim (if needed) | Post-ACES mids match v3 ±8% |
| **P1** | Phase lerp `environmentIntensity` | `step-02` / `step-05` regression |
| **P2** | Bloom threshold bump | Specular-only bloom fix |
| **Defer** | FastHDR KTX2 pre-bake, `LightProbe`, RectAreaLight | Production LCP — not v1 |

---

## Tuning card

### 1. Global `environmentIntensity`

**Ref:** Brass torus shows directional specular; copper column bands catch cool window edge; floor stays darker than walls.

**v3 issue:** `RoomEnvironment` at **0.65** is bright enough for brass but **directionless** — column stays matte black because env lacks structured contrast.

| Parameter | Module | v3 landed | **hdr-v1 target** | Rationale |
|-----------|--------|-----------|-------------------|-----------|
| `scene.environmentIntensity` (idle, `signal === 0`) | `Stage.ts` | **0.65** | **`0.44`** | HDR radiance ≈ **1.4–2.2×** RoomEnvironment; inverse-scale global |
| Lite tier multiplier | same | implicit 1.0 | **`× 0.85` → 0.37** | Match lite GPU budget |
| Signal band (`manualCharge` 0.08–0.48) | `Stage.ts` tick | static | **lerp `0.44 → 0.48`** | Slight env lift as charge rises; no scroll coupling |
| Explosion / overload (`overload > 0.6`) | same | static | **`0.36`** | Pull env down during bloom peak — protects `step-05` column-white gate |
| Reduced-motion | same | — | **idle values only** | No overload lerp change |

**Sweep protocol (P0):** After rotation lock, bracket **`0.38 / 0.44 / 0.50`** — pick value where `coilTorus` lum ∈ **82–92** and `back_wall_center` mean ∈ **0.28–0.32**.

**Acceptance cues:**

| Probe / cue | v3 capture | **hdr-v1 bar** |
|-------------|------------|----------------|
| `coilTorus` 8-bit lum | **80–90** | **82–92** |
| `back_wall_center` mean (norm) | **0.301** | **0.28–0.32** |
| `floor_mid` mean | **0.156** | **0.14–0.17** (wood/stone still dominates) |
| `window_left` mean | **0.297** | **≥ 0.29** and **≤ 0.34** |
| Copper column ROI mean | **~0.08** | **≥ 0.18** |
| Idle torus bloom halo | none | **none** at `BLOOM_THRESHOLD 2.15` |

**Expected lift:** materials **2.5 → 3.5** if column crosses **0.18** without floor wash.

---

### 2. `environmentRotation`

**Ref:** Cool spill from back-wall windows; warm fill from below/side — not uniform gray dome.

**v3 issue:** Procedural room env is rotation-invariant; authored HDR is not.

| Parameter | Module | v3 landed | **hdr-v1 target** | Rationale |
|-----------|--------|-----------|-------------------|-----------|
| `environmentRotation.x` | `Stage.ts` | **0** | **`0` HOLD** | Keep horizon level |
| `environmentRotation.z` | same | **0** | **`0` HOLD** | — |
| `environmentRotation.y` | same | **0** | **`1.75 rad` (100°)** start; sweep **1.20–2.40 rad** | Align HDR brightest portal with back-wall window centers |
| Lite tier rotation | same | — | **same Y as full** | Visual parity |

**Sweep protocol (P0):** Fix intensity at **`0.44`**. Capture at Y = **1.20, 1.45, 1.75, 2.00, 2.40 rad**. Score each:

| Score term | Weight | Pass bar |
|------------|--------|----------|
| `window_left` − `window_right` asymmetry | 20% | **≤ 0.04** mean delta (avoid side-door HDR) |
| `back_wall_center` cool tint vs warm floor | 30% | back wall b-channel **≥ 0.32** in norm RGB sample |
| Brass torus highlight position | 30% | specular centroid in upper-left or upper-right quadrant (matches ref) |
| Copper column ROI | 20% | mean **≥ 0.18** |

Lock Y at highest composite sweep score. Document locked value in `REPORT.md`.

**Acceptance cue:** Visible cool specular streak on copper column facing windows; brass torus shows **one** dominant highlight lobe (not twin suns).

---

### 3. Per-material `envMapIntensity` offsets

**Ref:** Metals read from reflections; wood/stone stay matte.

When global intensity **drops 0.65 → 0.44**, recover metal edge on props without mirror-walling the back wall.

| Material | Module | v3 landed | **hdr-v1 target** | Rationale |
|----------|--------|-----------|-------------------|-----------|
| Wood walls | `workshopMaterials.ts` | **0.42** | **`0.38`** | HDR adds wall fill; prevent flat mirror |
| Crate instanced | `WorkshopProps.ts` | **0.48** | **`0.52`** | Foreground edge catch |
| Proxy crates | same | **0.55** | **`0.50`** | Proxies already high-contrast; avoid bloom |
| Coil brass / copper | `teslaCoilMaterials.ts` | implicit **1.0** | **HOLD 1.0** | Let global + rotation do the work |
| Pedestal stone | `createCoilPedestal.ts` | implicit | **HOLD** | — |

**Acceptance cue:** `propPeaks.total` **≥ 2** (regression); `ceiling_beams` mean **0.26–0.30** (was **0.277**).

---

### 4. Composer exposure (`whitePoint`) — post-intensity only

**Ref:** Dormant cool blue identity; no grey lift.

| Parameter | Module | v3 landed | **hdr-v1 target** | Rationale |
|-----------|--------|-----------|-------------------|-----------|
| `ToneMappingEffect.mode` | `Composer.ts` | `ACES_FILMIC` | **HOLD** | — |
| `ToneMappingEffect.whitePoint` | same | **4.0** | **HOLD 4.0** default | Tune only if ROI mids hot |
| `whitePoint` trial step | — | — | **`3.875 → 3.75 → 3.625`** | **0.125** steps; stop when `back_wall_center` ≤ **0.32** |
| `renderer.toneMappingExposure` | `Renderer.ts` | **1.0** | **HOLD** | Not in play under `NoToneMapping` |

**Trigger to trial whitePoint:** After intensity **0.44** + rotation lock, if `back_wall_center` mean **> 0.33** or `upper_third` mean **> 0.31** (v3: **0.285**), step whitePoint down — **not** intensity.

**Stop rule:** If copper column ROI **drops below 0.16** after whitePoint step, **revert whitePoint** one step.

---

### 5. Bloom guardrail (HDR → specular → bloom chain)

| Parameter | Module | v3 landed | **hdr-v1 target** | Rationale |
|-----------|--------|-----------|-------------------|-----------|
| `BLOOM_LUMINANCE_THRESHOLD` | `bloomConstants.ts` | **2.15** | **HOLD 2.15** idle | — |
| Threshold bump | same | — | **2.30 max** | Only if torus rim blooms at idle |
| `BLOOM_BASE_INTENSITY` | same | **0.85** | **HOLD** | — |
| `BLOOM_OVERLOAD_RAMP` | same | **1.05** | **HOLD** | `step-05` regression |

**Regression spot-check:** `step-05` at sinceDet ≈ **2.5 s** — column-white-ratio **≤ 0.40** (MANIFEST gate). If FAIL, **lower overload env to 0.34** before touching bloom constants.

---

### 6. Phase table (summary)

| Hero phase | `environmentIntensity` | `whitePoint` | Notes |
|------------|----------------------:|-------------:|-------|
| `step-01` idle | **0.44** | **4.0** | Primary tuning frame |
| `step-02` signal | **0.44 → 0.48** | **4.0** | Arcs must stay above bloom knee |
| `step-05` overload peak | **0.36** | **4.0** | Env pulled down; bloom owns highlights |
| Lite idle | **0.37** | **4.0** | Same rotation Y as full |

---

## Regions held at v3 (no hdr-v1 edits)

| Region | v3 score | Action |
|--------|--------:|--------|
| Props FG | 3.5 | **KEEP** layout, rim, proxies |
| Windows / emissive | 4.0 | **KEEP** shell + lighting |
| Walls / floor shaders | 4.0 | **KEEP**; only `envMapIntensity` wall offset §3 |
| Fog | 3.5 | **KEEP** idle **×0.85** |
| Stage lights | — | **KEEP** ambient / fill / rim |
| Camera | — | **KEEP** void preset |

---

## Top 5 changes (ranked)

| Rank | Numeric change | Impact | Effort |
|------|----------------|--------|--------|
| **1** | Swap `RoomEnvironment` → authored **2k HDR** PMREM | Directional metal read; closes P1 backlog | M |
| **2** | `environmentIntensity` **`0.65 → 0.44`** idle (lite **0.37**) | Prevents HDR wash; pairs with brighter env map | S |
| **3** | `environmentRotation.y` sweep → lock **`~1.75 rad`** | Window-aligned specular; column ROI **≥ 0.18** | S |
| **4** | Wall `envMapIntensity` **`0.42 → 0.38`**; crate **`0.48 → 0.52`** | Balance global drop | S |
| **5** | `whitePoint` **`4.0 → 3.75`** only if mids hot post-lock | Display-referred trim without double tone-map | S |

---

## Score projection

| Region | v3 post | hdr-v1 est. | Δ |
|--------|--------:|------------:|--:|
| Materials / metals | 2.5 | **3.5** | +1.0 |
| Walls / beams | 4.0 | **3.9** | −0.1 |
| All other regions | 3.5–4.0 | **HOLD** | 0 |
| **step-01 composite** | **3.7** | **3.9** | **+0.2** |

Rows still **partial** at 3.9: copper band geometry (not IBL), brick texture, volumetric god-rays — defer.

---

## Designer A sign-off criteria

- [ ] Authored HDR PMREM active; `RoomEnvironment` path removed
- [ ] `renderer.toneMapping` remains **NoToneMapping**; no second ACES pass
- [ ] Idle `environmentIntensity` **0.44 ± 0.03** documented in `REPORT.md`
- [ ] `environmentRotation.y` locked value documented; window asymmetry **≤ 0.04**
- [ ] `coilTorus` lum **82–92**; copper column ROI **≥ 0.18**
- [ ] `propPeaks.total ≥ 2`; props silhouettes visible — regression
- [ ] `back_wall_center` mean **0.28–0.32**; `floor_mid` **0.14–0.17**
- [ ] No idle torus bloom halo at threshold **2.15**
- [ ] `step-05` column-white-ratio **≤ 0.40** spot-check PASS
- [ ] Lite tier: intensity **0.37**, same rotation Y

---

## Fallback ladder

| Step | Action | Trigger |
|------|--------|---------|
| 1 | Intensity **`0.44 → 0.40`** | `coilTorus` lum **> 92** or floor wash |
| 2 | Intensity **`0.44 → 0.48`** | Copper ROI **< 0.16** after rotation lock |
| 3 | `whitePoint` **`4.0 → 3.75`** | Mids hot; column ROI still **≥ 0.18** |
| 4 | `BLOOM_LUMINANCE_THRESHOLD` **`2.15 → 2.30`** | Torus specular blooms idle only |
| 5 | Overload env **`0.36 → 0.32`** | `step-05` whiteout FAIL |
| 6 | **REVERT HDR** → `RoomEnvironment` | Cannot hit column **0.18** without violating coil/floor bars |

**Do not** combine intensity + whitePoint + bloom changes in one capture — isolate variables.

---

## Capture artifacts (hdr-v1)

| File | Role |
|------|------|
| `click00-step-01-webgl.png` | Primary ship gate |
| `click00-step-01-full.png` | DOM context |
| `rotation-sweep-*.png` | Y sweep evidence (5 angles) |
| `intensity-sweep-*.png` | 0.38 / 0.44 / 0.50 bracket |
| `probe-b.json` | ROI means vs v3 + ref |
| `probe-coil-column.json` | Copper column dedicated ROI |
| `step-05-spot-webgl.png` | Overload regression |

Regenerate from v3 harness pattern into `docs/moodboard/baselines/hdr-pmrem-v1/`. Document locked HDR slug, rotation radians, and intensity in `REPORT.md`.

---

## MANIFEST rows affected

| Row | v3 | hdr-v1 intent |
|-----|-----|---------------|
| `geometry` — brass/copper torus read | PARTIAL | **PASS** copper column ROI **≥ 0.18** |
| `color` — dormant cool blue | PASS | **PASS** — no warm HDR dominance |
| `composition` | PASS | **PASS** — no camera change |

**Frames cited:** `step-01` (primary), `step-05` (regression).
