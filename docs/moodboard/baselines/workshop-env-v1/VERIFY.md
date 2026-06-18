# workshop-env-v1 — Code verification

**Branch:** `fix/workshop-env-v1` (uncommitted working tree)  
**Base:** `main` @ `a952b31`  
**Spec:** `docs/moodboard/baselines/workshop-env-v1/PLAN.md`  
**Verifier run:** 2026-06-18  
**Scope:** Static code gates requested before visual capture / owner UI sign-off.

---

## Summary

| Gate | Result |
|------|--------|
| `npm run typecheck` | **PASS** |
| `isIdle` gating | **PASS** |
| No `Camera.ts` edits | **PASS** |
| Lite tier scaling | **PASS** |
| Dispose patterns intact | **PASS** |
| `FOG_SIGNAL_RAMP` unchanged | **PASS** |

**Code verification verdict: SHIP**

> PR ship gate (`REPORT.md` + PNG captures + owner UI) is **not** covered here and remains open per PLAN §ship gate.

---

## 1. `npm run typecheck`

**PASS**

```
npm run typecheck
> tsc --noEmit
(exit 0)
```

---

## 2. `isIdle` gating

**PASS**

PLAN risk: *"Gate all idle tuning behind `isIdle`"* (fog/background density/color; non-idle signal paths must not regress).

`Stage.ts` defines idle as `scroll.signal < 0.05 && scroll.overload < 0.05` and branches all new atmosphere tuning on it:

| Behavior | Idle branch | Non-idle branch |
|----------|-------------|-----------------|
| `scene.background` | `FOG_WORKSHOP → WINDOW_LIGHT` @ `0.12` | `FOG_WORKSHOP → SCENE_BG` via `(signal - 0.05) / 0.95` (unchanged shape) |
| `scene.fog.color` | `SCENE_BG → WINDOW_LIGHT` @ `0.30` (was `0.15`) | `SCENE_BG → FOG_WORKSHOP` @ `0.55` (unchanged) |
| `scene.fog.density` | `fogBaseDensity * 0.95` (was `* 0.85`) | `fogBaseDensity + scroll.signal * FOG_SIGNAL_RAMP` (unchanged) |

Evidence (`src/three/scenes/Stage.ts` L171–195):

```ts
const isIdle = scroll.signal < 0.05 && scroll.overload < 0.05
// background: isIdle ? FOG_WORKSHOP.lerp(WINDOW_LIGHT, 0.12) : signal-driven SCENE_BG mix
// fog color:   isIdle ? SCENE_BG.lerp(WINDOW_LIGHT, 0.30)     : SCENE_BG.lerp(FOG_WORKSHOP, 0.55)
// fog density: isIdle ? fogBaseDensity * 0.95                  : fogBaseDensity + signal * FOG_SIGNAL_RAMP
```

**Note (acceptable per PLAN §implementation order):** Stage fill (`AmbientLight` `0.095`, `fill` `0.42`, `environmentIntensity` `0.62`) is a global lift, not `isIdle`-gated. Workshop lighting/shell emissive still modulate via `scroll.signal` / `manualCharge` at all phases — pre-existing pattern; idle floor values occur when `signal === 0`.

---

## 3. No `Camera.ts` edits

**PASS**

PLAN out-of-scope: `src/three/core/Camera.ts` (#6).

```bash
git diff main -- src/three/core/Camera.ts   # empty
git diff HEAD -- src/three/core/Camera.ts   # empty
```

No camera module appears in the changed-file set (`palette.ts`, `Stage.ts`, six `environment/*` files only).

---

## 4. Lite tier scaling

**PASS**

PLAN: *"Lite tier scales ~0.65× on lights, keeps single center window."*

| Surface | Full | Lite | Ratio / pattern |
|---------|------|------|-----------------|
| `WorkshopLighting` `baseIntensity` (tick driver) | `0.82` | `0.52` | `0.634` ≈ 0.65× |
| `WorkshopShell` emissive tick base | `0.58` | `0.38` | `0.655` ≈ 0.65× |
| Window count | `x = ±4.2` (two) | `x = 0` single, `liteWidth = WINDOW_WIDTH * 1.15` | single center window |
| `FOG_BASE_DENSITY_*` | `0.044` | `0.036` | separate lite constant (PLAN target) |
| `LITE_CRATE_LAYOUT` | — | 4 crates, `z ∈ [4.8, 5.0]`, `\|x\| ∈ [3.4, 3.8]` | matches PLAN table |
| Hero extras | papers + rope | skipped (`tier === 'full'` guard) | lite perf guard intact |

Evidence: `WorkshopLighting.ts` L20–44, `WorkshopShell.ts` L99–120 & L147–149, `stageConstants.ts` L33–34, `WorkshopProps.ts` L43–47 & L98.

---

## 5. Dispose patterns intact

**PASS**

No dispose logic removed or bypassed in the diff. Established patterns preserved:

| Module | Pattern |
|--------|---------|
| `WorkshopShell.ts` | `trackDispose(geometries, materials, …)` + `dispose()` iterates both `Set`s |
| `WorkshopLighting.ts` | `dispose()` calls `light.dispose()` on directionals and points |
| `WorkshopProps.ts` | `geometries` / `materials` `Set`s + `dispose()` loops (module-level `CRATE_GEOMETRY` / `PAPER_GEOMETRY` shared — pre-existing, unchanged) |
| `createWorkshopEnvironment.ts` | chains `shell` → `floor` → `props` → `lighting` dispose (file untouched) |
| `Stage.ts` | `environment.dispose()` + grid/backdrop/groundRing/envTexture disposal (unchanged structure) |

---

## 6. `FOG_SIGNAL_RAMP` unchanged

**PASS**

```bash
git diff main -- src/three/scenes/environment/stageConstants.ts
# only FOG_BASE_DENSITY (0.038→0.044) and FOG_BASE_DENSITY_LITE (0.032→0.036);
# FOG_SIGNAL_RAMP line untouched
```

Current value: `export const FOG_SIGNAL_RAMP = 0.03` (`stageConstants.ts` L35).  
Usage unchanged: `fogBaseDensity + scroll.signal * FOG_SIGNAL_RAMP` only in non-idle branch (`Stage.ts` L194).

---

## Files reviewed

| File | In diff | Reviewed |
|------|---------|----------|
| `src/three/scenes/Stage.ts` | yes | yes |
| `src/three/scenes/environment/WorkshopShell.ts` | yes | yes |
| `src/three/scenes/environment/WorkshopLighting.ts` | yes | yes |
| `src/three/scenes/environment/WorkshopProps.ts` | yes | yes |
| `src/three/scenes/environment/stageConstants.ts` | yes | yes |
| `src/three/scenes/environment/workshopMaterials.ts` | yes | yes |
| `src/three/palette.ts` | yes | yes (`FOG_WORKSHOP` `#141820` → `#1a2230`) |
| `src/three/core/Camera.ts` | no | confirmed absent from diff |

---

## Verdict

**SHIP** — all requested static code gates pass.

**Not verified (downstream ship gate):** `docs/moodboard/baselines/workshop-env-v1/REPORT.md`, capture PNGs (`click00-step-01-full.png`, `click00-step-01-webgl.png`), MANIFEST step-01 acceptance rows, owner desktop + lite UI check.
