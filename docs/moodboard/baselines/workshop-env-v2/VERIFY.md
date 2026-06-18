# workshop-env-v2 — Verifier report

**Branch:** `fix/workshop-env-v2` (uncommitted working tree)  
**Spec:** `PLAN.md`  
**Implementer checklist:** `IMPLEMENTER.md`  
**Verifier scope:** code gates only (not capture / REPORT / owner UI)

---

## Verdict

| Layer | Result |
|-------|--------|
| **Code gates** | **SHIP** — all 5 code gates pass |
| **Ship gates** (downstream) | **BLOCK** — `REPORT.md` + PNG captures, owner UI, `step-03`/`step-05` smoke, `src/three/AGENTS.md` v2 constants |

---

## Code gates

### 1. `Camera.ts` untouched — **SHIP**

| Check | Result |
|-------|--------|
| `git diff src/three/core/Camera.ts` | Empty |
| VOID preset | `(0, 1.0, 7.2)` FOV **36** — unchanged |
| `src/three/scenes/Camera.ts` | Does not exist (PLAN path alias → `src/three/core/Camera.ts`) |

### 2. `npm run typecheck` — **SHIP**

```
> tsc --noEmit
(exit 0)
```

### 3. File scope (strict) — **SHIP**

**Changed (7 source files + tooling):**

| Path | In PLAN scope |
|------|---------------|
| `src/three/scenes/environment/workshopMaterials.ts` | ✅ |
| `src/three/scenes/environment/WorkshopProps.ts` | ✅ |
| `src/three/scenes/environment/WorkshopShell.ts` | ✅ |
| `src/three/scenes/environment/WorkshopLighting.ts` | ✅ |
| `src/three/scenes/Stage.ts` | ✅ |
| `src/three/scenes/environment/stageConstants.ts` | ✅ |
| `.gitignore` | ✅ capture harness block (IMPLEMENTER tooling) |

**Untouched (explicit out-of-scope):**

| Path | Diff |
|------|------|
| `src/three/core/Camera.ts` | None |
| `src/three/palette.ts` | None (`WORKSHOP_WOOD` hold; wall `#3a3028` inline per PLAN) |
| `src/three/scenes/environment/WorkshopFloor.ts` | None |
| `src/three/scenes/environment/createWorkshopEnvironment.ts` | None |
| `src/three/scenes/coil/**` | None |
| `src/three/scenes/lightning/**` | None |
| Grid / VFX modules in `Stage.ts` tick paths | Unchanged logic |

### 4. No scope creep (coil / camera / VFX) — **SHIP**

- No coil, lightning, grid-shader, or post/VFX file diffs.
- `Stage.ts` diff limited to idle fog/background lerps, fill/rim/env intensities — no coil or grid policy edits.
- `TeslaCoil`, `createGridFloor`, `createGroundRing`, `createBackdropArc` tick blocks unchanged.

### 5. PLAN numeric constants — **SHIP**

#### §1 Floor shader (`workshopMaterials.ts`)

| Parameter | PLAN v2 | Code | Match |
|-----------|---------|------|-------|
| `grainFine` | removed | absent | ✅ |
| `grainMed` freq / amp | `4.2/3.6 @ 0.008` | `4.2/3.6 @ 0.008` | ✅ |
| `grainCoarse` freq / amp | `(x+y)*1.8 @ 0.006` | `(x+y)*1.8 @ 0.006` | ✅ |
| Total grain amp | ≤ `0.014` | `0.008+0.006=0.014` | ✅ |
| Speckle scale / amp | `22.0 / 0.012` | `22.0 / 0.012` | ✅ |
| `slabSize` | `8.0` | `8.0` | ✅ |
| `slabVar` mix | `0.97–1.03` | `mix(0.97, 1.03, …)` | ✅ |
| Macro freqs | `0.18 / 0.15` | `0.18 / 0.15` | ✅ |
| Wood / stone mult | `0.56 / 0.54` | `0.56 / 0.54` | ✅ |
| Vignette | `0.18` | `0.18` | ✅ |
| Edge AO peak / band | `0.30 / 0.28` | `0.30 / 0.28` | ✅ |
| Sin freq cap | ≤ `5.0` | max `4.2` (sin terms) | ✅ |

#### §2 Walls & beams

| Parameter | PLAN v2 | Code | Match |
|-----------|---------|------|-------|
| Wall material | `MeshStandardMaterial` | `MeshStandardMaterial` | ✅ |
| Wall color / rough / metal / env | `#3a3028` `0.90` `0.02` `0.42` | same | ✅ |
| `createBeamMaterial()` | `#44382e`, emissive `#2a2218@0.10` | same | ✅ |
| Beam cross-section | `0.38 × 0.28` | `BoxGeometry(0.38, 0.28, …)` | ✅ |
| `beamY` | hold | `ROOM_HEIGHT - 1.35` | ✅ |

#### §3 Props (`WorkshopProps.ts`, `WorkshopLighting.ts`)

| Index | PLAN `(x,z) scale` | Code | Match |
|-------|-------------------|------|-------|
| 0 | `(-3.4, 4.5) 1.25` | same | ✅ |
| 1 | `(3.4, 4.5) 1.20` | same | ✅ |
| 8 | `(-3.8, 4.6) 1.22` | same | ✅ |
| 9 | `(3.8, 4.6) 1.28` | same | ✅ |
| 10 | `(-4.2, 4.8) 1.18` | same | ✅ |
| 11 | `(4.2, 4.8) 1.22` | same | ✅ |
| Crate albedo / emissive / env | `#5a4838` `#1a1410@0.08` `0.48` | same | ✅ |
| Paper emissive | `#e8e4dc @ 0.04` | same | ✅ |
| Papers on hero 0–5 | count `6` | `paperCount = 6`, loop `0..5` | ✅ |
| Hero meshes (full) | `(-3.5,4.4)` `(3.6,4.7)` scale `1.15` | same | ✅ |
| Lite layout | z `4.4–4.8`, scale `≥1.15` | `4.4–4.8`, min `1.15` | ✅ |
| Prop rim lights | 2× `@0.22`, range `5.5`, `(±3.2, 1.6, 4.4)` | same | ✅ |
| Prop rim fade | `0.22→0` by signal `0.15` | `propRimFade = max(0, 1 - signal/0.15)` | ✅ |
| Lite light scale | `×0.65`, single rim | `liteScale = 0.65`, one rim | ✅ |

#### §4 Window spill & mullions

| Parameter | PLAN v2 | Code | Match |
|-----------|---------|------|-------|
| `WINDOW_WIDTH` / `HEIGHT` | `4.0 / 3.0` | `stageConstants.ts` | ✅ |
| Mullion grid | 3×2, bar `0.06` | 6 panes + H + 2V @ `0.06` | ✅ |
| Pane emissive base | `0.66` | `tickWindowIntensity` base `0.66` | ✅ |
| Pane opacity | `0.92` | `createWindowEmissiveMaterial` | ✅ |
| Shaft opacity | `0.17` (cap `0.18`) | base `0.17`, `min(0.18, …)` | ✅ |
| Shaft height | `ROOM_HEIGHT × 0.68` | same | ✅ |
| Shaft Z | `BACK_WALL_Z + 1.8` | same | ✅ |
| Directional intensity | `0.88` | `0.88` (full) | ✅ |
| Idle tick floor | `≥0.78` | `0.88 × 0.92 = 0.8096` | ✅ |
| Point intensity / range | `0.52 / 16` | same | ✅ |
| Shaft × fog coupling | `opacity × (1 + fogDensity × 6)` | `0.17 × (1 + 0.04232×6)` capped | ✅ |

#### §5 Fog & stage fill (`stageConstants.ts`, `Stage.ts`)

| Parameter | PLAN v2 | Code | Match |
|-----------|---------|------|-------|
| `FOG_BASE_DENSITY` | `0.046` | `0.046` | ✅ |
| `FOG_BASE_DENSITY_LITE` | `0.038` | `0.038` | ✅ |
| Idle density multiplier | `×0.92` → `0.0423` | `fogBaseDensity * 0.92` | ✅ |
| Idle fog color lerp | `0.34` | `0.34` | ✅ |
| Idle background lerp | `0.14` | `0.14` | ✅ |
| `AmbientLight` | hold `0.095` | `0.095` | ✅ |
| Fill intensity / pos | `0.48`, `(-2.6, 2.0, 2.8)` | same | ✅ |
| Rim intensity | `0.58` | `0.58` | ✅ |
| `environmentIntensity` | `0.65` | `0.65` | ✅ |

---

## Downstream ship gates (not verifier-passed)

| Gate | Status | Notes |
|------|--------|-------|
| `REPORT.md` + PNG artifacts | **BLOCK** | Not present |
| Capture harness run | **BLOCK** | `capture-step01.mjs` exists; not executed in verify |
| Owner UI check | **BLOCK** | Out of verifier scope |
| `step-03` / `step-05` smoke | **BLOCK** | Not run |
| `src/three/AGENTS.md` v2 constants | **BLOCK** | Still documents v1 (`0.044`, `×0.85`) |

---

## Diff summary

```
7 files changed, 149 insertions(+), 90 deletions(-)
```

No commits on branch yet; verification against working tree vs `main`.

---

## Verifier sign-off

**Code implementation: SHIP.** All PLAN-scoped files, constants, and out-of-scope boundaries match `PLAN.md` and `IMPLEMENTER.md`. Proceed to capture + `REPORT.md` + `AGENTS.md` update before merge ship gate.
