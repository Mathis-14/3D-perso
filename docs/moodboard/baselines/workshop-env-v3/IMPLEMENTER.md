# workshop-env-v3 — Implementer checklist

**Spec:** `PLAN.md` (source of truth)  
**Branch:** `fix/workshop-env-v3`  
**Camera:** VOID preset unchanged — no `Camera.ts` edits

---

## File-by-file checklist

### `src/three/scenes/environment/WorkshopProps.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Hero crates 0,1,8–11 positions/scales | ✅ | z `4.3–4.5`, scale `1.32–1.36` |
| `createProxyCrateMaterial()` | ✅ | `#6a5440`, emissive `#221a14@0.12`, `flatShading`, `envMapIntensity 0.55` |
| Full-tier proxy boxes | ✅ | 4× hard-edged boxes at lower-third periphery |
| Lite-tier proxy boxes | ✅ | 2× at `(±3.8, 4.2)` scale `1.25` |
| Papers on hero indices | ✅ | `0, 8, 10` only (3 sheets) |
| Instanced crate albedo / emissive | ✅ | hold v2 (`#5a4838`, `0.08`) |
| Rope anchor | ✅ | relocated to depth row `(-5.8, 6.4)` (layout index 6) |
| Proxy Y offset | ✅ | `±0.02` to reduce z-fighting |

### `src/three/scenes/environment/WorkshopLighting.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Prop rim intensity (idle) | ✅ | `0.28` |
| Prop rim position | ✅ | `(±3.4, 1.8, 4.0)` |
| Prop rim range | ✅ | `6.0` |
| Prop rim signal fade | ✅ | `0.28 → 0` by `signal 0.15` |
| Lite tier light scale | ✅ | `× 0.65`, single prop rim |

### `src/three/scenes/Stage.ts`

| Item | Status | PLAN value |
|------|--------|------------|
| Idle fog density multiplier | ✅ | `× 0.85` |
| Idle fog color lerp | ✅ | `0.30` |
| Idle background lerp | ✅ | `0.12` |
| Fill / rim / `environmentIntensity` | ✅ | hold v2 (`0.48` / `0.58` / `0.65`) |

### Docs / tooling

| Item | Status |
|------|--------|
| `capture-step01.mjs` (v3 paths) | ✅ |
| `.gitignore` workshop-env-v3 block | ✅ |
| `IMPLEMENTER.md` | ✅ |

---

## PLAN compliance notes

- **Out of scope (not touched):** `Camera.ts`, `WorkshopShell.ts`, `workshopMaterials.ts`, `WorkshopFloor.ts`, `stageConstants.ts`, coil/grid/VFX, `createWorkshopEnvironment.ts`.
- **v2 wins held:** walls, windows, floor shader unchanged.
- **Downstream:** Run capture harness + `probe-bands.mjs`; write `REPORT.md` with PNG artifacts before ship gate (`propPeaks.total ≥ 2`).

---

## Verification

```bash
npm run typecheck
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs
node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs
```
