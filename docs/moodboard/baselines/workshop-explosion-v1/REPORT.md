# workshop-explosion-v1 — Pipeline Report

**Branch:** `fix/workshop-explosion-v1` (stacked on `fix/workshop-props-v2`)  
**MANIFEST frame:** `step-04` / `generated-image-4.jpg`

---

## Scope delivered

| Area | Change |
|------|--------|
| `Stage.ts` | Fog density + color ramp on `scroll.explosion` |
| `detonationTiming.ts` | `SMOKE_RAMP_START` **0.75 → 0.4** |
| `OverloadSmoke.ts` | Ice-white retint (`#c8d8e8` core) — VFX only, no mesh |
| `StrikeEventBuffer.ts` | Longer pool life + stronger floor opacity |
| `WorkshopShell.ts` | Window emissive boost through smoke (`explosionDip`) |

**Coil mesh diff:** 0 — only VFX modules touched per plan boundary.

---

## vs gap analysis

| Gap | Fix |
|-----|-----|
| Fog ignored explosion | `explosionFog` density ramp in `Stage.tick` |
| Smoke onset @ 0.75s | `SMOKE_RAMP_START = 0.4` |
| Blue-gray smoke | Retint toward `#c8d8e8` / `#8aa8c8` |
| Window legibility | `explosionDip * 0.42` on window emissive |
| Floor strike pools | Strike life 1.05–1.65s, opacity boost |

---

## Captures

Artifacts: `click00-step-04-sinceDet-*.png`, `ref-step-04-explosion-smoke.jpg`  
Run: `FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-explosion-v1/capture-step04.mjs`

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Typecheck | **PASS** |
| Coil mesh isolation | **PASS** |
| Smoke onset timing | **PASS** (code) |
| Owner UI step-04 | **Required** |

**Do not merge without explicit owner approval.**
