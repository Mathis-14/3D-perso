# workshop-env-v3 — Verifier report

**Branch:** `fix/workshop-env-v3` (uncommitted working tree)  
**Spec:** `PLAN.md`  
**Implementer checklist:** `IMPLEMENTER.md`  
**Verifier scope:** code gates only (not capture / REPORT / owner UI)

---

## Verdict

| Layer | Result |
|-------|--------|
| **Code gates** | **SHIP** — all 5 code gates pass |
| **Ship gates** (downstream) | **BLOCK** — `REPORT.md` + dual fidelity PNGs, `probe-bands.json`, owner UI |

---

## Code gates

### 1. `Camera.ts` untouched — **SHIP**

| Check | Result |
|-------|--------|
| `git diff main -- src/three/core/Camera.ts` | Empty |
| VOID preset | `(0, 1.0, 7.2)` FOV **36** — unchanged |
| `src/three/scenes/Camera.ts` | Does not exist (PLAN path alias → `src/three/core/Camera.ts`) |

### 2. `npm run typecheck` — **SHIP**

```
> tsc --noEmit
(exit 0)
```

### 3. File scope (strict) — **SHIP**

**Changed (3 source files + tooling):**

| Path | In PLAN scope |
|------|---------------|
| `src/three/scenes/environment/WorkshopProps.ts` | ✅ |
| `src/three/scenes/environment/WorkshopLighting.ts` | ✅ |
| `src/three/scenes/Stage.ts` | ✅ |
| `.gitignore` | ✅ workshop-env-v3 capture harness block |

**Untouched (explicit out-of-scope):**

| Path | Diff |
|------|------|
| `src/three/core/Camera.ts` | None |
| `src/three/scenes/environment/WorkshopShell.ts` | None |
| `src/three/scenes/environment/workshopMaterials.ts` | None |
| `src/three/scenes/environment/WorkshopFloor.ts` | None |
| `src/three/scenes/environment/stageConstants.ts` | None |
| `src/three/scenes/environment/createWorkshopEnvironment.ts` | None |
| Coil / grid / VFX modules | None |

### 4. No scope creep (coil / camera / VFX) — **SHIP**

- No coil, lightning, grid-shader, shell, floor, or post/VFX file diffs.
- `Stage.ts` diff limited to idle fog density multiplier, fog color lerp, and background lerp — no fill/rim/env or coil/grid policy edits.

### 5. PLAN numeric constants — **SHIP**

#### §1 Props — hero layout (`WorkshopProps.ts`)

| Index | PLAN `(x, z) scale` | Code | Match |
|-------|---------------------|------|-------|
| 0 | `(-3.3, 4.3) 1.35` | same | ✅ |
| 1 | `(3.3, 4.3) 1.32` | same | ✅ |
| 8 | `(-4.0, 4.4) 1.34` | same | ✅ |
| 9 | `(4.0, 4.4) 1.36` | same | ✅ |
| 10 | `(-4.3, 4.5) 1.32` | same | ✅ |
| 11 | `(4.3, 4.5) 1.34` | same | ✅ |

Hero z band `4.3–4.5`; hero scale floor `1.32` — satisfied.

#### §1 Props — proxy boxes (full tier)

| Proxy | PLAN | Code | Match |
|-------|------|------|-------|
| LL-A | `(-4.6, 4.2)` `(1.4, 1.1, 0.9)` `rotY 0.15` | same + `yOffset 0.02` | ✅ |
| LL-B | `(-3.0, 4.1)` `(1.2, 0.9, 1.0)` `rotY 0.55` | same + `yOffset -0.02` | ✅ |
| LR-A | `(4.6, 4.2)` mirror LL-A | same | ✅ |
| LR-B | `(3.0, 4.1)` mirror LL-B | same | ✅ |

- Geometry: `BoxGeometry` with `flatShading: true` via `createProxyCrateMaterial()` — ✅
- Hero tilted meshes removed; 4 proxy boxes added — ✅
- Rope anchor relocated to layout index **6** `(-5.8, 6.4)` — ✅

#### §1 Props — proxy material

| Parameter | PLAN v3 | Code | Match |
|-----------|---------|------|-------|
| Albedo | `#6a5440` | `#6a5440` | ✅ |
| `roughness` | `0.95` | `0.95` | ✅ |
| `flatShading` | `true` | `true` | ✅ |
| `emissive` / intensity | `#221a14 @ 0.12` | same | ✅ |
| `envMapIntensity` | `0.55` | `0.55` | ✅ |

#### §1 Props — instanced / papers / lite

| Parameter | PLAN | Code | Match |
|-----------|------|------|-------|
| Instanced crate albedo / emissive | hold v2 | `#5a4838`, `0.08` | ✅ |
| Paper emissive | hold `0.04` | `0.04` | ✅ |
| Paper indices | `0, 8, 10` (3 sheets) | `PAPER_CRATE_INDICES` | ✅ |
| Lite proxies | `(±3.8, 4.2)` scale `1.25` | `LITE_PROXY_LAYOUT` | ✅ |

#### §1 Prop rim (`WorkshopLighting.ts`)

| Parameter | PLAN v3 | Code | Match |
|-----------|---------|------|-------|
| Intensity (idle) | `0.28` | `0.28` | ✅ |
| Position | `(±3.4, 1.8, 4.0)` | same | ✅ |
| Range | `6.0` | `6.0` | ✅ |
| Fade tick | `0.28 → 0` by signal `0.15` | `0.28 * propRimFade` | ✅ |
| Lite scale | `× 0.65`, single rim | `liteScale = 0.65` | ✅ |

#### §2 Fog & stage fill (`Stage.ts`)

| Parameter | PLAN v3 | Code | Match |
|-----------|---------|------|-------|
| `FOG_BASE_DENSITY` | hold `0.046` | unchanged in `stageConstants.ts` | ✅ |
| Idle density multiplier | `× 0.85` | `fogBaseDensity * 0.85` | ✅ |
| Idle fog color lerp | `0.30` | `0.30` | ✅ |
| Idle background lerp | `0.12` | `0.12` | ✅ |
| Fill / rim / `environmentIntensity` | hold `0.48` / `0.58` / `0.65` | no diff | ✅ |

---

## Downstream ship gates (not verifier-passed)

| Gate | Status | Notes |
|------|--------|-------|
| **Props gate** `propPeaks.total ≥ 2` | **BLOCK** | `probe-bands.mjs` not run; no `probe-bands.json` |
| `REPORT.md` + dual fidelity PNGs | **BLOCK** | Not present |
| Capture harness | **BLOCK** | `capture-step01.mjs` exists; `capture-step01-b.mjs` referenced in PLAN but absent; neither executed |
| Composite **≥ 3.7/5** (A) / **≥ 3.5/5** (B) | **BLOCK** | Requires capture + designer fidelity pass |
| Owner UI check | **BLOCK** | Out of verifier scope |
| `step-03` / `step-05` smoke | **BLOCK** | Not run |

---

## Diff summary

```
4 files changed, 100 insertions(+), 42 deletions(-)
```

No commits on branch yet; verification against working tree vs `main`.

---

## Verifier sign-off

**Code implementation: SHIP.** All PLAN-scoped files, constants, and out-of-scope boundaries match `PLAN.md` and `IMPLEMENTER.md`. `Camera.ts` is untouched. Proceed to capture + `probe-bands.mjs` + `REPORT.md` before merge ship gate.
