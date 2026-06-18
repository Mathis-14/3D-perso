# workshop-env-v3 — P0 props gate + B-path fog

**Branch:** `fix/workshop-env-v3`  
**Base:** `main` post `workshop-env-v2` merge (PR #39)  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**v2 report:** `docs/moodboard/baselines/workshop-env-v2/REPORT.md` — composite **3.2–3.5/5**, **props gate FAIL**  
**Score target:** **3.7/5** composite; **props gate PASS** (≥2 separable peaks in lower thirds)  
**Capture camera:** **VOID preset** `(0, 1.00, 7.20)` FOV **36** — **no `Camera.ts` edits**

---

## Problem summary (v2 residual)

v2 closed P0 env lift (lit walls, 3×2 mullions, floor de-grid, window spill, beam emissive, hero layout + rim). Owner-tested composite **3.2–3.5** but **props gate still FAIL** at VOID `Z=7.2`:

| # | v2 failure | Root cause (code / capture) |
|---|------------|-----------------------------|
| 1 | **Props gate FAIL** | Instanced crates + 2 tilted hero meshes at scale **1.15** lack separable silhouettes; rim **0.22** insufficient; `probe-bands` peak count **0** despite band Δ **0.13+** |
| 2 | **Depth homogenization** (B bar) | Idle fog `× 0.92` + color lerp **0.34** lifts upper third; `darkRatio → 0` on back wall ROI |
| 3 | **Floor moiré** (B bar, secondary) | Residual checker at 1440×900 — **hold v2 floor shader**; not v3 scope unless props pass regresses color row |

v3 is a **narrow props + fog trial** — do not reopen walls/windows/floor unless capture regresses.

---

## Files to change (strict scope)

| Path | Change |
|------|--------|
| `src/three/scenes/environment/WorkshopProps.ts` | Hard-edged proxy boxes; hero scale **≥1.35**; peripheral contrast |
| `src/three/scenes/environment/WorkshopLighting.ts` | Prop rim **0.28+**; optional rim position nudge |
| `src/three/scenes/Stage.ts` | Idle fog multiplier **× 0.85**; color lerp revert **0.30** |

**Do not touch:** `Camera.ts`, `WorkshopShell.ts`, `workshopMaterials.ts`, `WorkshopFloor.ts`, `stageConstants.ts` (fog base hold), coil/grid/VFX, `createWorkshopEnvironment.ts`.

---

## Numeric tuning targets

Values are **full tier** at idle (`scroll.signal < 0.05`, `scroll.overload < 0.05`, `click00`). Lite tier: ~**0.65×** rim lights; proxy count **2** (not 4).

### 1. Props — VOID-camera silhouettes (`WorkshopProps.ts`, `WorkshopLighting.ts`)

**Strategy:** Replace soft tilted hero meshes with **4 hard-edged proxy boxes** (non-instanced, `flatShading: true`) placed at lower-third periphery for VOID frustum. Bump instanced hero scales. Increase rim catch.

#### Hero instanced layout (indices 0, 1, 8, 9, 10, 11)

| Index | v2 `(x, z)` scale | **v3 `(x, z)` scale** |
|-------|-------------------|------------------------|
| 0 | `(-3.4, 4.5)` `1.25` | **`(-3.3, 4.3)` `1.35`** |
| 1 | `(3.4, 4.5)` `1.20` | **`(3.3, 4.3)` `1.32`** |
| 8 | `(-3.8, 4.6)` `1.22` | **`(-4.0, 4.4)` `1.34`** |
| 9 | `(3.8, 4.6)` `1.28` | **`(4.0, 4.4)` `1.36`** |
| 10 | `(-4.2, 4.8)` `1.18` | **`(-4.3, 4.5)` `1.32`** |
| 11 | `(4.2, 4.8)` `1.22` | **`(4.3, 4.5)` `1.34`** |

**Hero z band:** `4.3–4.5` (v2: `4.5–4.8`). **Hero scale floor:** `1.32` (v2: `1.18`).

#### Hard-edged proxy boxes (full tier only)

Replace current 2 tilted hero `Mesh` crates with **4 proxy boxes** — camera-facing silhouettes, not decorative detail.

| Proxy | Position `(x, y_base, z)` | Scale `(sx, sy, sz)` | `rotY` | Notes |
|-------|---------------------------|----------------------|--------|-------|
| LL-A | **`(-4.6, FLOOR_Y, 4.2)`** | **`(1.4, 1.1, 0.9)`** | **`0.15`** | Left lower-third; wide face toward camera |
| LL-B | **`(-3.0, FLOOR_Y, 4.1)`** | **`(1.2, 0.9, 1.0)`** | **`0.55`** | Inner-left stack |
| LR-A | **`(4.6, FLOOR_Y, 4.2)`** | **`(1.4, 1.1, 0.9)`** | **`-0.15`** | Mirror LL-A |
| LR-B | **`(3.0, FLOOR_Y, 4.1)`** | **`(1.2, 0.9, 1.0)`** | **`-0.55`** | Mirror LL-B |

- Geometry: `BoxGeometry` — **no** `TubeGeometry` rope on proxy anchor (rope competes with LL silhouette; remove or relocate to depth row `z ≥ 6.0`).
- Material: dedicated `createProxyCrateMaterial()` — `flatShading: true`, `roughness: 0.95`, sharper albedo contrast vs floor.

| Material param | v2 | **v3** |
|----------------|-----|--------|
| Proxy albedo | — | **`#6a5440`** |
| Proxy `emissive` / intensity | — | **`#221a14` @ `0.12`** |
| Proxy `envMapIntensity` | — | **`0.55`** |
| Instanced crate albedo | `#5a4838` | **hold** (proxies carry contrast) |
| Instanced emissive | `0.08` | **hold** |
| Paper emissive | `0.04` | **hold**; papers on indices **0, 8, 10** only (3 sheets — reduce clutter) |

**Lite tier:** 2 proxies at `(-3.8, 4.2)` and `(3.8, 4.2)`, scale **`1.25`**, same material.

#### Prop rim light (`WorkshopLighting.ts`)

| Param | v2 | **v3** |
|-------|-----|--------|
| Type | `PointLight(PRACTICAL_WARM, …)` | **hold** |
| Position | `(-3.2, 1.6, 4.4)` + mirror | **`(-3.4, 1.8, 4.0)`** + mirror **`(3.4, 1.8, 4.0)`** |
| Intensity (idle) | `0.22` | **`0.28`** |
| Range | `5.5` | **`6.0`** |
| Fade tick | `0.22 → 0` by `signal 0.15` | **`0.28 → 0`** same curve |

**Acceptance pixel bar (props gate):**

| Metric | v2 actual | **v3 pass bar** |
|--------|-----------|-----------------|
| `probe-bands` `propPeaks.total` | **0** | **≥ 2** |
| `lower_left` peaks | 0 | **≥ 1** |
| `lower_right` peaks | 0 | **≥ 1** |
| `lowerLeft_props` / `lowerRight_props` ROI lum | 33 / 32 | **36–44** |
| Prop band Δ (max−min) | 0.137 | **≥ 0.10** (hold) |
| Edge contrast vs floor | not separable | **Δ ≥ 10** lum (8-bit) on ≥2 peaks |

Automated gate: `node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs` → `propPeaks.total ≥ 2`.

---

### 2. Fog & stage fill — B-path depth trial (`Stage.ts`)

**Strategy:** v2 raised idle fog to `× 0.92` for depth; B fidelity reports upper-third homogenization. Revert to v1-era idle multiplier per v2 REPORT backlog — **lighting-first, fog-second**.

| Parameter | v2 (current) | **v3 target** | Notes |
|-----------|--------------|---------------|-------|
| `FOG_BASE_DENSITY` | `0.046` | **hold `0.046`** | No base bump |
| Idle density multiplier | `× 0.92` → **0.0423** | **`× 0.85` → 0.0391** | B-path trial |
| Idle fog color lerp → `WINDOW_LIGHT` | `0.34` | **`0.30`** | Reduce cool wash |
| Idle `scene.background` lerp | `0.14` | **`0.12`** | Match v2 fallback card |
| `fill` / `rim` / `environmentIntensity` | `0.48` / `0.58` / `0.65` | **hold** | No stage light budget shift |
| Signal-path fog ramp | unchanged | **hold** | `step-03`/`step-05` smoke |

**Acceptance pixel bar (depth — do not regress v2 A pass):**

| Metric | v2 A | v2 B | **v3 pass bar** |
|--------|------|------|-----------------|
| `topCenter_backwall` vs `floorMid` lum Δ | **42** | inverted ROI | **≥ 8** (A bar hold) |
| `upper_third` darkRatio (B probe) | 0 | 0 | **≥ 0.05** OR visual beam edge legible |
| `ceiling_beams` lum | **75** | 0.297 | **≥ 48** (hold) |
| Window band lum | **65–81** | ≥ 0.204 | **≥ 52** (hold) |

---

## Region score targets (composite 3.7/5)

| Region | v2 consensus | **v3 target** | Δ driver |
|--------|--------------|---------------|----------|
| Windows / spill | 4 | **4** | hold |
| Walls / beams | 3.5–4 | **4** | hold |
| Floor integration | 3.5–4 | **3.5** | hold; B moiré acceptable at 3.5 |
| **Props foreground** | **2.5** | **3.5** | proxy boxes + rim |
| Fog / depth | 3–3.5 | **3.5** | fog ×0.85 |
| Coil hero read | 4 | **4** | hold; torus lum **80–90** |

**Composite (mean of six regions):** **3.7 / 5** (Fidelity A ≥ 3.7, B ≥ 3.5 minimum).

---

## File-by-file change list

### `WorkshopProps.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| `FULL_CRATE_LAYOUT` hero rows | v2 positions → **§1 table** (`z 4.3–4.5`, scale `1.32–1.36`) |
| Hero tilted meshes | 2× scale `1.15` tilted → **4× proxy boxes** §1 (`flatShading`, scale `1.2–1.4`) |
| `createProxyCrateMaterial()` | — → **new** `#6a5440`, emissive `0.12`, `flatShading: true` |
| Rope `TubeGeometry` | on hero anchor `z≈4.5` → **remove** or move to `{ x: -5.8, z: 6.4 }` |
| Paper loop | indices `0..5` → **`0, 8, 10`** (3 papers) |

### `WorkshopLighting.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| Prop rim intensity (idle) | `0.22` → **`0.28`** |
| Prop rim position | `(-3.2, 1.6, 4.4)` → **`(-3.4, 1.8, 4.0)`** (+ mirror) |
| Prop rim range | `5.5` → **`6.0`** |
| `propRimIntensity` tick base | `0.22` → **`0.28`** |

### `Stage.ts`

| Symbol / block | Before → After |
|----------------|----------------|
| Idle `fog.density` | `fogBaseDensity * 0.92` → **`fogBaseDensity * 0.85`** |
| Idle fog color lerp | `0.34` → **`0.30`** |
| Idle background lerp | `0.14` → **`0.12`** |

---

## Acceptance criteria

Verify on **desktop full tier**, **VOID camera** `click00`, port **3025**. Artifacts in `docs/moodboard/baselines/workshop-env-v3/`.

### Ship gates

| Gate | Bar |
|------|-----|
| **Props gate** | **PASS** — `propPeaks.total ≥ 2` at `y = floor(h × 0.72)` |
| **Composite** | **≥ 3.7/5** (Fidelity A); B **≥ 3.5/5** (no BLOCK) |
| **Regression** | Window lum **≥ 52**; beams **≥ 48**; coil torus lum **80–90**; no `Camera.ts` diff |
| **Code** | `npm run typecheck` passes |
| **Artifacts** | `REPORT.md` + dual fidelity PNGs + `probe-bands.json` |

### MANIFEST `step-01` rows (hold v2 passes)

| Row | v3 bar |
|-----|--------|
| composition | Coil **38–48%** height; back wall + window glow; **no arcs** |
| geometry | Platform @ `FLOOR_Y = -0.85`; coil unchanged |
| color | Cool blue; no violet; floor no major moiré regression |
| camera | **VOID** `(0, 1.00, 7.20)` FOV **36** — unchanged |
| vfx / dom | unchanged |

### workshop-env-specific gates

| Gate | v2 | **v3 pass bar** |
|------|-----|-----------------|
| **≥2 peripheral crates or papers** | **FAIL** | **PASS** — `propPeaks.total ≥ 2` |
| **≥1 ceiling beam silhouette** | PASS | **PASS** — hold |
| **Window cool spill** | PASS | **PASS** — hold lum **≥ 52** |
| **Depth falloff** | A PASS / B FAIL | **PASS** — **≥ 8 lum** back vs mid-floor (A bar) |

---

## Out of scope

| Item | Reason |
|------|--------|
| **`Camera.ts`** — idle Z, FOV, workshop preset #6 | PR15 revert holds; v2 props failed at VOID — v3 must pass **without** camera nudge. File camera #6 **only if v3 capture fails props gate again**. |
| `WorkshopShell.ts`, `workshopMaterials.ts`, floor shader | v2 landed; reopen only on regression |
| `FOG_BASE_DENSITY` base bump (`0.048`) | Designer A extreme; multiplier trial only |
| Volumetric god-rays, brick textures, workbenches | 4.0+ bar |
| Coil geometry / materials | separate ticket |

---

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Proxies clip coil platform or read as UI clutter | Medium | Keep `|x| ≥ 3.0`, `z ≤ 4.5`; verify coil not in bottom 18% |
| Rim `0.28` washes coil copper | Low | Coil torus lum gate **80–90**; hold ambient `0.095` |
| Fog `× 0.85` reintroduces void-black upper third | Medium | Hold window emissive `0.66`; beams emissive `0.10` |
| `flatShading` proxies look low-poly / off-brand | Low | Acceptable for 3.7 bar; ref is shape-read not PBR hero |
| Instanced + proxy overlap z-fighting | Medium | Offset proxies `±0.02` Y; distinct x slots |
| Lite tier perf (4 proxies + 2 rim) | Low | Lite: 2 proxies, 1 rim, `× 0.65` intensity |

---

## Implementation order

1. **Proxy boxes + layout scale** — primary props gate fix.
2. **Rim light bump** — edge catch on proxies.
3. **Fog idle × 0.85** — B-path depth; tune last.
4. **Capture + probe** — `probe-bands.mjs` must show `propPeaks.total ≥ 2`.
5. **Dual fidelity REPORT** — cite v3 PNGs; if props gate still FAIL, **stop** and file camera #6 as separate PR (not in v3).

---

## References

- `docs/moodboard/baselines/workshop-env-v2/REPORT.md` — v2 verdict + v3 backlog
- `docs/moodboard/baselines/workshop-env-v2/FIDELITY-A.md` — composite 3.5, props FAIL
- `docs/moodboard/baselines/workshop-env-v2/FIDELITY-B.md` — composite 3.2 BLOCK, peaks 0
- `docs/moodboard/baselines/workshop-env-v2/probe-bands.json` — baseline peak counts
- `docs/moodboard/baselines/workshop-env-v2/PLAN.md` — v2 numeric spec
- `src/three/scenes/environment/WorkshopProps.ts` — current hero layout
- `src/three/scenes/environment/WorkshopLighting.ts` — rim `0.22`
- `src/three/scenes/Stage.ts` — fog `× 0.92`, lerp `0.34`

---

## Regenerate captures (downstream)

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01-b.mjs
node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs
```
