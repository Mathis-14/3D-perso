# Designer A — Coil Maps v1 Tuning Card

**Baseline:** `coil-maps-v1` (inherits `hdr-pmrem-v1` @ composite **3.9 / 5**, metal IBL **PARTIAL PASS**)  
**Frame:** `step-01` (primary); regression `step-02`, `step-03`  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`, `docs/moodboard/v1/step-02-signal-arcs.jpg`  
**hdr-v1 captures:** `docs/moodboard/baselines/hdr-pmrem-v1/click00-step-01-webgl.png`, `click06-step-03-webgl.png`  
**hdr-v1 probes:** `docs/moodboard/baselines/hdr-pmrem-v1/probe-metal.json`  
**Camera preset:** Void idle `(0, 1.00, 7.20)` FOV **36** — **unchanged**  
**Score target:** **4.2 / 5** composite; **geometry / materials** row **3.5 → 4.0** (torus weathering + copper band stack)  
**Backlog:** master-audit-v1 P1 **#5** — baked normal/AO maps (coil metals only; floor deferred)  
**Sources:** `hdr-pmrem-v1/REPORT.md`, `DESIGNER-A.md`, `FIDELITY-A.md`, `main-audit-v1/agents/agent-15-coil-torus.md`, `agent-16-coil-column.md`, `agent-17-coil-materials.md`, `agent-18-band-rings.md`, `docs/moodboard/research/cinematic-three-v1.md` §2 Option B, `teslaCoilMaterials.ts`, `createCoilTorusDetail.ts`, `createSecondaryBandRings.ts`, `teslaCoilConstants.ts`

---

## Executive summary

`hdr-pmrem-v1` delivered directional IBL specular on coil metals but probes still land **flat**: torus ROI **0.291** (~74/255, bar **80–92**); copper column **0.167** (bar **≥ 0.18**). PR24 geometry (rivets, grooves, band rings) is **sub-pixel** at VOID distance because materials are uniform `MeshPhysicalMaterial` hex fills with **no** `normalMap` / `aoMap`.

`coil-maps-v1` is a **narrow texture pass** — Blender-baked **normal + AO** on hero coil metals only. Procedural meshes stay; UVs are added per mesh family; maps ship as PNG in v1 (KTX2 UASTC deferred). **No** IBL, bloom, fog, prop, or camera changes.

| Region | hdr-v1 post | coil-maps-v1 target | Est. lift |
|--------|------------:|--------------------:|----------:|
| Torus / brass terminal | 3.0 | **4.0** | **+1.0** |
| Copper band stack | 2.5 | **3.8** | **+1.3** |
| Steel / platform base | 2.8 | **3.5** | +0.7 |
| Materials / metals (row) | 3.5 | **4.0** | +0.5 |
| Color (cool identity) | 4.0 | **4.0** | 0 (KEEP) |
| Workshop env | 3.9 | **3.9** | 0 (KEEP) |
| **Composite** | **3.9** | **4.2** | **+0.3** |

**Coil guardrail:** `coilTorus` 8-bit lum **82–92** (hdr-v1 band); crown position **12% ± 2%** from top; no idle bloom halo on torus rim at `BLOOM_THRESHOLD 2.15`.

**Ship gate:** Torus shows **≥ 2** separable specular/micro-contrast bands at idle webgl; column horizontal scan **≥ 3** copper-band peaks; `probe-metal.json` torus **≥ 0.314**, column **≥ 0.20** — without raising `environmentIntensity` above hdr-v1 lock.

---

## Art pipeline contract (bake targets, not runtime code)

Why: procedural coil has no UVs today. Maps are useless until UV unwrap + bake pipeline is agreed.

| Mesh family | Source module | UV strategy | Atlas size (full) | Atlas size (lite) |
|-------------|---------------|-------------|-------------------|-------------------|
| **Torus crown** | `TorusGeometry` + `createCoilTorusDetail` grooves | Cylindrical unwrap; seam at −X; groove rings share atlas tile | **2048²** | **1024²** |
| **Copper band stack** | `createSecondaryBandRings` `RingGeometry` | Radial strip per band → stacked rows in one atlas | **2048²** | **1024²** (shared 1k) |
| **Platform / barrel steel** | `TeslaCoil.ts` platform meshes | Planar + cylindrical hybrid; rivet islands in margin | **2048²** | **1024²** |
| **Cage / railing steel** | — | **OUT OF SCOPE v1** | — | — |

**Bake outputs per family (PNG v1):**

| Map | Color space | Bit depth | Notes |
|-----|-------------|-----------|-------|
| `*_normal.png` | Linear | 8-bit OK; 16-bit preferred for torus brush | OpenGL Y+; no baked lighting |
| `*_ao.png` | Linear | 8-bit | Multiply-only; crevice weight **0.35–0.55** in grooves |
| `*_roughness.png` | Linear | 8-bit | **Optional v1** — defer if bake time tight |

**Repo paths (v1 convention):**

```
public/textures/coil/torus_normal.png
public/textures/coil/torus_ao.png
public/textures/coil/copper_bands_normal.png
public/textures/coil/copper_bands_ao.png
public/textures/coil/platform_normal.png
public/textures/coil/platform_ao.png
```

**Bake reference scale:** 1 UV unit ≈ **4 mm** on torus outer surface at `TORUS_TUBE_RADIUS=0.16` — micro-scratch wavelength **1.5–3.5 mm** in world space for 7 m camera read.

---

## hdr-v1 disposition (KEEP / FIX / REVERT)

| Region | KEEP (do not regress) | FIX (coil-maps-v1 scope) | REVERT |
|--------|----------------------|--------------------------|--------|
| **IBL** | HDR PMREM, `environmentIntensity` **0.56**, rotation lock | — | — |
| **Per-metal env** | Torus **1.12**, copper **1.05**, steel **0.90** | — | — |
| **Emissive policy** | PR23 zero baseline on torus/steel; `applyCopperHeat` only on copper | — | — |
| **Albedo hex** | Directionally correct warm metals | Minor darken **only** if AO stack lifts mids | — |
| **Geometry** | PR24 rivets, grooves, band rings, anchors | — | — |
| **Materials** | `MeshPhysicalMaterial` stack | Add `normalMap`, `aoMap`, UVs | — |
| **Bloom / exposure** | Profile C constants | — | — |
| **Workshop / floor** | All hdr-v1 + workshop-env-v3 | **HOLD** — floor maps separate PR | — |

**Nothing to REVERT** from hdr-v1 — maps layer on top of IBL, not replace it.

---

## Priority order

| Priority | Cluster | Ship gate unlocked |
|----------|---------|-------------------|
| **P0** | Torus UV + normal/AO bake + assign | MANIFEST `step-01 geometry` brass/copper torus read |
| **P0** | Copper band atlas + assign | Column band stack visible idle; `copperColumn` probe **≥ 0.20** |
| **P1** | Platform steel normal/AO | Base rivet pockets + cast grain at pedestal |
| **P1** | `normalScale` / `aoMapIntensity` sweep | Torus micro-contrast without specular blowout |
| **P2** | Optional roughness map on torus | Anisotropic brush without raising `anisotropy` past **0.85** |
| **Defer** | Cage/railing maps, KTX2 UASTC, clearcoatNormalMap | v2 / production LCP |

---

## Region tuning card

### 1. Torus crown (brass terminal) — **P0**

**Ref:** Weathered brass donut with horizontal brush marks, dual seam grooves, oxidation in tube crevice, dull patina — not satin gold.

**hdr-v1 failure:** Flat `#917a58` + `anisotropy 0.75` reads game-clean; PR24 groove/rivet geometry invisible at capture distance.

| Parameter | Module | hdr-v1 landed | **coil-maps-v1 target** | Rationale |
|-----------|--------|---------------|-------------------------|-----------|
| `normalMap` | `teslaCoilMaterials.ts` → `torus` | **none** | **`torus_normal.png`** | Horizontal scratch + groove bevels |
| `aoMap` | same | **none** | **`torus_ao.png`** | Crevice darken under crown; seam pockets |
| `normalScale.x` | same | **1.0** (default) | **`1.35`** | Strong micro-read at 7 m; tangential brush |
| `normalScale.y` | same | **1.0** | **`1.20`** | Slightly softer poloidal detail |
| `aoMapIntensity` | same | **1.0** (default) | **`0.92`** | Avoid black crevice; keep crown lum in band |
| `color` (albedo) | same | `#917a58` | **`#8a7048`** | −5% luminance post-AO; bronze patina |
| `roughness` | same | **0.38** | **`0.42`** | Maps add specular breakup; slight base bump |
| `clearcoat` | same | **0.15** | **`0.12`** | Reduce mirror cap over normals |
| `clearcoatRoughness` | same | **0.35** | **`0.42`** | Wider highlight lobe |
| `anisotropy` | same | **0.75** | **`0.55`** | Let normal map carry directionality |
| `anisotropyRotation` | same | **0** | **`0.25 rad`** | Align brush with groove seam |
| `envMapIntensity` | same | **1.12** | **`1.12` HOLD** | IBL unchanged — maps provide contrast |
| `metalness` | same | **1.0** | **HOLD** | — |

**Bake content targets (artist checklist):**

| Feature | World scale | Normal strength in bake | AO target |
|---------|-------------|-------------------------|-----------|
| Horizontal brush streaks | **1.5–2.5 mm** spacing | **0.4–0.6** (moderate) | — |
| Dual groove rings (`±0.06` Y) | **3 mm** depth read | **0.8–1.0** bevel | **0.45** in groove floor |
| 24 rim rivets | `SphereGeometry 0.012` | **0.9** dimple normal | **0.50** pocket |
| Tube underside crevice | inner torus | **0.7** | **0.55** |

**Acceptance cues (automated + visual):**

| Probe / cue | hdr-v1 | **coil-maps-v1 bar** |
|-------------|--------|----------------------|
| `coilTorus` ROI mean (norm) | **0.291** | **0.314–0.361** (80–92/255) |
| Torus ROI lum **local σ** (2px sample grid) | **~0.018** | **≥ 0.042** |
| Torus crown **band count** (horizontal scan y≈12% H) | **1** (flat) | **≥ 2** separable peaks |
| Idle torus bloom halo | none | **none** @ threshold **2.15** |
| Groove readability (visual) | FAIL | **PASS** — two dark seam lines on crown |

**Expected lift:** torus region **3.0 → 4.0** (+1.0).

---

### 2. Copper band stack — **P0**

**Ref:** 5–6 polished copper hoops with dark insulation gaps; specular edge lines on band faces; rivet catch.

**hdr-v1 failure:** Shared flat copper material; bands flush with `#141008` insulation — column reads as matte black pillar (`copperColumn` **0.167**).

| Parameter | Module | hdr-v1 landed | **coil-maps-v1 target** | Rationale |
|-----------|--------|---------------|-------------------------|-----------|
| `normalMap` | `teslaCoilMaterials.ts` → `copper` | **none** | **`copper_bands_normal.png`** | Band edge bevel + circumferential scratch |
| `aoMap` | same | **none** | **`copper_bands_ao.png`** | Gap shadow between hoops |
| `normalScale` | same | **(1, 1)** | **`(1.15, 1.15)`** | Band edge catch without copper heat blowout |
| `aoMapIntensity` | same | **1.0** | **`1.05`** | Slight gap deepen — separates from insulation |
| `color` | same | `#c07840` | **`#b86e38`** | Warm copper; maps add variation |
| `roughness` | same | **0.26** | **`0.30`** | Polished but not mirror |
| `clearcoat` | same | **0.05** | **`0.08`** | Thin oil sheen on bands |
| `envMapIntensity` | same | **1.05** | **`1.05` HOLD** | — |
| Insulation gap `color` | `createSecondaryBandRings.ts` | `#141008` | **`#0e0a06`** | **−8%** vs core — depth cue without new map |
| Band mesh | same | flat `RingGeometry` | **HOLD geometry** | Normal bevel simulates extrusion |

**Band atlas layout (6 full-tier rings):**

| Atlas row | `SECONDARY_RING_Y` index | Normal content | AO content |
|-----------|--------------------------|----------------|------------|
| 0 | 0, 1 | Outer bevel **0.6** + scratch **0.35** | Gap shadow **0.40** |
| 1 | 2, 3 | Same | Gap **0.42** |
| 2 | 4, 5 | Same + rivet dimples **0.85** | Rivet pocket **0.48** |

**Acceptance cues:**

| Probe / cue | hdr-v1 | **coil-maps-v1 bar** |
|-------------|--------|----------------------|
| `copperColumn` ROI mean (norm) | **0.167** | **≥ 0.20** (target **0.22–0.28**) |
| Column mid scan band peaks (y≈38% H, x 44–56% W) | **0–1** | **≥ 3** peaks @ threshold **0.04** |
| Band vs insulation Δ (adjacent columns) | **&lt; 6** (8-bit) | **≥ 12** at band centerlines |
| `applyCopperHeat` @ signal (`copperT≈0.15`) | invisible | warm edge visible on **≥ 2** bands |
| `step-03` arc contrast on column | PASS | **PASS** — no milky halo regression |

**Expected lift:** copper stack **2.5 → 3.8** (+1.3).

---

### 3. Platform / barrel steel — **P1**

**Ref:** Cast-iron pedestal with rivet grid, wood cap separation, barrel stave grain at base.

| Parameter | Module | hdr-v1 landed | **coil-maps-v1 target** | Rationale |
|-----------|--------|---------------|-------------------------|-----------|
| `normalMap` | `teslaCoilMaterials.ts` → `steel` / `platform` | **none** | **`platform_normal.png`** | Cast grain + rivet dimples |
| `aoMap` | same | **none** | **`platform_ao.png`** | Rivet pockets, barrel ring shadows |
| `normalScale` | same | **(1, 1)** | **`(0.95, 0.95)`** | Subtle — don't compete with torus |
| `aoMapIntensity` | same | **1.0** | **`0.88`** | Pedestal stays dark anchor |
| `color` | same | `#484038` | **`#443c34`** | HOLD direction |
| `roughness` | same | **0.48** | **`0.52`** | Cast iron, not brushed |
| `envMapIntensity` | same | **0.90** | **`0.90` HOLD** | — |

**Acceptance cues:**

| Cue | hdr-v1 | **coil-maps-v1 bar** |
|-----|--------|----------------------|
| Platform rivet ROI (lower coil, y 78–88% H) local peaks | **0** | **≥ 4** peaks @ threshold **0.03** |
| Pedestal mean lum vs floor_mid | darker | **HOLD** — pedestal **≤ 0.14** norm |
| Wood cap edge | soft | AO dark line **≥ 10** (8-bit) Δ at cap seam |

**Expected lift:** platform **2.8 → 3.5** (+0.7).

---

### 4. Regions held at hdr-v1 (no coil-maps-v1 edits)

| Region | hdr-v1 score | Action |
|--------|-------------:|--------|
| Workshop shell / fog / props | 3.9 | **KEEP** |
| IBL intensity / rotation | — | **KEEP** **0.56** |
| Bloom Profile C | — | **KEEP** threshold **2.15** |
| `applyCopperHeat` curve | — | **KEEP** — verify visibility only |
| Cage / railing materials | 3.0 | **KEEP** flat v1 — maps v2 |
| Floor shader | 4.0 | **KEEP** — separate floor-maps PR |
| Camera | — | **KEEP** void preset |

---

## Texture sampling rules

| Rule | Value | Why |
|------|-------|-----|
| `texture.anisotropy` | **4** full / **2** lite | Research doc cap; hero metals only |
| `texture.wrapS/T` | `RepeatWrapping` on bands; `ClampToEdgeWrapping` on torus seam | No seam bleed on crown |
| Mipmaps | **on** | Required at DPR 1.5 |
| `colorSpace` on normal/AO | `NoColorSpace` (linear) | Three.js r170 physical material contract |
| Max VRAM budget (coil maps) | **≤ 12 MB** decoded full tier | 3× 2048² RGBA ≈ 48 MB raw — use PNG compression; target **&lt; 4 MB** on wire |

---

## Implementation map (modules — no code in this card)

| Priority | Module | Touch |
|----------|--------|-------|
| **P0** | Procedural UV pass on torus + band `RingGeometry` | Unwrap before bake |
| **P0** | `public/textures/coil/*` | Add PNG assets + README cite |
| **P0** | `teslaCoilMaterials.ts` | Assign maps; tune `normalScale` / `aoMapIntensity` |
| **P0** | `createHeroExperience.ts` or coil factory | Texture load + dispose in cleanup |
| **P1** | `createSecondaryBandRings.ts` | Insulation gap color tweak only |
| **P1** | `docs/moodboard/baselines/coil-maps-v1/` | Capture + extended probes |
| **Defer** | `workshopMaterials.ts`, cage/railing | Floor + cage maps v2 |

**Do not touch:** `createStageEnvironment.ts`, `Composer.ts`, `bloomConstants.ts`, `WorkshopLighting.ts`, `Camera.ts`, `WorkshopProps.ts`.

**Verify:** `npm run typecheck`; capture `step-01` desktop **1440×900** webgl; `probe-metal.mjs` + `probe-coil-maps.mjs` on webgl PNG.

---

## Top 5 changes (ranked)

| Rank | Numeric change | Region | Impact | Effort |
|------|----------------|--------|--------|--------|
| **1** | Torus **`normalScale (1.35, 1.20)`** + **`aoMapIntensity 0.92`** | Torus | Crown micro-contrast; groove/rivet read | M |
| **2** | Copper band atlas **2048²** + **`normalScale 1.15`** | Column | **≥ 3** band peaks; column probe **≥ 0.20** | M |
| **3** | Torus albedo **`#917a58 → #8a7048`** + **`anisotropy 0.75 → 0.55`** | Torus | Patina without IBL retune | S |
| **4** | Insulation gap **`#141008 → #0e0a06`** | Column | Band/gap separation without geometry | S |
| **5** | Platform **`normalScale 0.95`**, **`aoMapIntensity 0.88`** | Base | Rivet pockets at pedestal | M |

---

## Score projection

| Region | hdr-v1 post | coil-maps-v1 est. | Δ |
|--------|------------:|------------------:|--:|
| Torus / brass | 3.0 | **4.0** | +1.0 |
| Copper band stack | 2.5 | **3.8** | +1.3 |
| Platform steel | 2.8 | **3.5** | +0.7 |
| Materials row (MANIFEST) | 3.5 | **4.0** | +0.5 |
| Workshop / color / camera | 3.9–4.0 | **HOLD** | 0 |
| **step-01 composite** | **3.9** | **4.2** | **+0.3** |

**MANIFEST gates (projected):**

| Gate | hdr-v1 | coil-maps-v1 est. |
|------|--------|-------------------|
| `step-01 geometry` — brass/copper torus read | PARTIAL | **PASS** |
| `step-01 geometry` — copper band stack | FAIL | **PASS** (≥ 3 peaks) |
| `step-02` — secondary bands / helix read | PARTIAL | **PASS** |
| `propPeaks.total ≥ 2` | PASS (**21**) | PASS (regression) |
| `coilTorus` lum band | PARTIAL (**74**) | **PASS** (**80–92**) |

Rows still **partial** at 4.2: cage/railing maps, floor PBR maps, volumetric god-rays — defer.

---

## Designer A sign-off criteria

- [ ] Torus `normalMap` + `aoMap` assigned; groove + brush marks visible on webgl idle
- [ ] Copper band `normalMap` + `aoMap` assigned; **≥ 3** horizontal band peaks on column scan
- [ ] `probe-metal.json`: `coilTorus` **≥ 0.314**; `copperColumn` **≥ 0.20**
- [ ] Torus ROI local σ **≥ 0.042** (`probe-coil-maps.json`)
- [ ] `environmentIntensity` **0.56 ± 0.02** — no IBL compensation for maps
- [ ] `propPeaks.total ≥ 2`; workshop volume — regression
- [ ] No idle torus bloom halo @ threshold **2.15**
- [ ] `step-02` @ `copperT≈0.15`: heat visible on **≥ 2** bands
- [ ] `step-03` arc legibility — regression PASS
- [ ] Lite tier: **1024²** atlases or shared 1k; `anisotropy` **2**; band count per lite policy
- [ ] Texture dispose on hero teardown — no Strict Mode leak

---

## Capture artifacts (coil-maps-v1)

| File | Role |
|------|------|
| `click00-step-01-webgl.png` | Primary ship gate |
| `click00-step-01-full.png` | DOM context |
| `click03-step-02-webgl.png` | Copper heat @ signal |
| `click06-step-03-webgl.png` | Arc vs metal contrast regression |
| `probe-metal.json` | ROI means vs hdr-v1 |
| `probe-coil-maps.json` | Torus σ, column band peaks, platform rivet peaks |
| `ref-step-01-intro-idle.jpg` | Copied from moodboard |

Regenerate from hdr-v1 harness pattern into `docs/moodboard/baselines/coil-maps-v1/`.

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-maps-v1/capture.mjs
node docs/moodboard/baselines/coil-maps-v1/probe-metal.mjs
node docs/moodboard/baselines/coil-maps-v1/probe-coil-maps.mjs
```

---

## Fallback ladder

| Step | Action | Trigger |
|------|--------|---------|
| 1 | Torus `normalScale` **`(1.35, 1.20) → (1.55, 1.35)`** | Torus σ **&lt; 0.038** after bake |
| 2 | Torus `normalScale` **`→ (1.15, 1.05)`** | `coilTorus` lum **&gt; 92** or bloom halo |
| 3 | Copper `aoMapIntensity` **`1.05 → 1.18`** | Band peaks **&lt; 3** |
| 4 | Copper `normalScale` **`1.15 → 1.28`** | Column probe **&lt; 0.18** |
| 5 | Torus albedo **`#8a7048 → #847040`** | Crown still reads satin gold |
| 6 | **`envMapIntensity` torus `1.12 → 1.05`** | Last resort before normal reduction — prefer albedo darken |

**Do not** combine normalScale + aoMapIntensity + albedo + IBL changes in one capture — isolate variables.

---

## MANIFEST rows affected

| Row | hdr-v1 | coil-maps-v1 intent |
|-----|--------|---------------------|
| `geometry` — brass/copper torus read | PARTIAL | **PASS** — groove + patina visible |
| `geometry` — copper band stack | FAIL | **PASS** — ≥ 3 band peaks |
| `color` — dormant cool blue | PASS | **PASS** — no warm map dominance |
| `step-02 geometry` — secondary bands | PARTIAL | **PASS** |

**Frames cited:** `step-01` (primary), `step-02` (heat), `step-03` (arc regression).
