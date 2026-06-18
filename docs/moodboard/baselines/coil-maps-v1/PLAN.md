# coil-maps-v1 — Baked normal/AO on hero coil metals

**Branch:** `fix/coil-maps-v1`  
**Base:** `main` post **hdr-pmrem-v1** merge (authored HDR PMREM live; `STAGE_ENV_INTENSITY_HDR = 0.56`)  
**Backlog:** master-audit-v1 P1 **#5** — baked normal/AO maps (biggest material jump without glTF migration)  
**Research:** `docs/moodboard/research/cinematic-three-v1.md` §2 Option B (procedural geo + tileable maps)  
**MANIFEST frames:** `step-01` (idle metal detail read), `step-02` (copper bands visible under arcs)  
**Score target:** Coil materials **3.5 → 4.0** on torus crown + mid-column band read; hold hdr-pmrem IBL regressions

---

## Problem summary

Post **hdr-pmrem-v1**, metals pick up authored window spill and readable specular, but hero coil surfaces remain **flat hex albedo** on procedural `MeshPhysicalMaterial`. Audit agents scored torus **3/5**, band rings **3/5**, column **2/5**: PR24 geometry (rivets, grooves, 6 copper rings) exists but is **sub-pixel** at 7 m hero distance because there is no micro-normal or AO contrast.

Current state in `teslaCoilMaterials.ts` — no `normalMap`, `aoMap`, or `roughnessMap` anywhere in `src/three/`:

| Material | color | metalness | roughness | envMapIntensity |
|----------|-------|-----------|-----------|-----------------|
| `torus` | `#917a58` | 1.0 | 0.38 | **1.12** |
| `copper` | `#c07840` | 1.0 | 0.26 | **1.05** |
| `cageSteel` | `#363430` | 1.0 | 0.58 | **0.85** |

**Goal:** Ship **512² tileable** normal + AO maps for torus brass, copper column/bands, and steel cage/railing — assign to existing materials without glTF migration or band geometry extrusion (P1 **#6**).

---

## Scope (IN)

| Surface group | Meshes | Material slot | Map set |
|---------------|--------|---------------|---------|
| **Torus terminal** | Main torus + groove rings (`TeslaCoil.ts`, `createCoilTorusDetail.ts`) | `torus` | **brass** |
| **Copper column / bands** | Secondary band rings (`createSecondaryBandRings.ts`); shared `copper` mat | `copper` | **copper** |
| **Steel cage** | Workshop railing posts + rail + finials (`createWorkshopRailing.ts`) | **`cageSteel`** (wire off copper clone) | **steel** |

### UV / tiling policy

Procedural primitives already emit UVs. **No geometry module changes** in v1 except optional `material.map.repeat` assignment after load:

| Primitive | Default repeat (512 tile) | Notes |
|-----------|---------------------------|-------|
| Torus tube | **`(8, 4)`** | Horizontal brush marks on crown |
| Copper `RingGeometry` | **`(6, 1)`** | Radial scratch around hoop |
| Cage cylinders / torus rail | **`(3, 4)`** | Fine pitting on posts |

Verify seam-free tiling in script output before commit.

---

## Asset strategy — generated 512 maps

**Why generated, not Blender bake:** Coil is parametric; rebake-on-geometry-change is expensive. Procedural tileable maps give repeatable micro-detail without UV unwrapping a sculpt. Owner can swap hand-authored PNGs later without loader changes.

### Repo paths

```
public/textures/coil/
  brass-normal.jpg      # OpenGL normal, RGB
  brass-ao.jpg            # R channel, linear
  copper-normal.jpg
  copper-ao.jpg
  steel-normal.jpg
  steel-ao.jpg
```

| Field | Value |
|-------|-------|
| Resolution | **512 × 512** per map |
| Format | **JPEG** quality **92** (normals + AO); PNG acceptable if banding |
| Color space | Normals: **NoColorSpace**; AO: **NoColorSpace** |
| Albedo | **None** — normal + AO only in v1 |
| Total download | **~6 files**, **~180–350 KB** gzip (estimate) |
| Anisotropy cap | **4** on full tier (per `src/three/AGENTS.md`) |

### Generator — `scripts/generate-coil-surface-maps.mjs`

Node script (no new npm deps — prefer stdlib-only PNG/JPEG write; `sharp` only with owner approval). Commit pre-generated JPEGs from a one-time local script run.

**Outputs:** six files under `public/textures/coil/`.

| Map | Procedural recipe (starting point) |
|-----|-------------------------------------|
| **brass-normal** | Multi-octave FBM **+ horizontal streak** (anisotropic brush); seam wrap **toroidal** |
| **brass-ao** | Curvature proxy from normal magnitude + rivet/groove darkening mask (procedural dots/lines) |
| **copper-normal** | Tighter FBM + **helical scratch** bias (45°) |
| **copper-ao** | Band-gap dark lines (horizontal stripes) + edge wear |
| **steel-normal** | Coarser FBM, lower amplitude (pitted cast steel) |
| **steel-ao** | Contact-darkening + sparse rust speckle (**≤ 8%** coverage) |

**Regen command (document in script header):**

```bash
node scripts/generate-coil-surface-maps.mjs
```

Commit generated JPEGs — CI does not run generator unless owner adds a check later.

---

## Module split — `createCoilSurfaceMaps.ts`

**Why:** Async texture lifecycle + dispose belongs in `src/three/scenes/coil/`, mirroring `createStageEnvironment.ts` pattern (`src/three/AGENTS.md` cleanup rule).

| Path | Role |
|------|------|
| **`src/three/scenes/coil/createCoilSurfaceMaps.ts`** | **NEW** — async loader, repeat setup, dispose |
| `src/three/scenes/coil/teslaCoilMaterials.ts` | **EDIT** — `applyCoilSurfaceMaps()`, exported numeric constants |
| `src/three/scenes/TeslaCoil.ts` | **EDIT** — expose `applyCoilSurfaceMaps(maps)` on coil instance |
| `src/three/createHeroExperience.ts` | **EDIT** — parallel load with HDR or after stage boot |
| `src/three/scenes/coil/createWorkshopRailing.ts` | **EDIT** — accept `cageSteel` mat instead of `copperMat` clone |
| `src/three/AGENTS.md` | **EDIT** — coil map constants + tier note |

### Factory contract

```ts
export interface CoilSurfaceMapSet {
  normal: Texture
  ao: Texture
  repeat: readonly [number, number]
}

export interface CoilSurfaceMaps {
  brass: CoilSurfaceMapSet
  copper: CoilSurfaceMapSet
  steel: CoilSurfaceMapSet
  dispose(): void
}

export function loadCoilSurfaceMaps(): Promise<CoilSurfaceMaps>
```

```ts
export function applyCoilSurfaceMaps(
  materials: TeslaCoilMaterials,
  maps: CoilSurfaceMaps,
  railingMat: MeshPhysicalMaterial
): void
```

Structured events: `coil_maps_load_start` / `coil_maps_load_complete` with `duration_ms`, `tier`, `map_count: 6`.

### Lifecycle (match hdr-pmrem-v1)

1. **Sync boot:** `createTeslaCoilMaterials()` — flat PBR, no maps (current).
2. **Full tier:** `loadCoilSurfaceMaps()` in `createHeroExperience`; on resolve call `stage.teslaCoil.applyCoilSurfaceMaps(maps)`.
3. **Lite tier (`<800px`):** **Skip load** — zero extra textures, flat materials acceptable on mobile.
4. **Dispose:** generation guard + `texture.dispose()` on teardown / Strict Mode remount (same pattern as `hdrLoadGeneration`).

Do **not** block first frame on maps; hero renders one frame flat if needed.

---

## Numeric tuning — `normalScale` + `aoMapIntensity`

Hold hdr-pmrem **envMapIntensity** values unless probe washout. Tune maps only in this PR.

### Per-material assignment

| Material | Map | `normalMap` repeat | **`normalScale` (x, y)** | **`aoMapIntensity`** | Hold |
|----------|-----|-------------------|--------------------------|----------------------|------|
| `torus` | brass | **(8, 4)** | **(1.20, 0.85)** | **1.00** | `envMapIntensity` **1.12**, `anisotropy` **0.75** |
| `copper` | copper | **(6, 1)** | **(1.00, 1.00)** | **1.15** | `envMapIntensity` **1.05** |
| `cageSteel` / railing | steel | **(3, 4)** | **(0.85, 0.85)** | **0.80** | `envMapIntensity` **0.85** |

**Not mapped in v1:** `platform`, `steel`, `finial`, `core`, `base`, pedestal wood, side pipe, insulation gaps, `hotRim`.

### Sweep bounds (if capture fails)

| Parameter | Start | Range | Retreat |
|-----------|-------|-------|---------|
| Torus `normalScale.x` | **1.20** | **0.90 – 1.45** | Lower if torus lum **> 95** |
| Torus `aoMapIntensity` | **1.00** | **0.70 – 1.25** | Lower if crown crushes to black |
| Copper `normalScale` | **1.00** | **0.75 – 1.25** | — |
| Copper `aoMapIntensity` | **1.15** | **0.90 – 1.40** | Raise if band gaps still invisible |
| Steel `normalScale` | **0.85** | **0.60 – 1.10** | — |
| Steel `aoMapIntensity` | **0.80** | **0.55 – 1.00** | — |

**Do not** compensate with emissive on metals (hdr-pmrem policy).

### Regression holds (hdr-pmrem-v1 — do not retune)

| Parameter | Value |
|-----------|-------|
| `scene.environmentIntensity` (full) | **0.56** |
| Bloom Profile C | threshold **2.15**, base **0.85**, ramp **1.05** |
| Ambient / fill / rim | **0.088 / 0.48 / 0.58** |
| Wall/beam `envMapIntensity` | **0.36** |

---

## Files to change (strict scope)

| Path | Change |
|------|--------|
| `scripts/generate-coil-surface-maps.mjs` | **ADD** — procedural 512 map generator |
| `public/textures/coil/*.jpg` | **ADD** — six committed maps |
| `src/three/scenes/coil/createCoilSurfaceMaps.ts` | **ADD** — loader + dispose |
| `src/three/scenes/coil/teslaCoilMaterials.ts` | **EDIT** — apply helper + constants |
| `src/three/scenes/TeslaCoil.ts` | **EDIT** — `applyCoilSurfaceMaps` export |
| `src/three/scenes/coil/createWorkshopRailing.ts` | **EDIT** — `cageSteel` wiring |
| `src/three/createHeroExperience.ts` | **EDIT** — async map load + dispose guard |
| `src/three/AGENTS.md` | **EDIT** — coil map tier table |
| `docs/moodboard/baselines/coil-maps-v1/capture.mjs` | **ADD** — copy hdr-pmrem harness + step-02 |
| `docs/moodboard/baselines/coil-maps-v1/probe-coil-maps.mjs` | **ADD** — extend probe-metal metrics |

**Do not touch:** `Camera.ts`, `Composer.ts`, `bloomConstants.ts`, `createStageEnvironment.ts`, floor shader / `WorkshopFloor.ts`, `createSecondaryBandRings.ts` geometry, `createCoilColumnCore.ts`, `createCoilTorusDetail.ts` mesh counts, `WorkshopShell.ts`, `WorkshopLighting.ts`.

---

## Acceptance criteria

Verify **desktop full tier**, port **3025**, VOID camera. Artifacts in `docs/moodboard/baselines/coil-maps-v1/`.

### Primary gates — step-01 idle metal detail read

| Gate | Bar |
|------|-----|
| **Torus micro-detail** | Brass **banding + specular breakup** visible on webgl capture — not satin gold donut (`MANIFEST step-01 geometry`; agent-15) |
| **Torus luminance probe** | `coilTorus` ROI lum **80–92** (8-bit) — **hold hdr-pmrem** |
| **Torus local contrast** | `coilTorusContrast` (ROI std-dev of 8-bit lum) **≥ 0.045** |
| **Cool identity** | Dormant cool blue workshop; no violet overload (`MANIFEST step-01 color`) |
| **Workshop volume** | Window lum **≥ 52**, beams **≥ 48**, `propPeaks.total ≥ 2`, `upperThird` darkRatio guard |
| **No global washout** | Idle bloom knee unchanged; `floor_mid` **≤ 0.20** |

### Primary gates — step-02 copper bands under arcs

| Gate | Bar |
|------|-----|
| **Arc presence** | `charge(3)` — **2–4** arc slots visible; downward trunks torus → mid column (`MANIFEST step-02 vfx`) |
| **Copper band read** | **≥ 4** horizontal luminance peaks in column ROI (`copperBandPeaks`) OR visual sign-off on `click03-step-02-webgl.png` |
| **Copper column probe** | `copperColumn` ROI mean lum **≥ 0.22** (hdr-pmrem target was **≥ 0.18**; maps should lift without geometry PR) |
| **Arc vs copper contrast** | Arc cores `#7ec4ff` readable against copper specular — not swallowed by normal highlights |
| **Steel cage read** | Railing posts/rail show **pitted specular** catch (qualitative on step-02 webgl) |

### Regression smoke (document, not retune)

| Gate | Bar |
|------|-----|
| `step-03` @ click 6 | Arc legibility — not primary gate; smoke only |
| `step-05` column-white-ratio | **≤ 0.40** at sinceDet≈2.5s — smoke only |
| Lite tier @ 390×844 | No map fetch; flat materials boot; fps stable |
| `npm run typecheck` | PASS |

### Ship artifacts

| Artifact | Required |
|----------|----------|
| `REPORT.md` | Dual fidelity summary |
| `click00-step-01-{full,webgl}.png` | Idle |
| `click03-step-02-webgl.png` | Signal arcs @ click 3 |
| `probe-coil-maps.json` | Torus + column + contrast metrics |
| `ref-step-01-intro-idle.jpg`, `ref-step-02-signal-arcs.jpg` | Copied from moodboard |

---

## Capture harness (from hdr-pmrem-v1)

Copy `docs/moodboard/baselines/hdr-pmrem-v1/capture.mjs` and extend for step-02.

### `capture.mjs`

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-maps-v1/capture.mjs
```

| Step | Action | Output |
|------|--------|--------|
| 1 | `goto` + wait `__arcQA` + DOM hide CSS | — |
| 2 | `reset()`, wait **5000 ms** (hdr boot + map load) | — |
| 3 | Viewport **1440×900** | — |
| 4 | Screenshot idle | `click00-step-01-full.png`, `click00-step-01-webgl.png` |
| 5 | `charge(3)`, wait **2000 ms** | `click03-step-02-webgl.png` |
| 6 | Copy refs | `ref-step-01-*.jpg`, `ref-step-02-*.jpg` |

### `probe-coil-maps.mjs`

Adapt `hdr-pmrem-v1/probe-metal.mjs` — retain ROIs, add metrics:

| ROI / metric | Region | Pass bar |
|--------------|--------|----------|
| `coilTorus` | Torus crown center | lum **80–92** |
| `coilTorusContrast` | Same ROI | std-dev **≥ 0.045** |
| `copperColumn` | Mid column winding | mean **≥ 0.22** |
| `copperBandPeaks` | Horizontal scan column ROI | peaks **≥ 4** |
| `upperThird` | Back wall | darkRatio **≥ 0.05** |
| `propPeaks.total` | Lower thirds | **≥ 2** |

---

## Out of scope

| Item | Reason |
|------|--------|
| **Floor normal/AO** | Separate ticket — `workshopMaterials.ts` / floor shader |
| **Copper band geometry extrusion** | P1 **#6** / PR24 contrast pass — tube width, rivet scale |
| **glTF / KTX2 migration** | Research Option A — showroom phase |
| **`clearcoatNormalMap`** | Stretch — evaluate after base normal read |
| **`roughnessMap`** | v2 — normal+AO sufficient for v1 ROI |
| **Platform / pedestal / finial maps** | Not hero read at 7 m |
| **Bloom / composer / HDR retune** | hdr-pmrem-v1 closed |
| **Insulation column color pass** | Geometry/contrast — P1 #6 |

---

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Normal too strong → torus lum **> 95** | Medium | Lower `normalScale.x` to **0.95**; do not drop env intensity first |
| AO crushes copper to black column | Medium | Cap copper `aoMapIntensity` at **1.00** |
| Maps flash after 1–2 flat frames | Low | Acceptable; log `coil_maps_load_complete` |
| Ring UV stretch on bands | Medium | Verify repeat **(6,1)** in capture; adjust repeat not geometry |
| Railing material swap breaks heat tick | Low | Railing stays non-emissive; heat only on `copper` winding mat |
| Lite/full divergence | Low | Document skip policy in AGENTS.md |

---

## Implementation order

1. **`scripts/generate-coil-surface-maps.mjs`** → commit six JPEGs under `public/textures/coil/`.
2. **`createCoilSurfaceMaps.ts`** — loader, repeat, dispose.
3. **`teslaCoilMaterials.ts`** — constants + `applyCoilSurfaceMaps`.
4. **`createWorkshopRailing.ts`** — wire `cageSteel` + steel maps.
5. **`TeslaCoil.ts` + `createHeroExperience.ts`** — async apply + generation guard.
6. **Capture + probe** — step-01 + step-02; `probe-coil-maps.json`.
7. **`AGENTS.md` + REPORT.md`** — ship gate.

---

## Key numbers (quick reference)

| # | Constant | Value |
|---|----------|-------|
| 1 | Map resolution | **512 × 512** |
| 2 | Map count / path | **6** → `public/textures/coil/` |
| 3 | Generator | `scripts/generate-coil-surface-maps.mjs` |
| 4 | Loader module | `createCoilSurfaceMaps.ts` |
| 5 | Torus normalScale | **(1.20, 0.85)** |
| 6 | Torus aoMapIntensity | **1.00** |
| 7 | Torus UV repeat | **(8, 4)** |
| 8 | Copper normalScale | **(1.00, 1.00)** |
| 9 | Copper aoMapIntensity | **1.15** |
| 10 | Copper UV repeat | **(6, 1)** |
| 11 | Steel normalScale | **(0.85, 0.85)** |
| 12 | Steel aoMapIntensity | **0.80** |
| 13 | Steel UV repeat | **(3, 4)** |
| 14 | Torus lum gate (step-01) | **80–92** |
| 15 | Torus contrast gate | std-dev **≥ 0.045** |
| 16 | Copper column lum gate | **≥ 0.22** |
| 17 | Copper band peaks (step-02) | **≥ 4** |
| 18 | Capture viewport / port | **1440×900**, **3025** |
| 19 | Boot wait / step-02 wait | **5000 ms / 2000 ms** |
| 20 | step-02 click | **`charge(3)`** |
| 21 | Lite tier skip maps | **`<800px`** width |
| 22 | Texture anisotropy cap | **4** |

---

## References

- `docs/moodboard/baselines/main-audit-v1/SYNTHESIS.md` — P1 #5 backlog
- `docs/moodboard/baselines/hdr-pmrem-v1/PLAN.md` — capture harness + probe ROIs
- `docs/moodboard/baselines/hdr-pmrem-v1/capture.mjs` — harness template
- `docs/moodboard/baselines/main-audit-v1/agents/agent-15-coil-torus.md` — torus normal-map fix note
- `docs/moodboard/baselines/main-audit-v1/agents/agent-18-band-rings.md` — band visibility gap
- `docs/moodboard/research/cinematic-three-v1.md` — §2 Option B
- `src/three/scenes/coil/teslaCoilMaterials.ts` — current PBR baseline
- `src/three/scenes/environment/createStageEnvironment.ts` — async load pattern
- `src/three/AGENTS.md` — IBL tier constants (post hdr-pmrem-v1)
