# workshop-env-v2 — P1 implementation spec

**Base:** `main` post `workshop-env-v1` merge (PR #38)  
**Ticket:** `discrepancy-#1-workshop-env` (close step-01 gap loop)  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**v1 report:** `docs/moodboard/baselines/workshop-env-v1/REPORT.md` — composite **PARTIAL 2.5–3.0/5**  
**Score target:** **3.5/5** composite; all **workshop-env gates PASS**  
**Capture camera:** **VOID preset** `(0, 1.00, 7.20)` FOV **36** — PR15 revert holds; **no `Camera.ts` edits**

---

## Problem summary (v1 residual)

v1 landed fog fill, window lights/shafts, prop reposition, and floor albedo lift. Idle WebGL still fails step-01 because:

| # | v1 failure | Root cause (code) |
|---|------------|-------------------|
| 1 | **Floor checker/moiré** | `grainFine sin(xz.x * 18)` + `slabSize 5.5` photographs as diamond grid at void camera distance |
| 2 | **Props invisible** | Crates at `z≈4.8–5.2` lack contrast at VOID `Z=7.2`; scale `<1.2`, no rim catch |
| 3 | **Walls/beams crushed** | `createWoodWallMaterial()` is **unlit `ShaderMaterial`** — no response to window/fill lights |
| 4 | **Window spill ~50% ref** | Shafts `opacity 0.14` below perceptual god-ray bar; single cross mullion; emissive `0.58` under ref lum **74** |

Fixes must land together — lighting without lit walls still homogenizes (Fidelity B).

---

## Files to change (strict scope)

| Path | Change |
|------|--------|
| `src/three/scenes/environment/workshopMaterials.ts` | Floor freq caps; wall → lit material; window emissive bump |
| `src/three/scenes/environment/WorkshopProps.ts` | Hero layout forward + scale; material rim; optional hero meshes |
| `src/three/scenes/environment/WorkshopShell.ts` | 3×2 mullions; shaft geometry; beam material split; window tick |
| `src/three/scenes/environment/WorkshopLighting.ts` | Spill intensities; prop rim `PointLight` |
| `src/three/scenes/Stage.ts` | Fill position/intensity; optional idle fog multiplier tweak |
| `src/three/scenes/environment/stageConstants.ts` | Window proportions; fog base (conservative) |
| `src/three/palette.ts` | `WORKSHOP_WOOD` lift if `MeshStandardMaterial` needs headroom |

**Do not touch:** `Camera.ts`, `WorkshopFloor.ts`, coil/grid/VFX modules, `createWorkshopEnvironment.ts` (unless type-only import change).

---

## Numeric tuning targets

Values are **full tier** at idle (`scroll.signal < 0.05`, `scroll.overload < 0.05`, `click00`). Lite tier: ~0.65× lights, single center window, skip hero meshes.

### 1. Floor shader — kill checker read (`workshopMaterials.ts`)

| Parameter | v1 (current) | **v2 target** | Notes |
|-----------|--------------|---------------|-------|
| `grainFine` freq `xz.x` / `xz.y` | `18.0` / `14.0` | **`0` (remove term)** | Primary moiré source at VOID distance |
| `grainMed` freq | `6.8` / `5.4` | **`4.2` / `3.6`** | Cap mid-freq below moiré threshold |
| `grainCoarse` freq | `(x+y) * 2.6` | **`(x+y) * 1.8`** | Macro only |
| `grainFine` amp | `0.016` | **`0`** | — |
| `grainMed` amp | `0.011` | **`0.008`** | |
| `grainCoarse` amp | `0.007` | **`0.006`** | Total grain ≤ **0.014** |
| `speckle` hash scale | `floor(xz * 48.0)` | **`floor(xz * 22.0)`** | Coarser speckle |
| `speckle` amp | `0.018` | **`0.012`** | |
| `slabSize` | `5.5` | **`8.0`** | Low-freq slab variation only |
| `slabVar` mix | `0.94–1.06` | **`0.97–1.03`** | Tighter macro band |
| `macro` sin freqs | `0.32` / `0.27` | **`0.18` / `0.15`** | Kill diagonal banding |
| Wood tone mult | `× 0.54` | **`× 0.56`** | Hold v1 lift; minor bump |
| Stone tone mult | `× 0.52` | **`× 0.54`** | |
| Vignette strength | `0.20` | **`0.18`** | Periphery props need floor read |
| Platform edge AO peak | `0.22` | **`0.30`** | Shader-only dais lip (no `RingGeometry`) |
| Edge AO band width | `0.35` smooth range | **`0.28`** | Sharper lip |

**Freq cap rule:** no floor shader sin/hash term with spatial frequency **> 5.0** world-units⁻¹ on `xz`.

**Acceptance pixel bar:** `floorLeftPeriphery` lum **≥ 28** with **no repeating diamond pattern** in 1440×900 webgl; ref props band lum **16** (we are brighter but must show **shape**, not grid).

---

### 2. Walls & beams — lit material (`workshopMaterials.ts`, `WorkshopShell.ts`)

| Parameter | v1 (current) | **v2 target** | Notes |
|-----------|--------------|---------------|-------|
| `createWoodWallMaterial()` type | `ShaderMaterial` (unlit) | **`MeshStandardMaterial`** | Must respond to window + fill |
| Wall `color` | `WORKSHOP_WOOD` `#2c241c` | **`#3a3028`** (or palette `#342a22`) | Readable under spill |
| Wall `roughness` / `metalness` | N/A | **`0.90` / `0.02`** | Matte timber |
| Wall `envMapIntensity` | N/A | **`0.42`** | Edge catch without mirror |
| Beam material | shared unlit wood | **Separate `MeshStandardMaterial`** | |
| Beam `color` | — | **`#44382e`** | 1 step lighter than wall |
| Beam `emissive` / intensity | — | **`#2a2218` @ `0.10`** | Silhouette vs void |
| Beam cross-section | `0.32 × 0.24` | **`0.38 × 0.28`** | Silhouette only; no reposition |
| `beamY` | `ROOM_HEIGHT - 1.35` | **hold** | Visibility via material + fill |
| Back wall `y` center | `ROOM_HEIGHT/2 - 1.2` | **hold** | Out of scope |

**Acceptance pixel bar:** `ceiling_beams` band lum **≥ 48** with **discernible horizontal edge** (not uniform grey); `topCenter_backwall` lum **≥ 52** (v1: **48**).

---

### 3. Props — VOID-camera silhouettes (`WorkshopProps.ts`, `WorkshopLighting.ts`)

Reposition **six hero crates** (indices 0, 1, 8, 9, 10, 11) for VOID `(0, 1.00, 7.20)` FOV **36**. Depth rows (`z ≥ 6.0`, `|x| ≥ 5.5`) unchanged.

| Index | v1 `(x, z)` scale | **v2 `(x, z)` scale** |
|-------|-------------------|------------------------|
| 0 | `(-3.6, 5.0)` `1.00` | **`(-3.4, 4.5)` `1.25`** |
| 1 | `(3.6, 5.0)` `0.95` | **`(3.4, 4.5)` `1.20`** |
| 8 | `(-3.2, 4.8)` `0.75` | **`(-3.8, 4.6)` `1.22`** |
| 9 | `(3.2, 4.8)` `1.20` | **`(3.8, 4.6)` `1.28`** |
| 10 | `(-4.0, 5.2)` `0.88` | **`(-4.2, 4.8)` `1.18`** |
| 11 | `(4.0, 5.2)` `0.95` | **`(4.2, 4.8)` `1.22`** |

**Hero z band:** `4.5–4.8` (v1: `4.8–5.2`). **Hero scale floor:** `1.18` (v1 max `1.20` on one crate only).

| Material param | v1 | **v2** |
|----------------|-----|--------|
| Crate albedo | `#4a3a2c` | **`#5a4838`** |
| Crate `emissive` | none | **`#1a1410` @ `0.08`** |
| `envMapIntensity` | `0.35` | **`0.48`** |
| Paper `emissive` / intensity | `0` | **`#e8e4dc` @ `0.04`** |
| Paper placement | first 8 layout slots | **hero indices 0–5 only** | Papers on forward crates |

**Prop rim light** (`WorkshopLighting.ts`):

| Param | v2 target |
|-------|-----------|
| Type | `PointLight(PRACTICAL_WARM, …)` |
| Position | **`(-3.2, 1.6, 4.4)`** + mirror at **`(3.2, 1.6, 4.4)`** |
| Intensity (idle) | **`0.22`** each |
| Range | **`5.5`** |
| Tick | Idle-only; scale with `scroll.signal` from `0.22` → `0` by `signal 0.15` |

**Optional (full tier, same file):** 2 non-instanced hero crates (open-lid box + tilted stack) at `(-3.5, 4.4)` and `(3.6, 4.7)`, scale `1.15`, same material — only if instanced silhouettes still fail capture.

Lite tier: four crates at `z = 4.4–4.8`, `|x| = 3.2–3.8`, scale `≥ 1.15`.

**Acceptance pixel bar:** `lowerLeft_props` / `lowerRight_props` show **≥2 separable box peaks** above floor noise; prop ROI lum **32–40** with **edge contrast Δ ≥ 8** vs adjacent floor.

---

### 4. Window spill & mullions (`WorkshopShell.ts`, `WorkshopLighting.ts`, `workshopMaterials.ts`, `stageConstants.ts`)

| Parameter | v1 (current) | **v2 target** | Notes |
|-----------|--------------|---------------|-------|
| `WINDOW_WIDTH` | `3.6` | **`4.0`** | Taller industrial read |
| `WINDOW_HEIGHT` | `2.4` | **`3.0`** | |
| `WINDOW_Y` | `3.2` | **hold** | |
| Mullion layout | 1×1 cross | **3×2 pane grid** | 6 panes; bar `0.06`; spacing `width/3`, `height/2` |
| Pane `emissiveIntensity` initial | `0.58` | **`0.66`** | Ref window band lum **74**; v1 capture **35** |
| `tickWindowIntensity` base (full) | `0.58` | **`0.66`** | Scroll boost coeff hold `0.55` |
| Pane `opacity` | `0.88` | **`0.92`** | Frosted glass |
| Shaft `opacity` | `0.14` | **`0.17`** | Cap **0.18** if bloom halos |
| Shaft height factor | `ROOM_HEIGHT × 0.62` | **`ROOM_HEIGHT × 0.68`** | |
| Shaft Z offset | `BACK_WALL_Z + 2.2` | **`BACK_WALL_Z + 1.8`** | Floor catch |
| Window `DirectionalLight` intensity | `0.78` | **`0.88`** | |
| Idle tick floor (× flicker `0.92`) | `~0.72` | **`≥ 0.78`** | |
| Window `PointLight` intensity | `0.45` | **`0.52`** | |
| Point range | `14` | **`16`** | |
| Shaft × fog coupling | none | **`opacity × (1 + fogDensity × 6)`** in shell tick | Survive fog stack |

**Acceptance pixel bar:** `topLeft_window` / `topRight_window` lum **≥ 52** (v1: **35**); back-wall spill gradient **≥ 12 lum** from window edge to center (`topCenter_backwall` **≥ 52**).

---

### 5. Fog & stage fill (`stageConstants.ts`, `Stage.ts`)

**Strategy:** lighting-first (Fidelity B validated). Modest fog bump only — do **not** raise to Designer A `0.048` until post-capture.

| Parameter | v1 (current) | **v2 target** | Notes |
|-----------|--------------|---------------|-------|
| `FOG_BASE_DENSITY` | `0.044` | **`0.046`** | Conservative +0.002 |
| `FOG_BASE_DENSITY_LITE` | `0.036` | **`0.038`** | |
| Idle density multiplier | `× 0.85` → `0.0374` | **`× 0.92` → `0.0423`** | Show depth without grey wash |
| Idle fog color lerp → `WINDOW_LIGHT` | `0.30` | **`0.34`** | Slight cool haze lift |
| Idle `scene.background` lerp | `0.12` | **`0.14`** | |
| `FOG_WORKSHOP` | `#1a2230` | **hold** (or `#1c2434` if walls still crush) | palette optional |
| `AmbientLight` intensity | `0.095` | **hold `0.095`** | Coil-safe |
| `fill` (`PRACTICAL_WARM`) intensity | `0.42` | **`0.48`** | Wood bounce under cool key |
| `fill` position `y` | `1.4` | **`2.0`** | Ceiling-skylight proxy |
| `fill` position `z` | `3.2` | **`2.8`** | Forward bounce on props |
| `rim` intensity | `0.62` | **`0.58`** | Trade to window budget |
| `scene.environmentIntensity` | `0.62` | **`0.65`** | Beam/prop edge |

**Fallback trial (capture only):** if periphery homogenizes after P0–P3, revert idle multiplier to `× 0.85` and fog lerp to `0.30` — do not ship both high fog and weak spill.

**Acceptance:** back wall **≥ 8 lum darker** than mid-floor at `(0, -0.85, 2)` sample; not ref god-rays (deferred).

---

## File-by-file change list

### `workshopMaterials.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| `createWoodWallMaterial()` | `ShaderMaterial` grain → **`MeshStandardMaterial`** `#3a3028`, `roughness 0.90`, `envMapIntensity 0.42` |
| `createBeamMaterial()` (new) | — → **`MeshStandardMaterial`** `#44382e`, `emissive #2a2218 @ 0.10` |
| `createWindowEmissiveMaterial()` `emissiveIntensity` | `0.58` → **`0.66`** |
| `createWindowEmissiveMaterial()` `opacity` | `0.88` → **`0.92`** |
| Floor `grainFine` | `sin(18)*sin(14) @ 0.016` → **removed** |
| Floor `grainMed` freqs / amp | `6.8/5.4 @ 0.011` → **`4.2/3.6 @ 0.008`** |
| Floor `slabSize` | `5.5` → **`8.0`** |
| Floor `macro` freqs | `0.32/0.27` → **`0.18/0.15`** |
| Floor edge AO | `0.22` / `0.35` → **`0.30` / `0.28`** |
| Wood/stone mult | `0.54/0.52` → **`0.56/0.54`** |

### `WorkshopShell.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| `addFramedWindow` mullions | 1 H + 1 V cross → **3×2 grid** (4 internal bars + frame) |
| `addFramedWindow` pane geometry | single plane → **6 pane planes** or emissive subdivisions |
| Beam mesh material | `woodMaterial` (unlit) → **`createBeamMaterial()`** |
| Beam cross-section | `0.32×0.24` → **`0.38×0.28`** |
| Shaft `opacity` | `0.14` → **`0.17`** |
| Shaft height | `× 0.62` → **`× 0.68`** |
| Shaft Z | `+ 2.2` → **`+ 1.8`** |
| `tickWindowIntensity` base | `0.58` → **`0.66`** |
| Shaft fog coupling | none → **multiply opacity by `1 + fogDensity × 6`** (read density from tick arg or constant `0.042`) |

### `WorkshopProps.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| `FULL_CRATE_LAYOUT` hero rows | see table §3 | **`z 4.5–4.8`, scale `1.18–1.28`** |
| `createCrateMaterial()` color | `#4a3a2c` → **`#5a4838`** |
| Crate emissive | none → **`#1a1410 @ 0.08`** |
| `envMapIntensity` | `0.35` → **`0.48`** |
| Paper loop indices | `0..7` → **`0..5`** (hero crates) |
| Paper emissive | `0` → **`0.04`** |
| Hero meshes (optional) | none → **2 `Mesh` crates** at forward positions |

### `WorkshopLighting.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| `DirectionalLight` intensity | `0.78` → **`0.88`** |
| `baseIntensity` (full) | `0.78` → **`0.88`** |
| `PointLight` intensity | `0.45` → **`0.52`** |
| Point range | `14` → **`16`** |
| Prop rim lights | none → **2× `PointLight` @ `0.22`, range `5.5`** |

### `Stage.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| Idle `fog.density` | `fogBaseDensity * 0.85` → **`fogBaseDensity * 0.92`** |
| Idle fog color lerp | `0.30` → **`0.34`** |
| Idle background lerp | `0.12` → **`0.14`** |
| `fill` intensity | `0.42` → **`0.48`** |
| `fill` position | `(-2.6, 1.4, 3.2)` → **`(-2.6, 2.0, 2.8)`** |
| `rim` intensity | `0.62` → **`0.58`** |
| `environmentIntensity` | `0.62` → **`0.65`** |

### `stageConstants.ts`

| Constant | Before → After |
|----------|----------------|
| `WINDOW_WIDTH` | `3.6` → **`4.0`** |
| `WINDOW_HEIGHT` | `2.4` → **`3.0`** |
| `FOG_BASE_DENSITY` | `0.044` → **`0.046`** |
| `FOG_BASE_DENSITY_LITE` | `0.036` → **`0.038`** |

### `palette.ts` (if needed)

| Token | Before → After |
|-------|----------------|
| `WORKSHOP_WOOD` | `#2c241c` → **`#342a22`** | Only if wall `#3a3028` duplicated — prefer inline in material |

---

## Acceptance criteria

Verify on **desktop full tier**, **VOID camera** `click00`, via capture harness (`FIDELITY_URL` port **3025**). Dual fidelity: full + webgl PNGs in `docs/moodboard/baselines/workshop-env-v2/`.

### MANIFEST `step-01` rows (`docs/moodboard/MANIFEST.json`)

| Row | v2 pass bar | Evidence |
|-----|-------------|----------|
| **composition** | Coil **38–48%** frame height; **back wall plane + window glow** readable; **no arcs** | `capture-step01-webgl.png` |
| **geometry** | Platform @ `FLOOR_Y = -0.85`; coil geometry **unchanged** | code + capture |
| **color** | Cool blue identity; **no violet**; **continuous stone/wood floor — no checker/moiré** at idle | webgl floor ROI |
| **camera** | **VOID** `(0, 1.00, 7.20)` FOV **36** — **unchanged**; props must pass at this pose | `Camera.ts` diff empty |
| **vfx** | LightningPool invisible; grid/ring pulse minimal | unchanged |
| **dom** | Hero copy + charge orb legible; coil not in bottom **18%** | `capture-step01-full.png` |

**Composite score gate:** weighted step-01 **≥ 3.5/5** (Fidelity A + B consensus or median).

### workshop-env-specific gates

| Gate | v1 | **v2 pass bar** |
|------|-----|-----------------|
| **≥2 peripheral crates or papers** in lower thirds | FAIL | **PASS** — countable silhouettes LL/LR |
| **≥1 ceiling beam** silhouette | PARTIAL | **PASS** — horizontal edge vs haze |
| **Window cool spill** on back wall or floor | PARTIAL | **PASS** — gradient visible; window lum **≥ 52** |
| **Depth falloff** (back darker/foggier than mid-floor) | PARTIAL | **PASS** — **≥ 8 lum** separation |

### ship gate

- [ ] `docs/moodboard/baselines/workshop-env-v2/REPORT.md` + PNG artifacts
- [ ] `npm run typecheck` passes
- [ ] Owner UI check desktop + one mobile/lite viewport
- [ ] No MANIFEST regression on `step-03` / `step-05` smoke webgl (signal/overload phases)
- [ ] Update `src/three/AGENTS.md` workshop-env section with v2 landed constants

---

## Out of scope

| Item | Ticket / reason |
|------|-----------------|
| **`Camera.ts`** — idle Z, FOV, workshop preset | PR15 revert; #6 separate PR with screenshot proof |
| **`WorkshopFloor.ts`** — `RingGeometry` dais riser | File not in v2 scope; shader edge AO only |
| **Volumetric god-rays** / post cone stack | 4.0+ bar; shaft proxies sufficient for 3.5 |
| **Brick/stone wall texture** | Silhouette-only pass |
| **Workbenches, multi-rope ceiling dressing** | 4.0+ bar |
| **Coil geometry / materials** | #2 |
| **`createGridFloor` / `groundVisualPolicy`** | `gridMix = 0` confirmed; neon grid not the bug |
| **`WorkshopFloor.ts`, `createWorkshopEnvironment.ts`** | Unless wiring import for new material export only |
| **Fog `0.048` + idle `× 1.0`** | Designer A extreme; trial only if v2 capture fails depth row |
| **PR21 JSON metric-only PASS** without screenshot silhouettes | Fidelity B: not ship |

---

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Props still invisible at VOID Z=7.2 after contrast fix | **Medium** | Hero meshes + rim lights; file camera #6 if capture fails after v2 — **not in this PR** |
| `MeshStandardMaterial` walls flatten mood / wash coil | Medium | Keep ambient `0.095`; rim `0.58`; verify coil torus lum unchanged ±5% |
| Shaft `0.17` + emissive `0.66` bloom halos | Medium | Cap shaft at `0.18`; `depthWrite: false`; composer smoke test |
| Fog `× 0.92` homogenizes periphery | Medium | B fallback: revert multiplier; rely on lit walls + shafts |
| Mullion 3×2 + larger windows clip frame or dominate | Low | Keep `WINDOW_Y` fixed; pane inset `0.92` |
| Lite tier perf (extra lights + hero meshes) | Low | Skip hero meshes on lite; single prop rim; scale lights `× 0.65` |
| Removing `grainFine` makes floor too flat | Low | Keep coarse macro + speckle; slab `8.0` variation |
| Type change `createWoodWallMaterial` return type | Low | Update `WorkshopShell.ts` only; grep consumers |
| Signal/overload fog regression | Medium | Idle-only fog multiplier; smoke `step-03`/`step-05` captures |

---

## Implementation order

1. **Walls/beams lit material** — unblocks spill read on geometry.
2. **Window spill + mullions + shafts** — composition/color rows.
3. **Floor shader de-grid** — color row; independent of props.
4. **Props layout + materials + rim lights** — workshop-env props gate.
5. **Stage fill + fog tweak** — depth falloff; tune last.
6. **Capture + REPORT** — dual fidelity; cite MANIFEST `step-01` + pixel bars above.

---

## References

- `docs/moodboard/baselines/workshop-env-v1/REPORT.md` — v1 verdict + failures
- `docs/moodboard/baselines/workshop-env-v1/FIDELITY-A.md` / `FIDELITY-B.md` — pixel evidence
- `docs/moodboard/baselines/workshop-env-v1/DESIGNER-A-RECHECK.md` / `DESIGNER-B-RECHECK.md`
- `docs/moodboard/baselines/main-audit-v1/agents/agent-07-workshop-shell.md` … `agent-10-workshop-props.md`
- `docs/moodboard/MANIFEST.json` → `step-01.acceptance`
- `src/three/AGENTS.md` — Workshop env readability

---

## Regenerate captures (downstream)

```bash
npm run dev -- -p 3025
# Implementer adds capture-step01.mjs sibling to v1 harness
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01.mjs
```
