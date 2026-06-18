# workshop-env-v2 — Implementer checklist

**Spec:** `PLAN.md` (source of truth)  
**Branch:** `fix/workshop-env-v2`  
**Camera:** VOID preset unchanged — no `Camera.ts` edits

---

## File-by-file checklist

### `src/three/scenes/environment/workshopMaterials.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| `createWoodWallMaterial()` → `MeshStandardMaterial` | ✅ | `#3a3028`, roughness `0.90`, metalness `0.02`, `envMapIntensity 0.42` |
| `createBeamMaterial()` (new) | ✅ | `#44382e`, emissive `#2a2218 @ 0.10` |
| Window emissive intensity | ✅ | `0.66` |
| Window pane opacity | ✅ | `0.92` |
| Floor `grainFine` removed | ✅ | amp `0`, no high-freq sin |
| Floor `grainMed` | ✅ | `4.2/3.6 @ 0.008` |
| Floor `grainCoarse` | ✅ | `(x+y)*1.8 @ 0.006` |
| Floor speckle | ✅ | `hash(floor(xz*22)) @ 0.012` |
| Floor `slabSize` | ✅ | `8.0`, mix `0.97–1.03` |
| Floor macro freqs | ✅ | `0.18 / 0.15` |
| Wood/stone mult | ✅ | `0.56 / 0.54` |
| Vignette | ✅ | `0.18` |
| Platform edge AO | ✅ | peak `0.30`, band `0.28` |

### `src/three/scenes/environment/WorkshopShell.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| 3×2 mullion grid | ✅ | 6 panes, bar `0.06`, V at `±width/3`, H at center |
| Beam material | ✅ | `createBeamMaterial()` |
| Beam cross-section | ✅ | `0.38 × 0.28` |
| Shaft opacity | ✅ | base `0.17`, capped `0.18` with fog coupling |
| Shaft height | ✅ | `ROOM_HEIGHT × 0.68` |
| Shaft Z offset | ✅ | `BACK_WALL_Z + 1.8` |
| `tickWindowIntensity` base (full) | ✅ | `0.66` |
| Shaft × fog coupling | ✅ | `opacity × (1 + fogDensity × 6)` at idle `0.046×0.92` |

### `src/three/scenes/environment/WorkshopProps.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Hero crates 0,1,8–11 positions/scales | ✅ | z `4.5–4.8`, scale `1.18–1.28` |
| Lite layout | ✅ | z `4.4–4.8`, scale `≥1.15` |
| Crate albedo / emissive / env | ✅ | `#5a4838`, `#1a1410@0.08`, `envMapIntensity 0.48` |
| Papers on hero indices 0–5 | ✅ | count `6`, emissive `0.04` |
| Hero meshes (full tier) | ✅ | 2 meshes at `(-3.5,4.4)` / `(3.6,4.7)` scale `1.15` |

### `src/three/scenes/environment/WorkshopLighting.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Window directional intensity | ✅ | `0.88` (full) |
| Window point intensity / range | ✅ | `0.52` / `16` |
| Prop rim lights | ✅ | 2× `PRACTICAL_WARM` @ `0.22`, range `5.5`, pos `(±3.2, 1.6, 4.4)` |
| Prop rim signal fade | ✅ | `0.22 → 0` by `signal 0.15` |
| Lite tier light scale | ✅ | `× 0.65`, single prop rim |

### `src/three/scenes/environment/stageConstants.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| `WINDOW_WIDTH` / `WINDOW_HEIGHT` | ✅ | `4.0` / `3.0` |
| `FOG_BASE_DENSITY` | ✅ | `0.046` |
| `FOG_BASE_DENSITY_LITE` | ✅ | `0.038` |

### `src/three/scenes/Stage.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Idle fog density multiplier | ✅ | `× 0.92` |
| Idle fog color lerp | ✅ | `0.34` |
| Idle background lerp | ✅ | `0.14` |
| Fill intensity / position | ✅ | `0.48`, `(-2.6, 2.0, 2.8)` |
| Rim intensity | ✅ | `0.58` |
| `environmentIntensity` | ✅ | `0.65` |

### Docs / tooling

| Item | Status |
|------|--------|
| `capture-step01.mjs` (v2 paths) | ✅ |
| `.gitignore` workshop-env-v2 block | ✅ |
| `IMPLEMENTER.md` | ✅ |

---

## PLAN compliance notes

- **Designer A/B conflicts:** Resolved per PLAN — conservative fog bump (`0.046`, idle `×0.92`) not Designer A `0.048×1.0`; emissive `0.66` not A `0.68`; hero z `4.5–4.8` not B `3.8–4.6`.
- **Out of scope (not touched):** `Camera.ts`, `WorkshopFloor.ts`, `createWorkshopEnvironment.ts`, coil/grid/VFX, `palette.ts` (`WORKSHOP_WOOD` kept; wall color inline).
- **Shaft opacity cap:** Fog coupling can exceed `0.18`; capped per PLAN risk mitigation.
- **Downstream:** Run capture harness + write `REPORT.md` with PNG artifacts before ship gate.

---

## Verification

```bash
npm run typecheck
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01.mjs
```
