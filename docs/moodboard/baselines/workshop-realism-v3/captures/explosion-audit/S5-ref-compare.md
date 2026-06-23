# S5 — Ref comparison (explosion end)

**Date:** 2026-06-23  
**Viewport:** 1440×900 desktop  
**Capture:** `screenshots/desktop/capture-explosion-end-sinceDet-3p50-webgl.png` (also `screenshots/desktop/desktop-papers-sheets.png` @ ~3.35s)  
**Composite:** `screenshots/desktop/S5-ref-compare.png` (`capture-ref-compare.mjs`)  
**Refs:** `public/new_gen/generated-image-5.jpg` (step-05), `generated-image-6.jpg` (step-06)

---

## Rectangles NOT in ref → candidate removal

### P0 — remove

| ID | What | Where | Why |
|----|------|-------|-----|
| **R1** | Static crate-top / floor clutter papers | Hero crate tops, floor periphery | Ref overload tail has no bright static stacks on crates |
| **R2** | Electrostatic orbit paper rects after fade | Ring around coil | Hard-edged quads past `PAPERS_FADE_END` (3.6s) not in ref |
| **R3** | White platform / lip blowout quads | Platform dais | Ref shows stone disc + AO, not flat white slabs |

### P1 — remove or retune

| ID | What | Why |
|----|------|-----|
| **R4** | Flat proxy crate silhouettes | Ref = vertical slats + iron bands |
| **R5** | Flat grey window emissive panes | Ref = frosted mullion grids |
| **R6** | Uniform floor paper boxes | Ref-6 = irregular sheet chaos, not instanced boxes |

### Keep (in ref)

Window mullions, hero crate slat faces, coil drum wood panels, platform disc + railing posts, smoke/arcs/strike pools.

---

## vs ref-5 / ref-6

| Compare | Extra in capture | Verdict |
|---------|------------------|---------|
| **vs image-5** (step-05 peak ~2.5s) | R1, R3, R6 at 3.5s timing | Timing mismatch — ref-5 is arc/smoke peak |
| **vs image-6** (step-06 papers) | R1, R2 (post-3.6s), R6 | Static clutter = **FAIL**; orbit sheets need owner confirm |

---

## Code mapping (read-only audit)

| Rectangle | Source file | Fix path (after owner confirm) |
|-----------|-------------|--------------------------------|
| R1, R6 | `WorkshopProps.ts` clutter papers | Already gated locally — verify + ship |
| R2 | `ElectrostaticPapers.ts` | **Done** — disabled spawn in `TeslaCoil.ts` (2026-06-23) |
| R3 | `WorkshopFloor.ts` + lighting | Platform AO / paper darken (partially fixed) |

---

## Owner confirm checklist

**2026-06-23 — Owner scope locked:** explosion bug = **R2 / ElectrostaticPapers only** (cream orbit plane rects around coil). Static clutter papers (R1/R6), platform blowout (R3), crate silhouettes (R4) are **out of scope** for this fix.

**Fix applied:** `ElectrostaticPapers` disabled in `TeslaCoil.ts` — group never spawned; `?novfx=papers` unchanged.

Post-fix captures (1440×900): `screenshots/post-fix-sinceDet-2p00-webgl.png`, `screenshots/post-fix-sinceDet-3p00-webgl.png`.

Open side-by-side:

1. `screenshots/desktop/capture-explosion-end-sinceDet-3p50-webgl.png` vs `generated-image-5.jpg`
2. `screenshots/desktop/desktop-papers-sheets.png` vs `generated-image-6.jpg`
3. `screenshots/desktop/S5-ref-compare.png` — three-panel composite

- [x] Floating cream sheets = **ElectrostaticPapers** — remove entirely
- [ ] Static crate/floor rects = **WorkshopProps** — out of scope (separate pass)
- [ ] Platform white blowout still visible? — out of scope (separate pass)
