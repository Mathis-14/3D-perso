# S4 — Explosion timeline (desktop 1440×900)

**Date:** 2026-06-23  
**URL:** `http://localhost:3025`  
**Viewport:** 1440×900 desktop  
**Trigger:** `window.__arcQA.charge(12)` + `window.__arcQA.detonate()`  
**Script:** `capture-timeline.mjs`  
**Output:** `screenshots/desktop/`  
**Meta:** `timeline-meta.json`

---

## Frame map

| File | sinceDet | Phase | Rectangles / paper-like elements |
|------|----------|-------|----------------------------------|
| `screenshots/desktop/timeline-01-early-arcs.png` | 0.45 s | Early arcs / overload spike | **No floating sheets yet.** Blue-white arc tendrils only. Crate silhouettes (R4) on L/R. Platform disc visible. |
| `screenshots/desktop/timeline-02-mid-overload.png` | 1.75 s | Mid overload / smoke ramp | **Electrostatic papers appear (R2):** cream off-white tilted plane rects clustered around coil mid-band. Densest paper moment. Smoke billboards (soft, not parchment). |
| `screenshots/desktop/timeline-03-peak-overload.png` | 3.0 s | Peak overload / smoke hold end | **R2 still visible** — fan of white rectangles radiating from coil core (primary bug). Arcs + smoke column. Static clutter (R1/R6) should be hidden by this point. |
| `screenshots/desktop/timeline-04-late-pre-flash.png` | 4.2 s | Late pre-white-flash | **Scene handoff** — portfolio card fan (DOM), not workshop WebGL. Capture documents transition timing; not useful for paper-rect audit. |
| `screenshots/desktop/timeline-05-flash-onset.png` | 4.38 s | White flash onset | Full-screen white wash — `ScreenFlash` / DOM handoff. No discrete paper rects. |

---

## Rectangle lifecycle (sinceDet)

```
0.0s  detonation
0.1s  WorkshopProps clutter papers hide (overload > 0.12)
0.4s  arcs readable; no orbit papers yet
1.2–2.5s  ElectrostaticPapers peak (R2) — cream tilted rects
2.8s  PAPERS_FADE_START
3.0–3.5s  R2 thinning but still readable at peak capture (see timeline-03, desktop-papers-sheets)
3.6s  PAPERS_FADE_END — R2 should be gone
4.2s+ portfolio handoff (not workshop)
```

---

## Key screenshots for owner confirm

| Compare | Purpose |
|---------|---------|
| `screenshots/desktop/timeline-02-mid-overload.png` | Peak paper density — are these the rects to remove? |
| `screenshots/desktop/timeline-03-peak-overload.png` | Same at 3.0s — clearest fan-of-white-rects around coil |
| `screenshots/desktop/desktop-papers-sheets.png` | S1 end-of-papers frame @ ~3.35s |
| `screenshots/desktop/capture-explosion-end-sinceDet-3p50-webgl.png` | Pre-flash workshop state vs refs |

---

## Verdict (pending owner)

- **Primary bug:** `ElectrostaticPapers` (R2) — hard-edged white plane fan around coil from ~1.2s through ~3.5s.
- **Secondary:** Static clutter (R1/R6) if visible pre-detonation or if hide gate fails — check `timeline-01` crate tops.
- **Not in scope:** timeline-04/05 — post-workshop handoff, not paper geometry.

**No code changes until owner confirms which rects to remove.**
