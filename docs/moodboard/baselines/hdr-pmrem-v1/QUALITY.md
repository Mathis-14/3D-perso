# hdr-pmrem-v1 — Quality review

**Reviewer:** QUALITY subagent  
**Date:** 2026-06-18  
**Plan:** `docs/moodboard/baselines/hdr-pmrem-v1/PLAN.md`  
**MANIFEST frames:** `step-01` (primary), `step-03` (arc regression)

---

## Verdict: **BLOCK**

Implementation matches PLAN scope and landed IBL constants (**HDR full 0.52**, **RoomEnv lite 0.60**); `npm run typecheck` passes. Merge is **blocked** until mandatory ship-gate artifacts land — **`probe-metal.json`**, dual fidelity PNGs cited in `REPORT.md`, metal/props probe bars, and owner sign-off per root `AGENTS.md`.

| Gate | Status |
|------|--------|
| Baseline folder (PLAN + designers + capture harness) | **PASS** |
| CC0 HDR asset + `public/env/README.md` | **PASS** |
| `createStageEnvironment.ts` factory + tier intensities | **PASS** |
| `Stage.ts` IBL wiring + dispose on swap | **PASS** |
| `createHeroExperience.ts` async HDR upgrade (full tier) | **PASS** |
| Per-material `envMapIntensity` (walls **0.36**, props **0.42/0.34/0.46**) | **PASS** |
| Scope discipline (no Camera / bloom / shell / fog retune) | **PASS** |
| Living doc (`src/three/AGENTS.md` IBL tier table) | **PASS** — synced this review |
| Typecheck | **PASS** (`npm run typecheck`) |
| `probe-metal.json` + torus lum **80–92** | **FAIL** — harness present; output not verified |
| PNG capture artifacts (step-01 + step-03) | **FAIL** — not on disk / not cited |
| `REPORT.md` + MANIFEST row verdict | **FAIL** — missing |
| Fidelity A/B sign-off (`FIDELITY-*.md`) | **FAIL** — not present |
| Props gate (`propPeaks.total ≥ 2`) | **FAIL** — no probe output |
| step-03 arc legibility (`__arcQA.charge(6)`) | **FAIL** — not recorded |
| Owner UI check (desktop full + lite) | **FAIL** — not recorded |
| step-05 column-white-ratio smoke | **FAIL** — not recorded |

---

## Baseline artifacts

| Artifact | Present |
|----------|---------|
| `PLAN.md` | ✓ |
| `DESIGNER-A.md` / `DESIGNER-B.md` | ✓ |
| `capture.mjs` | ✓ |
| `probe-metal.mjs` | ✓ |
| `ref-step-01-intro-idle.jpg` / `ref-step-03-reveal-railing.jpg` | ✓ |
| `public/env/workshop-studio-1k.hdr` | ✓ (~1.6 MB) |
| `public/env/README.md` | ✓ |
| `IMPLEMENTER.md` | ✗ |
| `REPORT.md` | ✗ |
| `FIDELITY-A.md` / `FIDELITY-B.md` | ✗ |
| `probe-metal.json` | ✗ |
| `QUALITY.md` | ✓ (this file) |

### PNG captures (gitignored — not verified)

Expected after harness run on port **3025**:

| File | Harness |
|------|---------|
| `click00-step-01-full.png` | `capture.mjs` |
| `click00-step-01-webgl.png` | `capture.mjs` |
| `click06-step-03-webgl.png` | `capture.mjs` |

---

## `src/three/AGENTS.md` IBL tier sync

**Was FAIL — now PASS.** Workshop-env section still cited single `environmentIntensity` **0.65** (pre-HDR). Updated with hdr-pmrem-v1 tier table and per-material env targets.

Spot-check vs code:

| Parameter | AGENTS.md (hdr-pmrem-v1) | Code |
|-----------|--------------------------|------|
| Full `environmentIntensity` | **0.52** | `STAGE_ENV_INTENSITY_HDR` ✓ |
| Lite `environmentIntensity` | **0.60** | `STAGE_ENV_INTENSITY_ROOM_LITE` ✓ |
| Full boot placeholder | **0.65** | `STAGE_ENV_INTENSITY_ROOM_PLACEHOLDER` ✓ |
| HDR path | `public/env/workshop-studio-1k.hdr` | `HDR_PATH` ✓ |
| Lite source | `RoomEnvironment` σ **0.04** | `buildRoomEnvironmentMap` ✓ |
| Wall / beam `envMapIntensity` | **0.36** | `workshopMaterials.ts` ✓ |
| Crate / paper / proxy env | **0.42 / 0.34 / 0.46** | `WorkshopProps.ts` ✓ |
| Stage lights (hold) | ambient **0.088**, fill **0.48**, rim **0.58** | `Stage.ts` ✓ |

**PLAN alignment note:** Landed constants follow PLAN §Numeric tuning (0.52 / 0.60), not Designer A (0.44) or Designer B (0.50) tuning cards — expected; designers bracket the implementer target.

---

## Scope discipline

**PASS** — Matches PLAN file list; out-of-scope modules untouched.

| File | In PLAN? | Touched? |
|------|----------|----------|
| `public/env/workshop-studio-1k.hdr` | ✓ | ✓ |
| `public/env/README.md` | ✓ | ✓ |
| `createStageEnvironment.ts` | ✓ | ✓ |
| `Stage.ts` | ✓ | ✓ |
| `createHeroExperience.ts` | ✓ | ✓ |
| `workshopMaterials.ts` | ✓ | ✓ |
| `WorkshopProps.ts` | ✓ | ✓ |
| `teslaCoilMaterials.ts` | optional | ✗ (hold implicit 1.0 — OK for v1) |
| `Camera.ts` | hold | ✗ |
| `bloomConstants.ts` | hold | ✗ |
| `WorkshopShell.ts` / `WorkshopLighting.ts` | hold | ✗ |

---

## Root `AGENTS.md` screenshot gate compliance

Per root visual PR merge gates:

1. **`REPORT.md` + PNG artifacts** — **FAIL** (`REPORT.md` absent).
2. **Dual fidelity cites filenames + MANIFEST step** — **FAIL** (no report).
3. **Metal probe automated** — **FAIL** (`probe-metal.json` missing).
4. **Owner UI check** — **FAIL** (not recorded).
5. **step-03 / step-05 smoke** — **FAIL** (PLAN ship checklist unchecked).
6. **Stop rule vs `main-audit-v1`** — **NOT VERIFIED** (needs REPORT smoke section).

Code-only gates (typecheck, scope, living doc, PLAN alignment, asset README) pass; visual ship gate does not.

---

## Unblock path

1. Run capture harness on port **3025** (VOID camera, `click00` idle + `charge(6)` step-03).
2. Run `probe-metal.mjs`; confirm `coilTorus` lum **80–92**, `propPeaks.total ≥ 2`, `upperThird` darkRatio guard.
3. Write `FIDELITY-A.md` / `FIDELITY-B.md` (or fold into `REPORT.md`) — metal read vs v3 baseline.
4. Write `docs/moodboard/baselines/hdr-pmrem-v1/REPORT.md` citing all PNGs, MANIFEST `step-01` / `step-03` rows, probe JSON.
5. Smoke `step-05` column-white-ratio **≤ 0.40** — document no bloom regression.
6. Owner desktop + mobile/lite UI check — lite must boot RoomEnv only (no HDR fetch).
7. Re-run QUALITY → expect **SHIP** when 1–6 complete and metal + props gates clear.
