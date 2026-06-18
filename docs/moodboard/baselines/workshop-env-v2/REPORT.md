# workshop-env-v2 — Pipeline Report

**Branch:** `fix/workshop-env-v2`  
**Base:** `main` post PR #38  
**MANIFEST frame:** `step-01`  
**Pipeline:** v5 ARMY (Composer 2.5) — all 10 agents executed

---

## Subagent roster

| Step | Agent | Artifact | Verdict |
|------|-------|----------|---------|
| 1 | **Planner** | [PLAN.md](PLAN.md) | Spec ready |
| 2 | **Designer A** | [DESIGNER-A.md](DESIGNER-A.md) | Tuning card |
| 3 | **Designer B** | [DESIGNER-B.md](DESIGNER-B.md) | Independent tuning |
| 4 | **Implementer** | [IMPLEMENTER.md](IMPLEMENTER.md) | PLAN complete, typecheck PASS |
| 5 | **Verifier** | [VERIFY.md](VERIFY.md) | **SHIP** (code) |
| 6 | **Quality** | [QUALITY.md](QUALITY.md) | **SHIP** (AGENTS synced) |
| 7 | **Fidelity A** | [FIDELITY-A.md](FIDELITY-A.md) | **PARTIAL 3.5/5** |
| 8 | **Fidelity B** | [FIDELITY-B.md](FIDELITY-B.md) | **BLOCK 3.2/5** |
| 9 | **Designer A recheck** | [DESIGNER-A-RECHECK.md](DESIGNER-A-RECHECK.md) | **3.5/5** |
| 10 | **Designer B recheck** | [DESIGNER-B-RECHECK.md](DESIGNER-B-RECHECK.md) | **3.1/5 — do not merge** |

---

## Screenshots cited

| File | Agent |
|------|-------|
| `click00-step-01-webgl.png` | Fidelity A |
| `click00-step-01-full.png` | Fidelity A |
| `capture-step01-b-webgl.png` | Fidelity B |
| `capture-step01-b-full.png` | Fidelity B |

---

## vs v1 delta

| Region | v1 | v2 (consensus) | Δ |
|--------|-----|----------------|---|
| Windows / spill | 3 | **4** | +1 |
| Walls / beams | 2 | **3.5–4** | +1.5 |
| Floor de-grid | 3 | **3.5–4** | +0.5–1 |
| Props FG | 2 | **2.5** | +0.5 |
| Fog / depth | 3 | **3–3.5** | +0–0.5 |
| **Composite** | **2.5–3.0** | **3.2–3.5** | **+0.5–1.0** |

---

## Workshop-env gates

| Gate | v1 | v2 consensus |
|------|-----|--------------|
| ≥2 peripheral crate/paper silhouettes | FAIL | **FAIL / PARTIAL** — lum up (32–33) but no separable peaks (B: 0) |
| ≥1 ceiling beam silhouette | PARTIAL | **PASS** — lum 75 vs 37 |
| Window cool spill | PARTIAL | **PASS** — lum 65–81 vs bar 52 |
| Depth falloff | PARTIAL | **PASS** (A) / **FAIL** (B) — split on homogenization |

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (Verifier) | **SHIP** |
| Quality / AGENTS | **SHIP** |
| Fidelity A | **PARTIAL 3.5** — composite target met, props row FAIL |
| Fidelity B | **BLOCK 3.2** — props + depth strict bars |
| Designer A recheck | **3.5** — merge as lift if owner accepts props deferral |
| Designer B recheck | **3.1 — do not merge** |
| **Overall PR** | **CONDITIONAL** — major env lift landed; **props gate still open** for v3 |

---

## What landed (P0 closed)

- Lit `MeshStandardMaterial` walls + emissive beams
- 3×2 window mullions, emissive 0.66, shafts 0.17
- Floor de-grid (grainFine removed, slabSize 8.0)
- Hero props forward + rim lights + 2 hero meshes
- Fog/fill conservative bump per PLAN

## Still blocking strict ship

1. **Props** — no countable silhouettes at VOID Z=7.2 despite contrast lift
2. **Depth** (B bar) — upper third homogenized at fog ×0.92
3. **Floor** (B bar) — moiré reduced not eliminated

---

## v3 backlog (if props gate required before merge)

1. Prop rim **0.28+**, hero scale **≥1.35**, hard-edged proxy boxes
2. Fog idle trial **×0.85** (B path)
3. Camera workshop framing smoke (#6) — last resort

---

## Regenerate captures

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01.mjs
```
