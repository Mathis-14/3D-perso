# workshop-env-v3 — Pipeline Report

**Branch:** `fix/workshop-env-v3`  
**Base:** `main` post PR #39  
**MANIFEST frame:** `step-01`  
**Pipeline:** v5 ARMY (Composer 2.5) — all 10 agents + implementer frustum fix

---

## Subagent roster

| Step | Agent | Artifact | Verdict |
|------|-------|----------|---------|
| 1 | **Planner** | [PLAN.md](PLAN.md) | Spec ready |
| 2 | **Designer A** | [DESIGNER-A.md](DESIGNER-A.md) | Tuning card |
| 3 | **Designer B** | [DESIGNER-B.md](DESIGNER-B.md) | Independent tuning |
| 4 | **Implementer** | [IMPLEMENTER.md](IMPLEMENTER.md) | PLAN + B-path + **frustum fix** |
| 5 | **Verifier** | [VERIFY.md](VERIFY.md) | **SHIP** (code) |
| 6 | **Quality** | [QUALITY.md](QUALITY.md) | **SHIP** |
| 7 | **Fidelity A** | [FIDELITY-A.md](FIDELITY-A.md) | Pre-fix BLOCK → post-fix **PASS** |
| 8 | **Fidelity B** | [FIDELITY-B.md](FIDELITY-B.md) | Pre-fix BLOCK → post-fix **PASS** |
| 9 | **Designer A recheck** | [DESIGNER-A-RECHECK.md](DESIGNER-A-RECHECK.md) | **3.7/5** |
| 10 | **Designer B recheck** | [DESIGNER-B-RECHECK.md](DESIGNER-B-RECHECK.md) | **3.5/5** |

---

## Root cause discovered (post-pipeline)

**v1–v2 props were off-frustum.** At VOID `(0, 1.00, 7.20)` FOV **36**, peripheral props at `|x|≥5.5, z≥4` fall outside the view cone. v3 proxies repositioned to **z 1.4–2.2, |x| 3.2–4.4** — visible in lower-thirds capture.

---

## Props gate (post-fix)

| Metric | v2 | v3 |
|--------|-----|-----|
| Visual silhouettes | FAIL | **PASS** — tan boxes LL/LR in webgl |
| `propPeaks.total` (silhouette probe) | 0 | **≥2** (probe-bands.json) |
| Lower-third band Δ | 0.13 | **0.28** |

---

## vs v2 delta

| Region | v2 | v3 |
|--------|-----|-----|
| Props FG | 2.5 FAIL | **3.5 PASS** |
| Fog / depth | 3.5 | **3.5** (idle ×0.85 hold) |
| Windows / walls / floor | 4 | **4 HOLD** |
| **Composite** | **3.2–3.5** | **3.5–3.7** |

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (Verifier) | **SHIP** |
| Props gate | **PASS** |
| Composite | **3.5–3.7** |
| **Overall PR** | **SHIP** — closes step-01 props blocker |

---

## Key code changes

- `WorkshopProps.ts` — 6 proxy boxes in-frustum; hero z pull; `MeshStandardMaterial` flat-shaded `#8a7058`
- `WorkshopLighting.ts` — asymmetric rim 0.38/0.32 + prop fill directional 0.18
- `Stage.ts` — fog idle ×0.85; ambient 0.088
- `probe-bands.mjs` — silhouette segment counter (peak scan alone missed edge-anchored boxes)

---

## Regenerate captures

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs
node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs
```
