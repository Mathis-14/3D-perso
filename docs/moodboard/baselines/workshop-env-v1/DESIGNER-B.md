# Designer B — Workshop Env Idle Tuning Card

**Date:** 2026-06-18  
**Designer:** B (independent)  
**Ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**Capture baseline:** `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png`  
**Code:** `src/three/scenes/environment/*.ts`, `src/three/scenes/Stage.ts` (fog/grid)  
**Audit inputs:** agent-07 (shell), agent-08 (lighting), agent-09 (fog), agent-10 (props)  
**Score target:** 3.5 / 5 on MANIFEST `step-01` composition + color rows  
**Current estimate:** 1.8 / 5 (void-test-stage; workshop volume unreadable)

---

## vs step-01 reference

| Region | Ref read | Capture read | Gap |
|--------|----------|--------------|-----|
| **Windows** | Tall grimy multi-pane industrial windows; cool blue wash fills upper third; frames legible | Flat grey rectangles with crosshair mullions; no spill on walls/floor | No practical light story |
| **Fog / haze** | Thick cool particulate air; crepuscular god-rays; periphery fades into depth | Uniform black void; no atmospheric volume between camera and back wall | Haze carrier missing, not just under-tuned |
| **Walls / beams** | Brick/stone texture, heavy timber posts, cavernous ceiling with readable beams | Back wall swallowed by darkness; beams invisible | Unlit wall shader + crushed exposure |
| **Props foreground** | Dense crates, papers, rope, benches in lower-third gutters | Zero peripheral silhouettes despite 12 instanced crates in code | Frustum + contrast failure |
| **Floor integration** | Solid dark stone/wood; raised circular dais; clutter on floor plane | Checkered/moiré floor dominates; workshop stone shader underexposed | Layer competition + luminance floor |

MANIFEST `step-01` acceptance: *"workshop volume readable (back wall + window glow)"* — **FAIL** today.

PR21 analyzer targets (`pr21.json`): `void-black-ratio-max` 0.35, `window-glow-luminance-min` 0.12, `prop-silhouette-count-min` 4, `floor-stone-read-min` 0.08. Capture violates all four despite registry `"PASS"` flags — metrics are not photographing the failure mode.

---

## Disagreements with typical PR21 approach

PR21 (AGENTS.md + `docs/moodboard/gaps/pr21.json`) prescribes incremental tuning: raise `FOG_BASE_DENSITY`, lerp fog toward `WINDOW_LIGHT` at 15%, bump window emissive to ~0.42, keep shaft opacity at 0.04, strengthen directionals slightly. Designer B flags these disagreements:

| PR21 default | Designer B position | Why |
|--------------|---------------------|-----|
| **Fog density up first** (0.038 → ~0.045) | **Lighting + shafts first; fog density down slightly** (0.032 idle) | FogExp2 on near-black geometry homogenizes to void-black; ref haze is *lit particulate*, not grey wash. Raising density before spill lights land only greys the checker floor (agent-09). |
| **Emissive pane as primary window read** | **Physical lights + shaft meshes as primary; emissive secondary** | Ref windows are backlit practicals with volumetric scatter, not self-lit UI panels. Emissive-only tuning caps at "grey rectangles." |
| **Shaft opacity 0.04** | **Shaft opacity 0.14–0.18, additive, depthWrite false** | 4% is below visual threshold in every capture; PR21 "PASS" on volumetric_shafts is code-presence, not screenshot fidelity. |
| **Ignore camera pose** | **Pull Z to 7.6–7.8 at idle** (partial WORKSHOP preset) | Props at z≈5.5–7.0 never enter periphery at VOID `(0,1.00,7.20)` FOV 36. MANIFEST lists Workshop `(0,1.15,8.50)` FOV 42 — PR21 never addresses frustum. |
| **Wood wall ShaderMaterial (unlit)** | **Switch to MeshStandardMaterial or add directional rim in shader** | PR21 boosts scene lights but walls don't respond — wasted photons. |
| **Analyzer ROI PASS = ship** | **Screenshot gate overrides JSON PASS** | `pr21.json` verification all green; head-post-hotfix capture still void. Do not merge on analyzer alone. |

---

## Region-by-region tuning card

### 1. Windows

**Goal:** Upper-third cool wash; frame silhouettes readable at 3 m+; spill on back wall ≥ ref ROI luminance 0.20.

| Parameter | Current (full) | Target | File |
|-----------|----------------|--------|------|
| `createWindowEmissiveMaterial` `emissiveIntensity` (idle base) | 0.42 tick base | **0.62** idle; cap 1.0 on signal | `workshopMaterials.ts` / `WorkshopShell.ts` tick |
| Window pane `opacity` | 0.88 | **0.96** (less transparency bleed) | `workshopMaterials.ts` |
| `WorkshopLighting` directional per window | 0.52 | **0.78** idle | `WorkshopLighting.ts` |
| `WorkshopLighting` point per window | 0.35, range 14 | **0.50**, range **18** | `WorkshopLighting.ts` |
| Add low spill fill | — | **DirectionalLight** `WINDOW_LIGHT` **0.24**, pos `(0, 2.5, -6)`, targets floor | `WorkshopLighting.ts` |
| Shaft `MeshBasicMaterial` opacity | 0.04 | **0.16** | `WorkshopShell.ts` |
| Shaft depth position | `BACK_WALL_Z + 2.8` | **`BACK_WALL_Z + 1.2`** (closer to camera path) | `WorkshopShell.ts` |
| `tick` idle `baseIntensity` multiplier | 0.68 | **0.85** | `WorkshopLighting.ts` |

**Acceptance pixel:** top-band (y 12–28% frame) left/center/right median luminance ≥ **0.14** (ref windows ~0.24–0.29 per `img21-s01-window-l.json`).

---

### 2. Fog / haze

**Goal:** Atmospheric depth without crushing periphery; cool tint matches ref `#1e2a36` accent band.

| Parameter | Current (idle) | Target | File |
|-----------|----------------|--------|------|
| `FOG_BASE_DENSITY` (full) | 0.038 | **0.034** (not up) | `stageConstants.ts` |
| Idle density multiplier | × 0.85 → 0.0323 | × **0.80** → **0.027** | `Stage.ts` tick |
| Fog color `SCENE_BG` → `WINDOW_LIGHT` lerp | 0.15 | **0.38** | `Stage.ts` tick |
| `scene.background` idle | `FOG_WORKSHOP` `#141820` | **`FOG_WORKSHOP.lerp(WINDOW_LIGHT, 0.22)`** at init + idle tick | `Stage.ts` |
| `FOG_WORKSHOP` | `#141820` | **`#1a2430`** (+cool lift) | `palette.ts` |
| Volumetric proxy | shafts only | shafts **+** 2 camera-facing cone meshes (opacity 0.06) from each window | `WorkshopShell.ts` (new) |

**Sequence:** land window lights (§1) → then evaluate fog density; only raise to 0.036 if periphery still reads flat after shafts.

**Acceptance:** back-wall ROI luminance gradient left→center ≥ **0.04** delta (depth cue); void-black ratio ≤ **0.30** (stricter than PR21 0.35).

---

### 3. Walls / beams

**Goal:** Back wall + ceiling beams separable from `SCENE_BG`; timber mass readable in upper corners.

| Parameter | Current | Target | File |
|-----------|---------|--------|------|
| `WORKSHOP_WOOD` | `#2c241c` | **`#3a3028`** | `palette.ts` |
| Wall material | unlit `ShaderMaterial` | **`MeshStandardMaterial`** roughness **0.91**, metalness **0.02** — or add `uRimStrength: 0.12` fake key in shader | `workshopMaterials.ts` |
| Grain amplitude in wood shader | 0.03 | **0.05** | `workshopMaterials.ts` |
| Ceiling beam box | 0.32 × 0.24 | **0.38 × 0.28** | `WorkshopShell.ts` |
| Beam Y | `ROOM_HEIGHT - 1.35` | **`ROOM_HEIGHT - 1.25`** (lower into frame) | `WorkshopShell.ts` |
| Vertical posts (new) | none | 2 boxes 0.28×0.28×4.2 at **x=±6.8, z=-2.5** | `WorkshopShell.ts` |

**Acceptance:** ceiling ROI (`img21-s01-ceiling` analog) median luminance ≥ **0.09**; at least **2** beam edges detectable in webgl capture.

---

### 4. Props foreground

**Goal:** ≥4 distinct prop silhouettes in lower-third gutters; Victorian lab scale without crowding coil.

| Parameter | Current | Target | File |
|-----------|---------|--------|------|
| Nearest crate row Z | 4.6–7.0 | **4.6–5.4** (pull forward) | `WorkshopProps.ts` `FULL_CRATE_LAYOUT` |
| Nearest crate \|x\| | 2.4–3.2 | **3.0–4.2** | `WorkshopProps.ts` |
| Hero crate scale (4 nearest) | 0.75–1.2 | **1.15–1.30** | `WorkshopProps.ts` |
| `createCrateMaterial` color | `#362a20` | **`#4a3828`** | `WorkshopProps.ts` |
| Paper instances (visible) | 8 flat | **4 tilted** rotX **0.26** on nearest crates | `WorkshopProps.ts` |
| Rope count | 1 | **3** curves (left crate, right wall zone, floor coil) | `WorkshopProps.ts` |
| Prop rim | none | **`receiveShadow` off; add `MeshStandardMaterial` envMapIntensity 0.35** | `WorkshopProps.ts` |

**Acceptance:** `prop-silhouette-count-min` **≥ 4** in bottom 35% of frame at idle webgl; corner pixels show ≥ **0.06** luminance delta vs floor.

---

### 5. Floor integration

**Goal:** Wood/stone workshop floor dominates; no game-dev grid read; dais edge visible.

| Parameter | Current | Target | File |
|-----------|---------|--------|------|
| Floor shader wood/stone multiplier | × 0.48 / × 0.44 | × **0.60** / × **0.56** | `workshopMaterials.ts` `createFloorMaterial` |
| Vignette strength | 0.28 | **0.18** | `workshopMaterials.ts` |
| `edgeAo` peak | 0.22 | **0.32** at platform lip | `workshopMaterials.ts` |
| Grid `uGridMix` idle | 0 (should discard) | verify **discard** fires; if not, set `GRID_IDLE_DISCARD_EPS` **0.001** | `Stage.ts` / `stageConstants.ts` |
| Ground ring idle coefficient | 0.12→0.04 | **0.02** max | ground-ring shader in `Stage.ts` |
| Workshop floor `renderOrder` | 1 | **0** (draw before grid) | `WorkshopFloor.ts` |

**Acceptance:** MANIFEST *"wood/stone floor dominates over neon grid at idle"* — peripheral floor luminance **0.10–0.18** (ref floor band ~0.07–0.17 per `img-s01-floor.json`); center grid/ring not brighter than floor.

---

## Projected score after changes

| MANIFEST row | Current | Post-tuning (est.) |
|--------------|---------|-------------------|
| composition | 1.5 | **3.5** — volume + props readable |
| geometry | 3.0 | 3.0 — no geometry scope change |
| color | 2.0 | **3.5** — cool window identity + warm wood |
| camera | 2.5 | **3.0** — Z pull helps props; full WORKSHOP preset deferred |
| vfx | 4.0 | 4.0 |
| dom | 4.5 | 4.5 |
| **Weighted step-01** | **~1.8** | **~3.5** |

---

## Top 5 changes (ranked)

| Rank | Change | Impact | PR21 alignment |
|------|--------|--------|----------------|
| **1** | **Window practical system:** directionals 0.78, points 0.50/r18, emissive idle 0.62, shafts **0.16** opacity | Delivers ref's defining idle cue (cool upper wash + rays) | **Disagree** — PR21 under-funds shafts and over-funds fog |
| **2** | **Pull + brighten foreground props** (z 4.6–5.4, scale 1.15–1.30, color `#4a3828`) | Instant workshop scale read; cheapest composition win | **Partial** — PR21 mentions props but doesn't reposition |
| **3** | **Lit wall material + wood lift** (`MeshStandardMaterial` or rim shader; `#3a3028`) | Separates room volume from void-black background | **Disagree** — PR21 ignores unlit wall shader |
| **4** | **Fog/color inversion:** lower idle density 0.027, fog lerp 0.38, background +22% `WINDOW_LIGHT`; shafts as haze carrier | Depth without grey crush | **Disagree** — PR21 raises density first |
| **5** | **Floor luminance + grid/ring suppression** (shader ×0.60, vignette 0.18, ring 0.02) | Kills void-test-stage floor read | **Aligned** — matches PR22 floor fix intent; PR21 underweights |

---

## Implementation notes

- **Files:** `WorkshopShell.ts`, `WorkshopLighting.ts`, `WorkshopProps.ts`, `workshopMaterials.ts`, `palette.ts`, `stageConstants.ts`, `Stage.ts` (fog tick + grid), `WorkshopFloor.ts` (renderOrder).
- **Do not:** add texture maps in this pass (audit defers to HDR env + maps phase); revert `FogExp2` wiring; merge on `pr21.json` PASS without `capture-*-step-01-webgl.png`.
- **Verify:** `docs/moodboard/baselines/main-audit-v1/capture.mjs` @ click 0, desktop 1440×900, webgl overlay hidden; cite `step-01` frame ID in PR description.
