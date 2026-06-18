# workshop-env-v1 — Quality review

**Reviewer:** QUALITY subagent  
**Date:** 2026-06-18  
**Diff base:** uncommitted working tree vs `main`  
**Plan:** `docs/moodboard/baselines/workshop-env-v1/PLAN.md`  
**MANIFEST frame:** `step-01`

---

## Verdict: **BLOCK**

Code diff is **scoped and convention-aligned** — ready for capture/QA. Merge is **blocked** until living-doc sync and mandatory ship-gate artifacts land.

| Gate | Status |
|------|--------|
| Scope discipline (no camera/coil) | **PASS** |
| Monolith tripwires | **PASS** |
| Convention match | **PASS** (minor plan deltas) |
| Perf risk | **PASS** (disclosed) |
| Living doc (`src/three/AGENTS.md`) | **FAIL** — stale PR21 constants |
| Typecheck | **PASS** (`npm run typecheck`) |
| Visual ship gate (`REPORT.md` + PNG) | **FAIL** — not present |
| Owner UI check | **FAIL** — not recorded |

---

## Scope discipline

**PASS** — Diff touches only PLAN-listed environment files plus baseline gitignore wiring.

| File | In PLAN? | Notes |
|------|----------|-------|
| `stageConstants.ts` | ✓ | Fog density constants |
| `WorkshopShell.ts` | ✓ | Shafts, emissive tick base |
| `workshopMaterials.ts` | ✓ | Wall grain, floor albedo, window emissive |
| `WorkshopLighting.ts` | ✓ | Window directionals/points, tick curve |
| `Stage.ts` | ✓ | Idle fog/background, ambient/fill |
| `palette.ts` | ✓ | `FOG_WORKSHOP` shift |
| `WorkshopProps.ts` | ✓ | Crate layout + material rim |
| `.gitignore` | ✓ | Baseline folder track/ignore pattern |

**Out-of-scope files unchanged:** `Camera.ts`, all `src/three/scenes/coil/*`, `TeslaCoil.ts`, `groundVisualPolicy.ts`, `createGridFloor`. Coil geometry and camera pose untouched.

`Stage.ts` still imports `computeGroundVisualState`; idle `gridMix` path not modified — PR22 floor-vs-grid policy preserved.

---

## Monolith tripwires

**PASS** — No module crosses ~400 lines; no new monolithic functions.

| Module | Lines | Limit |
|--------|------:|------:|
| `Stage.ts` | 373 | 400 |
| `WorkshopShell.ts` | 166 | 400 |
| `WorkshopProps.ts` | 136 | 400 |
| `workshopMaterials.ts` | 138 | 400 |
| `WorkshopLighting.ts` | 70 | 400 |

Changes are numeric tuning and layout constants inside existing factory/tick patterns — no geometry + shader + event + cleanup fusion.

---

## Convention match

**PASS** — Matches `src/three/AGENTS.md` layer discipline and PLAN implementation order.

- Hero colors remain in `palette.ts` (`FOG_WORKSHOP` → `#1a2230`, within PR21 swatch band `#121e2a`–`#1e2a42`).
- Idle tuning gated behind `isIdle` (`scroll.signal < 0.05 && scroll.overload < 0.05`) — signal/overload phases not structurally altered.
- No React imports, no new dependencies, no RAF network calls.
- Prop/crate materials use `MeshStandardMaterial` + `envMapIntensity` (not emissive cheat) — aligns with PR23 cinematic policy.
- `WorkshopFloor.ts` / `createWorkshopEnvironment.ts` unchanged — floor lift handled in shader only, as PLAN allows.

### Plan numeric alignment

| Parameter | PLAN target | Implemented | Match |
|-----------|-------------|-------------|-------|
| `FOG_BASE_DENSITY` | `0.044` | `0.044` | ✓ |
| Idle density multiplier | `× 0.85` → eff. `0.037` | `× 0.95` → eff. `0.0418` | **Δ** denser than spec |
| Idle fog color lerp | `0.30` | `0.30` | ✓ |
| Idle background lerp | `FOG_WORKSHOP → WINDOW_LIGHT @ 0.12` | same | ✓ |
| Window directional (full) | `0.78`, tick ≥ `0.62` | `0.78`; idle tick ≈ `0.64` | ✓ |
| Window point (idle) | `0.45` | tick base `0.38` × flicker ≈ `0.35` | **Δ** constructor `0.45` overridden by tick |
| Shaft opacity | `0.14` | `0.14` | ✓ |
| Ambient / fill | `0.095` / `0.42` | same | ✓ |
| Hero crate positions (indices 0,1,8–11) | per table | exact match | ✓ |
| Floor vignette / albedo multipliers | `0.20`, `×0.52/×0.54` | same | ✓ |

Two deltas are acceptable tuning levers for capture QA but should be cited in `REPORT.md` if retained.

---

## Perf risk

**PASS** — No new geometry instances, lights, or draw calls.

| Change | Perf impact |
|--------|-------------|
| Light intensity increases (existing 2 directionals + 1–2 points) | Negligible — same shadow-less lights |
| Shaft opacity `0.04 → 0.14` | Low — 1–2 transparent planes, `depthWrite: false`; watch bloom halos (PLAN risk row) |
| Brighter ambient/fill + higher fog density | Low — slightly more fragment work in haze |
| Crate reposition + albedo lift | None — same instanced count |
| `envMapIntensity: 0.35` on crates | Low — existing PMREM env map |

Lite tier: single center directional unchanged at `0.32`; `baseIntensity` lite `0.52` scales appropriately. No extra hero meshes on lite.

**Disclosed risks (verify in capture):** coil contrast wash from brighter floor/fog; shaft bloom clip at `0.14` opacity (PLAN cap `0.16` if halos appear).

---

## Living doc updates required

**FAIL** — Root + `src/three/AGENTS.md` normative rule: durable constants must update in the same change.

`src/three/AGENTS.md` § Workshop env readability (PR21) still documents:

- `FOG_BASE_DENSITY` `(0.038 full) × 0.85`
- Window emissive base `0.42`
- No mention of idle `scene.background` lerp

**Required before merge:**

1. Update PR21 bullet list to current idle values (`0.044`, `× 0.95`, emissive `0.58`, background lerp `0.12`, `FOG_WORKSHOP` `#1a2230`).
2. Optionally add one-line note that shaft opacity P0 proxy replaces true volumetrics (PLAN known gap).

---

## Ship gate checklist (PLAN + root AGENTS.md)

- [ ] `docs/moodboard/baselines/workshop-env-v1/REPORT.md`
- [ ] `click00-step-01-full.png`, `click00-step-01-webgl.png`
- [ ] Dual fidelity cites MANIFEST `step-01` rows (not JSON PASS alone)
- [ ] Smoke re-capture `step-03` / `step-05` — no MANIFEST regression vs `main-audit-v1`
- [ ] Owner desktop + mobile/lite UI check
- [ ] `src/three/AGENTS.md` PR21 sync

---

## Unblock path

1. Sync `src/three/AGENTS.md` PR21 constants (same commit or immediately before merge).
2. Run `docs/moodboard/baselines/main-audit-v1/capture.mjs` at `FIDELITY_URL` (port 3025), `click00`, full + webgl.
3. Write `REPORT.md` with PNG filenames, plan deltas (idle fog multiplier, point tick base), bloom/shaft observation.
4. Owner sign-off on desktop + lite viewport.

After 1–4: re-run QUALITY → expect **SHIP**.
