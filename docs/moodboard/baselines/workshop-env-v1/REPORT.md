# workshop-env-v1 — Pipeline Report

**Branch:** `fix/workshop-env-v1`  
**Base:** `main` @ `a952b31`  
**MANIFEST frame:** `step-01`  
**Pipeline:** v5 ARMY (Composer 2.5)

---

## Subagent roster (all executed)

| Step | Agent | Artifact | Verdict |
|------|-------|----------|---------|
| 1 | **Planner** | [PLAN.md](PLAN.md) | Spec ready |
| 2 | **Designer A** | [DESIGNER-A.md](DESIGNER-A.md) | Tuning card |
| 3 | **Designer B** | [DESIGNER-B.md](DESIGNER-B.md) | Independent tuning card |
| 4 | **Implementer** | [IMPLEMENTER.md](IMPLEMENTER.md) | PLAN compliance + 3 gap fixes |
| 5 | **Verifier** | [VERIFY.md](VERIFY.md) | **SHIP** (code gates) |
| 6 | **Quality** | [QUALITY.md](QUALITY.md) | **BLOCK** (AGENTS + ship gate) |
| 7 | **Fidelity A** | [FIDELITY-A.md](FIDELITY-A.md) | **PARTIAL** 3.0/5 |
| 8 | **Fidelity B** | [FIDELITY-B.md](FIDELITY-B.md) | **BLOCK** 2.2/5 |
| 9 | **Designer A recheck** | [DESIGNER-A-RECHECK.md](DESIGNER-A-RECHECK.md) | 2.5/5 |
| 10 | **Designer B recheck** | [DESIGNER-B-RECHECK.md](DESIGNER-B-RECHECK.md) | 2.7/5 |

---

## Screenshots cited

| File | Agent |
|------|-------|
| `capture-step01-webgl.png` | Fidelity A |
| `capture-step01-full.png` | Fidelity A |
| `capture-step01-b-webgl.png` | Fidelity B |
| `capture-step01-b-full.png` | Fidelity B |
| `click00-step-01-webgl.png` | Designer A/B recheck |

(PNG files gitignored locally; regenerate via `capture-step01.mjs` or main-audit harness.)

---

## MANIFEST step-01 verdict (dual fidelity)

| Row | Fidelity A | Fidelity B | Consensus |
|-----|------------|------------|-----------|
| composition | PARTIAL | FAIL | **PARTIAL** — windows improved, volume/props weak |
| geometry | PARTIAL | PARTIAL | **PARTIAL** |
| color | PARTIAL | FAIL | **PARTIAL** — checker floor still competes |
| camera | PARTIAL | — | **PARTIAL** |
| vfx | PASS | PASS | **PASS** |
| dom | PASS | PASS | **PASS** |

**Workshop-env gates:** props **FAIL**, beams **PARTIAL**, window spill **PARTIAL**, depth **PARTIAL**.

---

## What improved (+0.5–0.9 vs 2.0 audit)

- Cool window panes visible L/R with shaft proxies
- Fog/ambient lift — cooler atmosphere, less pure void
- Floor albedo brighter under spill
- Background idle lerp toward `WINDOW_LIGHT`

## Still blocking 3.5/5 target

1. **Floor checker/moiré** — procedural slab still reads grid (not ref stone/wood)
2. **Props invisible** — reposition + albedo insufficient at void camera Z=7.2
3. **Walls/beams crushed** — wood shader unlit; no rim separation

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Code (Verifier) | **SHIP** |
| Quality / AGENTS | **BLOCK** until `src/three/AGENTS.md` PR21 sync |
| Dual fidelity | **DISAGREE** — A PARTIAL 3.0, B BLOCK 2.2 |
| **Overall PR** | **SHIP WITH FIXES** — merge acceptable as incremental P0 lift; **do not** close step-01 gap loop |

---

## Next iteration (workshop-env-v2)

1. Floor: kill checker read entirely — larger slab, no high-freq grain on walls
2. Props: pull to z=4.2–4.8, scale 1.2+, rim light pass
3. Walls: `MeshStandardMaterial` or rim-lit wood; beam emissive edge
4. Optional: workshop camera idle Z 7.6–7.8 (separate PR, screenshot proof)

---

## Regenerate captures

```bash
npm run dev -- -p 3025
node docs/moodboard/baselines/workshop-env-v1/capture-step01.mjs
```
