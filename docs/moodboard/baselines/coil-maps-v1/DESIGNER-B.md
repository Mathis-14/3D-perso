# Designer B — Coil Maps v1 Tuning Card

**Date:** 2026-06-18  
**Designer:** B (independent)  
**Baseline:** `coil-maps-v1` (P1 backlog **#5** — baked normal/AO on hero coil metals)  
**Inherits:** `hdr-pmrem-v1` post-ship (composite **3.9 / 5** fidelity A; torus probe **~74** vs bar **80–92**)  
**Frames:** `step-01` (primary), `step-02` (copper bands under arcs)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`, `docs/moodboard/v1/step-02-signal-arcs.jpg`  
**Capture baseline:** `docs/moodboard/baselines/hdr-pmrem-v1/click00-step-01-webgl.png`  
**Code touchpoints:** `createCoilSurfaceMaps.ts` (new), `teslaCoilMaterials.ts`, `createCoilTorusDetail.ts`, `createSecondaryBandRings.ts`  
**Research:** `docs/moodboard/research/cinematic-three-v1.md` §2 Option B (Blender baked + procedural)  
**Score target:** **4.0 / 5** materials/geometry row (from **~3.5** post-HDR)  
**Ship gate focus:** metal micro-read **without** crushing copper band luminance at `step-02`; torus crown probe **≥ 78**

---

## Executive summary

Post-HDR metals gained directional specular but remain **procedural albedo** — flat hex fills with no crevices, brush marks, or oxidation. Audit agents scored coil materials **2–3/5**: torus reads satin gold, column stays near-black, copper bands invisible at hero distance.

`coil-maps-v1` adds **512 tileable normal + AO** maps for torus, copper bands, and steel cage — no full glTF migration. Designer A will likely **crank map intensity** — high `normalScale` for rivet/groove relief and high `aoMapIntensity` for deep crevice contrast.

Designer B takes the opposite thesis: **maps as ambient breakup only**. Keep `normalScale` **sub-unity** and `aoMapIntensity` **restrained** so hdr-pmrem specular + existing `anisotropy` on torus remain the primary metal read. AO must **not** darken copper bands below Planckian heat visibility at `step-02` (`copperT ≈ 0.15`).

**HDR + emissive policy are non-negotiable HOLD:** `envMapIntensity` (torus **1.12**, copper **1.05**), PR23 zero-baseline emissive, `applyCopperHeat` Planckian path — maps tune surface, not lighting.

---

## vs Designer A (expected v1 divergences)

Designer A will likely prioritize: aggressive `normalScale` (**1.2–1.5** on torus), high `aoMapIntensity` (**0.9–1.2**), shared high-frequency normal tile across all metals, rivet relief driven by maps not geometry scale.

Designer B **intentionally differs** on **`normalScale`** and **`aoMapIntensity`** (≥2 numeric axes each):

| Parameter | Designer A (expected) | **Designer B v1** | Rationale |
|-----------|----------------------|-------------------|-----------|
| Torus `normalScale` (x, y) | **`(1.40, 1.40)`** | **`(0.58, 0.58)`** | HDR anisotropy **0.75** already carries brush direction; high normals fight specular |
| Copper band `normalScale` | **`(1.25, 1.25)`** | **`(0.50, 0.50)`** | Band geometry is thin `RingGeometry` — strong normals alias at 7 m read |
| Steel cage `normalScale` | **`(1.10, 1.10)`** | **`(0.45, 0.45)`** | Cage is background silhouette; micro-scratch via map only at glancing angles |
| Platform / leg steel `normalScale` | **`(1.00, 1.00)`** | **`(0.40, 0.40)`** | Platform is foot read; defer detail to torus/column |
| Torus `aoMapIntensity` | **`1.10`** | **`0.42`** | Deep AO in torus grooves reads as dirt blob at idle; B keeps patina subtle |
| Copper band `aoMapIntensity` | **`1.00`** | **`0.38`** | **Critical step-02 gate** — heavy AO collapses band stack to black pillar |
| Steel cage `aoMapIntensity` | **`0.85`** | **`0.32`** | Cage AO competes with railing orange regression risk |
| Platform steel `aoMapIntensity` | **`0.75`** | **`0.28`** | Matte platform; AO on dark steel = invisible mass |
| Normal map frequency (generator) | σ **`0.8`** brush | σ **`1.4`** brush (softer tile) | Same 512 asset; B uses gentler effective relief at low scale |
| AO map contrast (generator) | black **`0.15`** / white **`0.95`** | black **`0.55`** / white **`1.00`** | B AO is lift-in-crevice, not crush-in-crease |
| Lite tier maps | same maps @ **`×0.85`** scale | **skip AO**; normal **`×0.35`** scale only | Mobile: specular-only breakup; zero AO darkening |

---

## HDR + emissive guardrails (HOLD)

These hdr-pmrem-v1 / PR23 constants are **out of scope** for map tuning — regression = **BLOCK**:

| Constant | Value | Module |
|----------|------:|--------|
| `scene.environmentIntensity` (idle) | **0.56** | `Stage.ts` |
| Torus `envMapIntensity` | **1.12** | `teslaCoilMaterials.ts` |
| Copper `envMapIntensity` | **1.05** | same |
| Cage steel `envMapIntensity` | **0.85** | same |
| Torus `anisotropy` | **0.75** | same |
| Copper `roughness` | **0.26** | same |
| Baseline emissive (idle) | **0** all coil metals | PR23 policy |
| `COPPER_HEAT_SIGNAL_TARGET` | **0.15** | `teslaCoilTick.ts` |
| `BLOOM_LUMINANCE_THRESHOLD` | **2.15** | `bloomConstants.ts` |

**Maps must not replace the HDR specular story.** Normal/AO supply surface breakup — not global contrast. If torus crown lum drops **< 70** or copper band ROI mean drops **< 0.14** at `step-02`, **lower `aoMapIntensity`** before touching `envMapIntensity`.

---

## Map asset strategy (shared with PLAN — tuning differs)

| Field | Value |
|-------|-------|
| Repo path | `public/textures/coil/` |
| Resolution | **512×512** tileable (PNG v1; KTX2 deferred) |
| Generator | `scripts/generate-coil-surface-maps.mjs` |
| Loader | `createCoilSurfaceMaps.ts` (async; dispose on hero teardown) |
| Scope | Torus, copper bands, cage/leg/platform steel — **NOT** floor, base wood, insulation core |

**B generator deltas** (same script, different CLI flags documented in PLAN):

| Map | A profile (expected) | **B profile** |
|-----|---------------------|---------------|
| `torus-normal.png` | Anisotropic brush σ **0.8**, amp **0.65** | σ **1.4**, amp **0.38** |
| `torus-ao.png` | Crevice depth **0.80** | Crevice depth **0.35** |
| `copper-normal.png` | Oxidation speckle σ **0.6** | σ **1.2**, amp **0.30** |
| `copper-ao.png` | Gap crush **0.85** | Gap crush **0.40** |
| `steel-normal.png` | Scratch σ **1.0** | σ **1.6**, amp **0.28** |
| `steel-ao.png` | Panel seam **0.70** | Panel seam **0.30** |

---

## Region tuning card

### 1. Torus brass — **P0**

**Goal:** Weathered brass read at idle without rivet/groove geometry popping. Ref shows horizontal seams and dull patina — not high-relief sculpt.

| Parameter | Procedural today | Designer A (expected) | **Designer B v1** | File |
|-----------|------------------|----------------------|-------------------|------|
| `normalMap` | none | `torus-normal.png` | same asset | `teslaCoilMaterials.ts` |
| `normalScale` | — | **`(1.40, 1.40)`** | **`(0.58, 0.58)`** | same |
| `aoMap` | none | `torus-ao.png` | same asset | same |
| `aoMapIntensity` | — | **`1.10`** | **`0.42`** | same |
| `roughness` | **0.38** | **0.38** (HOLD) | **0.38** (HOLD) | same |
| `anisotropy` | **0.75** | HOLD | HOLD | same |
| `envMapIntensity` | **1.12** | HOLD | HOLD | same |

**Acceptance (step-01 webgl, torus crown ROI):**

- Crown lum **78–88** (hdr bar **80–92**; B accepts slightly lower floor if micro-contrast visible)
- Horizontal brush streak readable at 1440×900 without zoom
- Rivet/groove geometry from `createCoilTorusDetail` still sub-pixel — **no** normal-map doubling that reads as acne
- No idle bloom halo on torus rim (lum **≤ 92**)

---

### 2. Copper bands / column — **P0**

**Goal:** Band stack visible at idle; Planckian heat legible at `step-02` under arcs. Ref column is copper hoops with dark gaps — not uniform black pillar.

| Parameter | Procedural today | Designer A (expected) | **Designer B v1** | File |
|-----------|------------------|----------------------|-------------------|------|
| `normalMap` | none | `copper-normal.png` | same asset | `teslaCoilMaterials.ts` |
| `normalScale` | — | **`(1.25, 1.25)`** | **`(0.50, 0.50)`** | same |
| `aoMap` | none | `copper-ao.png` | same asset | same |
| `aoMapIntensity` | — | **`1.00`** | **`0.38`** | same |
| `roughness` | **0.26** | HOLD | HOLD | same |
| `envMapIntensity` | **1.05** | HOLD | HOLD | same |

**Acceptance (hard gates):**

- **step-01:** copper band ROI mean lum **≥ 0.16** (hdr post ≈ **0.08** — **2× lift** minimum)
- **step-02** @ click 3 (`copperT ≈ 0.15`): ≥ **4** separable band edges in column ROI; Planckian warm shift visible on winding
- Column silhouette copper-dominant vs black insulation (qualitative PASS vs ref)
- Arc trunks terminate on copper mid-body — band anchors unchanged

---

### 3. Steel cage / platform / legs — **P1**

**Goal:** Subtle industrial scuff without competing with torus hero read or railing color regression.

| Parameter | Designer A (expected) | **Designer B v1** | File |
|-----------|----------------------|-------------------|------|
| Cage `normalScale` | **`(1.10, 1.10)`** | **`(0.45, 0.45)`** | `teslaCoilMaterials.ts` |
| Cage `aoMapIntensity` | **`0.85`** | **`0.32`** | same |
| Platform / leg `normalScale` | **`(1.00, 1.00)`** | **`(0.40, 0.40)`** | same |
| Platform / leg `aoMapIntensity` | **`0.75`** | **`0.28`** | same |
| `envMapIntensity` (cage) | **0.85** | HOLD | same |

**Acceptance:**

- Cage reads dark iron/brass at `step-03` reveal — not safety orange (`#b87333` regression hold)
- Platform form separation from void at idle
- Maps do not lift cage ROI lum above torus crown

---

### 4. Regions held (no map-driven edits)

| Region | Action |
|--------|--------|
| Insulation core / base wood | **OUT OF SCOPE** — no maps |
| Floor shader | **OUT OF SCOPE** (separate backlog) |
| Copper band geometry extrusion | **OUT OF SCOPE** (P1 #6) |
| HDR IBL / env rotation | **HOLD** hdr-pmrem-v1 |
| Bloom / ACES / composer | **OUT OF SCOPE** |
| Emissive / `applyCopperHeat` | **HOLD** PR23 |
| Camera | **HOLD** `VOID_PRESET` |

---

## P0 / P1 priorities

| Priority | Module | Change | Why |
|----------|--------|--------|-----|
| **P0** | `createCoilSurfaceMaps.ts` | Load 512 normal + AO; assign per material | Core v1 deliverable |
| **P0** | `teslaCoilMaterials.ts` | Torus normal **`(0.58, 0.58)`**, AO **`0.42`** | B thesis anchor |
| **P0** | `teslaCoilMaterials.ts` | Copper normal **`(0.50, 0.50)`**, AO **`0.38`** | step-02 band gate |
| **P0** | verify | step-01 + step-02 webgl captures | Ship gate evidence |
| **P1** | `teslaCoilMaterials.ts` | Cage/leg normal **`(0.45/0.40)`**, AO **`0.32/0.28`** | Background metals |
| **P1** | tier branch | Lite: normal only @ **`×0.35`**, AO **off** | Mobile darkening guard |
| **P2** | generator | B-profile AO contrast **`0.55–1.00`** | Only if bands still crush |

---

## Top 5 changes (ranked)

| Rank | Change | Numeric headline | vs Designer A |
|------|--------|------------------|---------------|
| **1** | **Sub-unity torus normals** | `normalScale` **`(0.58, 0.58)`** | **Disagree** — A **`(1.40, 1.40)`** |
| **2** | **Restrained copper AO** | `aoMapIntensity` **`0.38`** | **Disagree** — A **`1.00`** |
| **3** | **Soft generator profile** | brush σ **1.4**, AO depth **0.35** | **Disagree** — A σ **0.8**, depth **0.80** |
| **4** | **Cage whisper maps** | normal **`(0.45, 0.45)`**, AO **`0.32`** | **Disagree** — A **`(1.10, 1.10)`** / **`0.85`** |
| **5** | **Lite tier AO off** | normal only @ **`×0.35`** | **Disagree** — A scaled full stack |

---

## Score projection

| Region / MANIFEST row | hdr-pmrem post | **coil-maps-v1 B est.** |
|-----------------------|----------------|-------------------------|
| Coil torus metal read | 3.5 | **3.9** |
| Copper column / bands | 2.0 | **3.6** |
| Steel cage / platform | 3.0 | **3.2** |
| Color (cool identity) | 4.0 | **4.0** (HOLD) |
| step-02 arc + heat | 3.0 | **3.5** |
| **Weighted step-01** | **3.5** | **4.0** |

Primary lift is copper band visibility at restrained AO; torus gains subtle patina without probe blowout. **4.2+** needs P1 #6 band geometry extrusion (out of scope).

---

## Designer B sign-off criteria

- [ ] `step-01` webgl: torus crown lum **78–88**; horizontal brush streak visible
- [ ] `step-01` webgl: copper band ROI mean lum **≥ 0.16**
- [ ] `step-02` webgl @ click 3: ≥ **4** band edges; Planckian heat visible on winding
- [ ] `step-02` webgl: arcs `#7ec4ff` legible; no AO grey fringe on bolt cores
- [ ] Railing/cage: dark iron/brass — no orange regression
- [ ] Torus lum guardrail: idle **≤ 92** (no bloom pre-threshold blowout)
- [ ] HDR hold: `envMapIntensity` torus **1.12**, copper **1.05** unchanged
- [ ] Lite tier: AO disabled; normal scale **`×0.35`** documented
- [ ] Re-capture: `capture-step01-b-webgl.png`, `capture-step02-b-webgl.png` in `coil-maps-v1/`

---

## Verify

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-maps-v1/capture-step01-b.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-maps-v1/capture-step02-b.mjs
node docs/moodboard/baselines/coil-maps-v1/probe-coil-metal.mjs
```

**Ship gate:** copper band lum **≥ 0.16** at step-01 + band count **≥ 4** at step-02 + torus crown lum **≥ 78**. Screenshot filenames in PR description; JSON PASS flags alone are insufficient.

---

## Fallback ladder (if gates fail)

| Step | Action | Trigger |
|------|--------|---------|
| 1 | Copper AO **`0.38 → 0.30`** | Band ROI **< 0.14** at step-01 |
| 2 | Torus normal **`(0.58) → (0.48, 0.48)`** | Crown acne / probe **> 92** |
| 3 | Copper normal **`(0.50) → (0.42, 0.42)`** | Ring aliasing at signal phase |
| 4 | Generator B-profile AO depth **`0.35 → 0.28`** | Bands still crush after AO trim |
| 5 | Torus AO **`0.42 → 0.50`** (not above **`0.55`**) | Torus too flat after normal cut |

**Do not** raise `aoMapIntensity` and `normalScale` in the same capture — isolate variables per PLAN. **Never** compensate map crush by bumping `envMapIntensity` or bloom.
