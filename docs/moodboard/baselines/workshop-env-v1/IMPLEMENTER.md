# Implementer — workshop-env-v1

**Branch:** `fix/workshop-env-v1`  
**Spec:** `PLAN.md` (authoritative; Designer A/B are reference only)  
**Date:** 2026-06-18

---

## Files changed

| File | Changes |
|------|---------|
| `src/three/scenes/environment/stageConstants.ts` | `FOG_BASE_DENSITY` → `0.044`; `FOG_BASE_DENSITY_LITE` → `0.036` |
| `src/three/scenes/environment/WorkshopShell.ts` | Shaft opacity `0.14`, height `×0.62`, Z `BACK_WALL_Z + 2.2`; emissive tick base `0.58` |
| `src/three/scenes/environment/WorkshopLighting.ts` | Directional `0.78`, point `0.45`/range `14`; tick formula aligned to PLAN idle floor |
| `src/three/scenes/Stage.ts` | Ambient `0.095`, fill `0.42`, `environmentIntensity` `0.62`; idle fog color lerp `0.30`, background lerp `0.12`, density `×0.85` |
| `src/three/scenes/environment/WorkshopProps.ts` | Six hero crate positions per PLAN; albedo `#4a3a2c`; `envMapIntensity: 0.35`; lite layout `z 4.8–5.2`, `\|x\| 3.2–3.8` |
| `src/three/scenes/environment/workshopMaterials.ts` | Window emissive `0.58`; floor wood `×0.54`, stone `×0.52`, vignette `0.20` |
| `src/three/palette.ts` | `FOG_WORKSHOP` → `#1a2230` (swatch band `#121e2a`–`#1e2a42`) |

**Not touched (PLAN optional / out of scope):** `WorkshopFloor.ts` (platform lip mesh deferred), `createWorkshopEnvironment.ts` (no coupling added), `Camera.ts` (explicitly out of scope).

---

## PLAN compliance table

### Fog & atmosphere

| Parameter | PLAN target | Before audit | After implement | Status |
|-----------|-------------|--------------|-----------------|--------|
| `FOG_BASE_DENSITY` | `0.044` | `0.038` | `0.044` | PASS |
| Idle effective density (`× 0.85`) | `0.037` | `0.0323` (`×0.85` on `0.038`) | `0.0374` (`0.044 × 0.85`) | PASS (fixed `×0.95` → `×0.85`) |
| `FOG_BASE_DENSITY_LITE` | `0.036` | `0.032` | `0.036` | PASS |
| Idle fog color lerp → `WINDOW_LIGHT` | `0.30` | `0.15` | `0.30` | PASS |
| Idle `scene.background` lerp | `FOG_WORKSHOP → WINDOW_LIGHT` at `0.12` | static `FOG_WORKSHOP` | `0.12` | PASS |
| `FOG_SIGNAL_RAMP` | `0.03` (hold) | `0.03` | `0.03` | PASS |
| `FOG_WORKSHOP` swatch band | `#121e2a`–`#1e2a42` | `#141820` | `#1a2230` | PASS |

### Window lighting

| Parameter | PLAN target | Before | After | Status |
|-----------|-------------|--------|-------|--------|
| DirectionalLight intensity (full idle) | `0.78` → tick `≥ 0.62` | `0.52` → `~0.41` | `0.78` → min `0.718` (`0.78 × 0.92` flicker) | PASS (fixed tick formula) |
| PointLight intensity | `0.45`, range `14` | `0.28` / `14` | `0.45` / `14` | PASS (fixed tick base `0.38` → `0.45`) |
| `tickWindowIntensity` emissive base | `0.58` | `0.42` | `0.58` | PASS |
| `createWindowEmissiveMaterial` `emissiveIntensity` | `0.58` | `0.48` | `0.58` | PASS |
| Shaft `opacity` | `0.14` | `0.04` | `0.14` | PASS |
| Shaft height | `ROOM_HEIGHT × 0.62` | `× 0.55` | `× 0.62` | PASS |
| Shaft Z offset | `BACK_WALL_Z + 2.2` | `+ 2.8` | `+ 2.2` | PASS |

### Stage fill

| Parameter | PLAN target | Before | After | Status |
|-----------|-------------|--------|-------|--------|
| `AmbientLight` intensity | `0.095` | `0.065` | `0.095` | PASS |
| `fill` (`PRACTICAL_WARM`) intensity | `0.42` | `0.34` | `0.42` | PASS |
| `scene.environmentIntensity` | `0.62` | `0.58` | `0.62` | PASS |

### Shell geometry (hold)

| Parameter | PLAN target | After | Status |
|-----------|-------------|-------|--------|
| Room `24 × 20 × 10` | unchanged | unchanged | PASS |
| Window positions `x = ±4.2`, `WINDOW_Y = 3.2` | unchanged | unchanged | PASS |
| Ceiling beam `beamY` | `ROOM_HEIGHT - 1.35` | `ROOM_HEIGHT - 1.35` | PASS |
| Beam cross-section | `0.32 × 0.24` | `0.32 × 0.24` | PASS |

### Peripheral props

| Crate index | PLAN target `(x, z)` | After | Status |
|-------------|----------------------|-------|--------|
| 0 | `(-3.6, 5.0)` | `(-3.6, 5.0)` | PASS |
| 1 | `(3.6, 5.0)` | `(3.6, 5.0)` | PASS |
| 8 | `(-3.2, 4.8)` | `(-3.2, 4.8)` | PASS |
| 9 | `(3.2, 4.8)` | `(3.2, 4.8)` | PASS |
| 10 | `(-4.0, 5.2)` | `(-4.0, 5.2)` | PASS |
| 11 | `(4.0, 5.2)` | `(4.0, 5.2)` | PASS |
| Crate albedo | `#4a3a2c` | `#4a3a2c` | PASS |
| `envMapIntensity` | `0.35` | `0.35` | PASS |
| Lite tier `z` / `\|x\|` | `4.8–5.2` / `3.2–3.8` | `4.8–5.0` / `3.4–3.8` | PASS |

### Floor (supporting)

| Parameter | PLAN target | Before | After | Status |
|-----------|-------------|--------|-------|--------|
| Vignette falloff | `0.20` | `0.28` | `0.20` | PASS |
| Wood / stone multiplier | `× 0.54` / `× 0.52` | `× 0.48` / `× 0.44` | `× 0.54` / `× 0.52` | PASS |
| `PLATFORM_CLEAR_RADIUS` | `1.35` (hold) | `1.35` | `1.35` | PASS |

---

## Gaps found and fixed this pass

1. **`Stage.ts`** — Idle fog density multiplier was `×0.95` (effective `0.0418`); PLAN requires `×0.85` → `0.037`.
2. **`WorkshopLighting.ts`** — Point tick base was `0.38`; PLAN requires `0.45`.
3. **`WorkshopLighting.ts`** — Directional tick used `baseIntensity 0.82 × 0.78 × flicker`, dipping to `~0.59` below PLAN floor `0.62`. Simplified to `(0.78 + windowBoost × 0.22) × flicker` → idle min `0.718`.

All other PLAN numeric targets were already met in the uncommitted diff.

---

## Designer divergence (not implemented — PLAN wins)

| Designer suggestion | Why skipped |
|---------------------|-------------|
| Designer A: fog density `0.048`, idle `×1.0` | PLAN caps at `0.044` / `×0.85` |
| Designer A: emissive `0.68`, directional `0.82` | PLAN caps emissive `0.58`, directional `0.78` |
| Designer B: fog density down to `0.034` | PLAN explicitly raises to `0.044` |
| Designer A/B: beam resize, mullion grid, hero meshes, floor ring | Out of PLAN P0 scope |

---

## Typecheck

```
npm run typecheck  →  PASS (exit 0)
```

---

## Remaining ship items (not implementer scope)

- [ ] Capture harness: `click00-step-01-full.png`, `click00-step-01-webgl.png` via `capture.mjs`
- [ ] `REPORT.md` with dual-fidelity evidence
- [ ] Owner UI check (desktop full + mobile/lite)
- [ ] Optional follow-up: `WorkshopFloor.ts` platform lip mesh if capture still fails floor row
