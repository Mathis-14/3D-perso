# workshop-env-v2 — Quality review

**Reviewer:** QUALITY subagent  
**Date:** 2026-06-18  
**Plan:** `docs/moodboard/baselines/workshop-env-v2/PLAN.md`  
**Implementer:** `docs/moodboard/baselines/workshop-env-v2/IMPLEMENTER.md`  
**MANIFEST frame:** `step-01`

---

## Verdict: **BLOCK**

Implementation matches PLAN and `IMPLEMENTER.md` checklist; `npm run typecheck` passes. Merge is **blocked** until mandatory ship-gate artifacts and owner sign-off land per root `AGENTS.md`.

| Gate | Status |
|------|--------|
| Baseline folder (PLAN + IMPLEMENTER + capture) | **PASS** |
| Scope discipline (no `Camera.ts` / coil / grid policy) | **PASS** |
| PLAN numeric alignment (code vs spec) | **PASS** |
| Monolith tripwires | **PASS** |
| Living doc (`src/three/AGENTS.md` PR21) | **PASS** — synced to v2 constants this review |
| Typecheck | **PASS** (`npm run typecheck`) |
| PNG capture artifacts (dual fidelity) | **PARTIAL** — files on disk, not cited in `REPORT.md` |
| `REPORT.md` + MANIFEST row verdict | **FAIL** — missing |
| Fidelity A/B sign-off (`FIDELITY-*.md`) | **FAIL** — not present |
| Owner UI check (desktop + lite) | **FAIL** — not recorded |
| `step-03` / `step-05` smoke regression | **FAIL** — not recorded |

---

## Baseline artifacts

| Artifact | Present |
|----------|---------|
| `PLAN.md` | ✓ |
| `IMPLEMENTER.md` | ✓ |
| `capture-step01.mjs` | ✓ |
| `capture-step01-b.mjs` | ✓ (Fidelity B naming) |
| `DESIGNER-A.md` / `DESIGNER-B.md` | ✓ |
| `REPORT.md` | ✗ |
| `FIDELITY-A.md` / `FIDELITY-B.md` | ✗ |

### PNG captures on disk (gitignored)

| File | Harness |
|------|---------|
| `click00-step-01-full.png` | `capture-step01.mjs` |
| `click00-step-01-webgl.png` | `capture-step01.mjs` |
| `capture-step01-b-full.png` | `capture-step01-b.mjs` |
| `capture-step01-b-webgl.png` | `capture-step01-b.mjs` |

Dual fidelity PNGs exist but root ship gate requires them **cited in `REPORT.md`** with MANIFEST `step-01` row scores — not filename presence alone.

---

## `src/three/AGENTS.md` PR21 sync

**Was FAIL — now PASS.** Section still referenced workshop-env-v1 constants (`FOG_BASE_DENSITY 0.044`, idle `×0.85`, emissive `0.58`, props `z≈4.8–5.2`, albedo `#4a3a2c`). Updated to v2 landed values in the same review.

Spot-check vs code:

| Parameter | AGENTS.md (v2) | Code |
|-----------|----------------|------|
| `FOG_BASE_DENSITY` / lite | `0.046` / `0.038` | `stageConstants.ts` ✓ |
| Idle density multiplier | `×0.92` → `0.042` | `Stage.ts` ✓ |
| Idle fog / background lerp | `0.34` / `0.14` | `Stage.ts` ✓ |
| Window emissive base | `0.66` | `workshopMaterials.ts`, `WorkshopShell.ts` ✓ |
| Shaft opacity / height / Z | `0.17` / `×0.68` / `+1.8` | `WorkshopShell.ts` ✓ |
| Window directionals / points | `0.88` / `0.52` range `16` | `WorkshopLighting.ts` ✓ |
| Fill / rim / env intensity | `0.48` / `0.58` / `0.65` | `Stage.ts` ✓ |
| Hero crate band / albedo | `z 4.5–4.8`, `#5a4838` | `WorkshopProps.ts` ✓ |
| Lit walls / beams | `#3a3028` / `#44382e` | `workshopMaterials.ts` ✓ |

---

## Scope discipline

**PASS** — Matches PLAN file list; out-of-scope modules untouched.

| File | In PLAN? |
|------|----------|
| `workshopMaterials.ts` | ✓ |
| `WorkshopProps.ts` | ✓ |
| `WorkshopShell.ts` | ✓ |
| `WorkshopLighting.ts` | ✓ |
| `Stage.ts` | ✓ |
| `stageConstants.ts` | ✓ |

**Unchanged:** `Camera.ts`, `WorkshopFloor.ts`, `createWorkshopEnvironment.ts`, coil/grid/VFX. `palette.ts` `WORKSHOP_WOOD` held at `#2c241c` (wall color inline per PLAN).

---

## Root `AGENTS.md` screenshot gate compliance

Per root visual PR merge gates:

1. **`REPORT.md` + PNG artifacts** — **FAIL** (`REPORT.md` absent).
2. **Dual fidelity cites filenames + MANIFEST step** — **FAIL** (no report).
3. **Owner UI check** — **FAIL** (not recorded).
4. **`step-03` / `step-05` smoke** — **FAIL** (PLAN ship checklist unchecked).
5. **Stop rule vs `main-audit-v1`** — **NOT VERIFIED** (needs REPORT smoke section).

Code-only gates (typecheck, scope, living doc) pass; visual ship gate does not.

---

## Unblock path

1. Run Fidelity A/B against captures; write `FIDELITY-A.md` / `FIDELITY-B.md` (or fold into `REPORT.md`).
2. Write `docs/moodboard/baselines/workshop-env-v2/REPORT.md` citing all four PNGs, MANIFEST `step-01` rows, workshop-env gates, and any plan deltas.
3. Smoke `step-03` / `step-05` webgl — document no regression vs `main-audit-v1`.
4. Owner desktop + mobile/lite UI check — record in `REPORT.md`.
5. Re-run QUALITY → expect **SHIP** when 1–4 complete and composite ≥ **3.5/5** per PLAN.
