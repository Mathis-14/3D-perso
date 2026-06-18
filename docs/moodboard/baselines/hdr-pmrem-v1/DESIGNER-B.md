# Designer B — HDR PMREM v1 Tuning Card

**Date:** 2026-06-18  
**Designer:** B (independent)  
**Baseline:** `hdr-pmrem-v1` (P1 backlog #4 — replace `RoomEnvironment` in `Stage.ts`)  
**Frames:** `step-01` (primary), `step-03` (arc washout guard)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`, `docs/moodboard/v1/step-03-reveal-railing.jpg`  
**Capture baseline:** `docs/moodboard/baselines/workshop-env-v3/click00-step-01-webgl.png`  
**Code touchpoints:** `createStageEnvironment.ts` (new), `teslaCoilMaterials.ts`, `workshopMaterials.ts`, `WorkshopProps.ts`  
**Research:** `docs/moodboard/research/cinematic-three-v1.md` §3 IBL, §4 ACES  
**Score target:** **3.8 / 5** step-01 metal + env read (from **3.5** post–workshop-env-v3)  
**Ship gate focus:** coil torus brass/copper specular read **without** cool-window identity regression or bloom washout at `step-03`

---

## Executive summary

HDR IBL replaces procedural `RoomEnvironment` PMREM. Designer A will likely **raise global tide** — higher `scene.environmentIntensity`, neutral-to-bright HDR exposure, and a **Y-only rotation** that parks the brightest HDR lobe behind the back-wall windows.

Designer B takes the opposite thesis: **keep global IBL subdued**, **rotate the env map on two axes** to lock the cool window band onto the shell, and **push metal read through per-material `envMapIntensity`** so wood/stone stay matte-dominant. Pre-PMREM HDR exposure stays **below** A so the `NoToneMapping` → ACES composer chain does not bloom-wash `step-03` arcs.

**Cool-window identity is non-negotiable:** authored window directionals, emissive panes, fog lerp, and shaft story from workshop-env-v3 are **HOLD**. HDR rotation and intensity must **reinforce** `WINDOW_LIGHT` (`#9eb8d4`) on the back wall — not compete with warm studio lobes.

---

## vs Designer A (expected v1 divergences)

Designer A will likely prioritize: `scene.environmentIntensity` **`0.74–0.80`**, HDR RGBE exposure **`1.05`**, env rotation **Y-only `200°`**, uniform per-material `envMapIntensity` **`+0.08`**, PMREM sigma **`0.04`**, lite tier same HDR at **`×0.85`** intensity.

Designer B **intentionally differs** on **intensity** and **rotation** (≥2 axes each):

| Parameter | Designer A (expected) | **Designer B v1** | Rationale |
|-----------|----------------------|-------------------|-----------|
| `scene.environmentIntensity` (idle) | `0.76` | **`0.50`** | Wood/stone must dominate idle; metals get local `envMapIntensity` instead |
| HDR loader exposure (pre-PMREM) | `1.05` | **`0.82`** | `NoToneMapping` passes linear HDR hot spots into bloom; pull source before ACES |
| Env rotation **Y** | `200°` | **`118°`** | Different cool-band alignment — B parks sky-blue lobe on window row, warm floor lobe off-axis |
| Env rotation **X** | `0°` (none) | **`-14°`** | Tilt cool energy down onto panes; reduce ceiling hot spot that greys beams |
| PMREM `fromEquirectangular` blur | `0.04` | **`0.06`** | Softer specular lobes — less mirror-like floor under HDR |
| Torus `envMapIntensity` | inherit global bump (~`0.55`) | **`0.62`** | Surgical metal catch at low global |
| Copper `envMapIntensity` | ~`0.52` | **`0.58`** | Column bands readable at step-03 without global lift |
| Wall / floor `envMapIntensity` | ~`0.50` (uniform bump) | **`0.32` / `0.34`** | Dielectric suppression — floor_mid stays wood/stone |
| Props `envMapIntensity` | ~`0.56` | **`0.36`** | Props silhouettes from contrast, not specular sparkle |
| Lite tier path | same HDR @ `×0.85` | **`RoomEnvironment` fallback @ `0.42`** | Faster boot; full HDR only on `full` tier |
| `PRACTICAL_WARM` fill trade | hold `0.48` | **`0.44`** | Compensate warm HDR lobe bleed on floor plane |

---

## Cool-window identity guardrails (HOLD)

These workshop-env-v3 constants are **out of scope** for HDR tuning — regression = **BLOCK**:

| Constant | Value | Module |
|----------|------:|--------|
| `WINDOW_LIGHT` | `#9eb8d4` | `palette.ts` |
| Window directionals (idle tick floor) | **≥ `0.78`** | `WorkshopLighting.ts` |
| Window point | **`0.52`** / range **`16`** | `WorkshopLighting.ts` |
| Window emissive idle base | **`0.66`** | `WorkshopShell.ts` tick |
| Shaft opacity | **`0.17`** | `WorkshopShell.ts` |
| Fog idle lerp → `WINDOW_LIGHT` | **`0.30`** | `Stage.ts` tick |
| Background idle lerp → `WINDOW_LIGHT` | **`0.12`** | `Stage.ts` tick |

**HDR must not replace the window story.** IBL supplies specular context on metals and subtle wall bounce — not the upper-third cool wash (that stays authored).

**Automated hue gate (step-01 webgl, top band y 8–28%):**

| ROI | v3 baseline | **B bar** |
|-----|-------------|-----------|
| `window_left` median lum | ~`0.24` | **≥ `0.22`** (no regression) |
| `window_center` median lum | ~`0.28` | **≥ `0.26`** |
| Back-wall cool dominance | qualitative PASS | B channel median **> R** by **≥ 6** (8-bit) in top third |
| `floor_mid` median lum | `0.12–0.18` | **hold band** — HDR must not push above **`0.20`** idle |

---

## NoToneMapping ↔ exposure interaction

**Pipeline today:** `renderer.toneMapping = NoToneMapping` → linear HDR scene radiance → `HalfFloat` composer → `ToneMappingEffect(ACES_FILMIC)` → bloom on luminance threshold.

| Stage | Designer A risk | **Designer B mitigation** |
|-------|-----------------|---------------------------|
| Pre-PMREM HDR | Exposure `1.05` inflates sun lobe → hot PMREM mips | Exposure **`0.82`**; validate with `step-01` webgl histogram |
| `scene.environmentIntensity` | Global `0.76` lifts all metals + dielectrics into bloom | Global **`0.50`** + metal-only `envMapIntensity` |
| ACES headroom | Assumes ACES compresses HDR excess | Do **not** raise bloom constants; fix at env source |
| `step-03` arcs | IBL + charge emissive stacks past bloom threshold | B path: torus env **`0.62`**, copper **`0.58`**, global env **`0.50`** — verify `BOLT_EDGE #7ec4ff` legibility |

**Rule:** If coil torus lum rises **> 95** at idle (8-bit ROI) after HDR swap, **lower HDR exposure** before touching bloom (`OUT OF SCOPE`).

---

## HDR asset (shared with PLAN — rotation differs)

| Field | Value |
|-------|-------|
| Path | `public/env/workshop-studio-1k.hdr` |
| License | CC0 (Poly Haven or equivalent) |
| Resolution | **1k** equirectangular |
| Tone | Cool north-window studio; warm floor bounce present but not dominant |
| Loader | `RGBELoader` → `PMREMGenerator.fromEquirectangular` |

**B rotation target (full tier):** apply `PMREMGenerator` output to `scene.environment` with `scene.environmentRotation` (or equivalent env-map transform):

| Axis | Designer A (expected) | **Designer B** |
|------|----------------------|----------------|
| **Y** | `200°` (`3.49` rad) | **`118°` (`2.06` rad)** |
| **X** | `0°` | **`-14°` (`-0.24` rad)** |
| **Z** | `0°` | **`0°`** (hold) |

**Alignment cue:** at B rotation, brightest **cool** HDR pixel cluster should project onto back-wall window centers (`BACK_WALL_Z` plane, y **1.8–3.2**). Warm floor lobe should fall **below** window sill line in env sampling — not on `floor_mid` ROI.

---

## Region tuning card

### 1. Global IBL — **P0**

| Parameter | RoomEnv today | Designer A (expected) | **Designer B v1** | Module |
|-----------|---------------|----------------------|-------------------|--------|
| Source | `RoomEnvironment` σ `0.04` | CC0 HDR 1k | CC0 HDR 1k | `createStageEnvironment.ts` |
| `scene.environmentIntensity` idle | `0.65` | `0.76` | **`0.50`** | `createStageEnvironment.ts` |
| `scene.environmentIntensity` signal (`mCharge` 0.15–0.75) | — (flat) | `0.76 → 0.82` lerp | **`0.50 → 0.58`** lerp | same |
| `scene.environmentIntensity` overload | — | `0.82` | **`0.58`** (cap) | same |
| HDR RGBE exposure | n/a | `1.05` | **`0.82`** | loader options |
| PMREM blur σ | `0.04` | `0.04` | **`0.06`** | PMREM call |
| Lite tier | same RoomEnv | HDR @ `×0.85` | **`RoomEnvironment` @ `0.42`** | tier branch |

**Acceptance (step-01):**

- Torus crown metal read: ROI lum **55–75** (MANIFEST crown band); not near-black, not blown
- Platform steel: visible form separation from void
- `floor_mid` lum **≤ 0.20** — wood/stone dominates over specular grid
- Window cool identity gates (§ guardrails) **PASS**

---

### 2. Per-material `envMapIntensity` — **P0**

Designer A uniform bump washes dielectrics. B splits metals vs matte:

| Material group | Current | Designer A (expected) | **Designer B v1** | File |
|----------------|--------:|--------------------:|------------------:|------|
| Torus brass | default `1.0` | ~`0.55` via global | **`0.62`** | `teslaCoilMaterials.ts` |
| Copper bands | default `1.0` | ~`0.52` | **`0.58`** | same |
| Platform / cage steel | default `1.0` | ~`0.50` | **`0.48`** | same |
| Finial | default `1.0` | ~`0.54` | **`0.52`** | same |
| Wood walls | `0.42` | ~`0.50` | **`0.32`** | `workshopMaterials.ts` |
| Stone floor shader | `0.42` | ~`0.50` | **`0.34`** | same |
| Crate props | `0.48` | ~`0.56` | **`0.36`** | `WorkshopProps.ts` |
| Paper props | `0.38` | ~`0.46` | **`0.30`** | same |

**Acceptance:**

- step-01: torus anisotropic highlight visible on upper arc; copper column bands catch window-colored specular (not warm sun patch)
- step-03 @ click 6: arcs remain `#7ec4ff` dominant; no IBL warm fringe on bolt cores
- Props gate: `propPeaks.total ≥ 2` **unchanged** after env swap (workshop-env-v3 bar)

---

### 3. Practical light compensation — **P1**

HDR warm lobes can duplicate `PRACTICAL_WARM` fill on the floor. B trims one authored warm source instead of fighting in post:

| Parameter | workshop-env-v3 | **Designer B v1** | File |
|-----------|-----------------|-------------------|------|
| `PRACTICAL_WARM` fill intensity | `0.48` | **`0.44`** | `Stage.ts` |
| `AmbientLight` | `0.088` | **`0.088`** (HOLD) | `Stage.ts` |
| Rim `DirectionalLight` | `0.58` | **`0.58`** (HOLD) | `Stage.ts` |

**Acceptance:** `floor_mid` hue stays neutral-warm wood; no orange HDR bounce pool at `FLOOR_Y = -0.85`.

---

### 4. Regions held (no HDR-driven edits)

| Region | Action |
|--------|--------|
| Windows / shafts / mullions | **HOLD** all workshop-env-v3 values |
| Fog / background lerp | **HOLD** |
| Bloom / ACES / chroma / vignette | **OUT OF SCOPE** |
| Coil geometry / copper heat emissive | **OUT OF SCOPE** |
| Camera | **HOLD** `VOID_PRESET` |

---

## P0 / P1 priorities

| Priority | Module | Change | Why |
|----------|--------|--------|-----|
| **P0** | `createStageEnvironment.ts` | HDR load, exposure **`0.82`**, rot **Y `118°` / X `-14°`**, global **`0.50`** | Core B thesis |
| **P0** | `teslaCoilMaterials.ts` | Torus **`0.62`**, copper **`0.58`** | MANIFEST metal read |
| **P0** | `workshopMaterials.ts`, `WorkshopProps.ts` | Dielectric env **`0.32–0.36`** | Floor/wood dominance |
| **P0** | verify | step-01 + step-03 webgl captures | Cool-window + arc gates |
| **P1** | `Stage.ts` | Fill **`0.48 → 0.44`** | Warm HDR bleed compensation |
| **P1** | tier branch | Lite **`RoomEnvironment @ 0.42`** | Boot / mobile path |
| **P2** | overload lerp | env **`0.50 → 0.58`** cap | Only if step-05 metal under-reads |

---

## Top 5 changes (ranked)

| Rank | Change | Numeric headline | vs Designer A |
|------|--------|------------------|---------------|
| **1** | **Subdued global IBL** | `environmentIntensity` **`0.50`** idle | **Disagree** — A **`0.76`** |
| **2** | **Dual-axis env rotation** | Y **`118°`**, X **`-14°`** | **Disagree** — A Y-only **`200°`** |
| **3** | **Low HDR exposure** | RGBE **`0.82`** pre-PMREM | **Disagree** — A **`1.05`** |
| **4** | **Metal-first envMap split** | torus **`0.62`**, walls **`0.32`** | **Disagree** — A uniform **`+0.08`** |
| **5** | **Lite tier fallback** | `RoomEnvironment` **`0.42`** | **Disagree** — A scaled HDR |

---

## Score projection

| Region / MANIFEST row | workshop-env-v3 post | **hdr-pmrem-v1 B est.** |
|-----------------------|----------------------|-------------------------|
| Coil metal read (geometry) | 3.5 | **4.0** |
| Workshop env / windows | 3.7 | **3.7** (HOLD) |
| Color (cool identity) | 3.5 | **3.6** |
| Floor integration | 3.8 | **3.7** (slight specular risk) |
| step-03 arc legibility | 3.5 | **3.6** |
| **Weighted step-01** | **3.5** | **3.8** |

Primary lift is torus/copper specular; window row holds if guardrails pass. **4.0+** needs baked normals (out of scope).

---

## Designer B sign-off criteria

- [ ] `step-01` webgl: torus brass/copper specular read **PASS** (crown lum **55–75**)
- [ ] `step-01` webgl: back wall + window cool wash **PASS** — top-band B > R by **≥ 6**
- [ ] `step-01` webgl: `window_left` lum **≥ 0.22** (no regression vs v3)
- [ ] `step-01` webgl: `floor_mid` lum **≤ 0.20** — wood/stone dominates
- [ ] `step-03` webgl @ click 6: arcs legible; no warm IBL wash on bolt cores
- [ ] `propPeaks.total ≥ 2` — props gate unchanged
- [ ] Coil lum guardrail: torus ROI **≥ 35**, idle **≤ 95** (no bloom pre-threshold blowout)
- [ ] Lite tier: `RoomEnvironment` fallback documented; no HDR decode on `< 800 px`
- [ ] Re-capture: `capture-step01-b-webgl.png`, `capture-step03-b-webgl.png` in `hdr-pmrem-v1/`

---

## Verify

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/hdr-pmrem-v1/capture-step01-b.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/hdr-pmrem-v1/capture-step03-b.mjs
node docs/moodboard/baselines/hdr-pmrem-v1/probe-window-hue.mjs
```

**Ship gate:** cool-window hue gate **PASS** + torus metal read **PASS** + step-03 arc legibility **PASS**. Screenshot filenames in PR description; JSON PASS flags alone are insufficient.

---

## Fallback ladder (if gates fail)

| Step | Action | Trigger |
|------|--------|---------|
| 1 | Nudge rot Y **`118° → 132°`** (keep X **`-14°`**) | Cool band misses window row |
| 2 | Torus env **`0.62 → 0.66`**; keep global **`0.50`** | Metal under-read |
| 3 | HDR exposure **`0.82 → 0.88`** (not above **`0.92`**) | Metal under-read after rot fix |
| 4 | Global env **`0.50 → 0.54`**; wall env **`0.32 → 0.30`** | Metal still flat |
| 5 | Revert fill to **`0.48`** | `floor_mid` drops below **`0.10`** |

**Do not** combine global env raise + HDR exposure raise in the same capture — isolate variables per PLAN.
