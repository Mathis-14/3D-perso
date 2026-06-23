# S2 — Mobile explosion audit (375×812)

**Date:** 2026-06-23  
**URL:** http://localhost:3025  
**Tier:** lite (<800px)  
**DOM:** webgl-only (hero chrome hidden)  
**Ref:** `public/new_gen/generated-image-5.jpg` (explosion)  
**Script:** `capture-mobile-explosion.mjs`  
**Output:** `screenshots/mobile/` (separate from desktop audit set)

## Captures

| File | sinceDet (s) | Notes |
|------|--------------|-------|
| `screenshots/mobile/mobile-pre-detonation-idle.png` | — | Pre-detonation baseline |
| `screenshots/mobile/mobile-sinceDet-1p50-webgl.png` | ~1.5 | Electrostatic burst window |
| `screenshots/mobile/mobile-sinceDet-2p00-webgl.png` | ~2.0 | Peak burst |
| `screenshots/mobile/mobile-sinceDet-2p50-webgl.png` | ~2.5 | step-06 window |
| `screenshots/mobile/mobile-sinceDet-2p80-webgl.png` | ~2.8 | Fade start — static clutter should be hidden |
| `screenshots/mobile/mobile-sinceDet-3p20-webgl.png` | ~3.2 | Late fade — flag platform/crate rects |
| `screenshots/mobile/mobile-sinceDet-3p50-webgl.png` | ~3.5 | Pre-flash — sheets should be clearing |

## Findings (pending owner visual confirm)

1. **Electrostatic papers (intended VFX):** Off-white tilted plane rects expected ~1.2–2.5s — see `ElectrostaticPapers.ts`.
2. **Static clutter papers (regression):** Crate/floor papers should be invisible once detonation starts (`WorkshopProps` hide gates).
3. **Late explosion (2.8–3.6s):** Electrostatic fade should clear sheets before white handoff at 4.35s.
4. **Lite tier:** Bloom/chroma scaled; papers may read dimmer than desktop S1 captures.

## Owner check

Compare **`screenshots/mobile/mobile-sinceDet-2p00-webgl.png`** and **`screenshots/mobile/mobile-sinceDet-3p20-webgl.png`** vs `generated-image-5.jpg`.

- [ ] PASS — floating sheets match ref intent OR confirm they should be removed entirely
- [ ] FAIL — describe artifact + filename

## Gate

Owner side-by-side required; probes alone insufficient. **No code changes until owner confirms.**
