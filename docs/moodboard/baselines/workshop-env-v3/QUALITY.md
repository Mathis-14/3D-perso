# workshop-env-v3 — Quality review

**Reviewer:** QUALITY subagent  
**Date:** 2026-06-18  
**Plan:** `docs/moodboard/baselines/workshop-env-v3/PLAN.md`  
**Implementer:** `docs/moodboard/baselines/workshop-env-v3/IMPLEMENTER.md`  
**MANIFEST frame:** `step-01`

---

## Verdict: **BLOCK**

Implementation matches PLAN and `IMPLEMENTER.md` checklist; `npm run typecheck` passes. Merge is **blocked** until mandatory ship-gate artifacts land — especially **`probe-bands.mjs` props gate** (`propPeaks.total ≥ 2`), dual fidelity PNGs cited in `REPORT.md`, and owner sign-off per root `AGENTS.md`.

| Gate | Status |
|------|--------|
| Baseline folder (PLAN + IMPLEMENTER + capture harness) | **PASS** |
| Scope discipline (no `Camera.ts` / shell / floor / coil) | **PASS** |
| PLAN numeric alignment (code vs spec) | **PASS** |
| Monolith tripwires | **PASS** |
| Living doc (`src/three/AGENTS.md` workshop-env) | **PASS** — synced to v3 constants this review |
| Typecheck | **PASS** (`npm run typecheck`) |
| `probe-bands.mjs` + `probe-bands.json` | **FAIL** — harness not present; props gate unverified |
| PNG capture artifacts (dual fidelity) | **FAIL** — not on disk / not cited |
| `REPORT.md` + MANIFEST row verdict | **FAIL** — missing |
| Fidelity A/B sign-off (`FIDELITY-*.md`) | **FAIL** — not present |
| Props gate (`propPeaks.total ≥ 2`) | **FAIL** — no probe output |
| Owner UI check (desktop + lite) | **FAIL** — not recorded |
| `step-03` / `step-05` smoke regression | **FAIL** — not recorded |

---

## Baseline artifacts

| Artifact | Present |
|----------|---------|
| `PLAN.md` | ✓ |
| `IMPLEMENTER.md` | ✓ |
| `DESIGNER-A.md` / `DESIGNER-B.md` | ✓ |
| `capture-step01.mjs` | ✓ |
| `capture-step01-b.mjs` | ✗ (referenced in PLAN; copy from v2 pattern) |
| `probe-bands.mjs` | ✗ |
| `probe-bands.json` | ✗ |
| `REPORT.md` | ✗ |
| `FIDELITY-A.md` / `FIDELITY-B.md` | ✗ |
| `QUALITY.md` | ✓ (this file) |

### PNG captures (gitignored — not verified)

Expected after harness run:

| File | Harness |
|------|---------|
| `click00-step-01-full.png` | `capture-step01.mjs` |
| `click00-step-01-webgl.png` | `capture-step01.mjs` |
| `capture-step01-b-full.png` | `capture-step01-b.mjs` |
| `capture-step01-b-webgl.png` | `capture-step01-b.mjs` |

---

## `src/three/AGENTS.md` workshop-env sync

**Was FAIL — now PASS.** Section still referenced workshop-env-v2 constants (idle fog **×0.92**, color lerp **0.34**, prop rim **0.22**, hero z **4.5–4.8**, no proxy spec). Updated to v3 landed values in this review.

Spot-check vs code:

| Parameter | AGENTS.md (v3) | Code |
|-----------|----------------|------|
| `FOG_BASE_DENSITY` / lite | `0.046` / `0.038` | `stageConstants.ts` ✓ |
| Idle density multiplier | `×0.85` → `0.039` | `Stage.ts` ✓ |
| Idle fog / background lerp | `0.30` / `0.12` | `Stage.ts` ✓ |
| Prop rim intensity / range / pos | `0.28` / `6.0` / `(±3.4, 1.8, 4.0)` | `WorkshopLighting.ts` ✓ |
| Prop rim signal fade | `0.28 → 0` @ `signal 0.15` | `WorkshopLighting.ts` ✓ |
| Hero crate band / scale | z `4.3–4.5`, `1.32–1.36` | `WorkshopProps.ts` ✓ |
| Proxy material | `#6a5440`, emissive `0.12`, `flatShading` | `WorkshopProps.ts` ✓ |
| Full / lite proxy count | 4× / 2× | `WorkshopProps.ts` ✓ |
| Papers | indices `0, 8, 10` | `WorkshopProps.ts` ✓ |
| Rope anchor | `(-5.8, 6.4)` layout index 6 | `WorkshopProps.ts` ✓ |
| Fill / rim / env intensity | `0.48` / `0.58` / `0.65` | `Stage.ts` ✓ |
| Window / wall / floor (v2 hold) | unchanged | `WorkshopShell.ts`, `workshopMaterials.ts` ✓ |

**Minor drift (out of PLAN scope):** `WorkshopShell.ts` shaft fog-coupling still uses idle **`0.046 × 0.92`** for opacity drive; scene fog in `Stage.ts` is **`×0.85`**. Acceptable for v3 scope; reconcile in a follow-up if shaft read diverges from capture.

---

## Scope discipline

**PASS** — Matches PLAN file list; out-of-scope modules untouched.

| File | In PLAN? | Touched? |
|------|----------|----------|
| `WorkshopProps.ts` | ✓ | ✓ |
| `WorkshopLighting.ts` | ✓ | ✓ |
| `Stage.ts` | ✓ | ✓ |
| `WorkshopShell.ts` | hold | ✗ |
| `workshopMaterials.ts` | hold | ✗ |
| `WorkshopFloor.ts` | hold | ✗ |
| `stageConstants.ts` | hold | ✗ |
| `Camera.ts` | hold | ✗ |
| `createWorkshopEnvironment.ts` | hold | ✗ |

---

## Root `AGENTS.md` screenshot gate compliance

Per root visual PR merge gates:

1. **`REPORT.md` + PNG artifacts** — **FAIL** (`REPORT.md` absent).
2. **Dual fidelity cites filenames + MANIFEST step** — **FAIL** (no report).
3. **Props gate automated** — **FAIL** (`probe-bands.mjs` missing).
4. **Owner UI check** — **FAIL** (not recorded).
5. **`step-03` / `step-05` smoke** — **FAIL** (PLAN ship checklist unchecked).
6. **Stop rule vs `main-audit-v1`** — **NOT VERIFIED** (needs REPORT smoke section).

Code-only gates (typecheck, scope, living doc, PLAN alignment) pass; visual ship gate does not.

---

## Unblock path

1. Add `probe-bands.mjs` (adapt from `workshop-env-v2/probe-bands.mjs`); add `capture-step01-b.mjs` if dual fidelity B path required.
2. Run capture harness on port **3025** (VOID camera, `click00`); confirm **`propPeaks.total ≥ 2`** in `probe-bands.json`.
3. Write `FIDELITY-A.md` / `FIDELITY-B.md` (or fold into `REPORT.md`) — composite target **≥ 3.7** (A) / **≥ 3.5** (B).
4. Write `docs/moodboard/baselines/workshop-env-v3/REPORT.md` citing all PNGs, MANIFEST `step-01` rows, workshop-env gates, depth bar (`topCenter_backwall` vs `floorMid` Δ **≥ 8**).
5. Smoke `step-03` / `step-05` webgl — document no regression vs `main-audit-v1`.
6. Owner desktop + mobile/lite UI check — record in `REPORT.md`.
7. Re-run QUALITY → expect **SHIP** when 1–6 complete and props gate + composite bars clear.
