# S1 — Desktop explosion audit (1440×900)

**URL:** `http://localhost:3025`  
**Viewport:** 1440×900 desktop  
**Trigger:** `window.__arcQA.charge(12)` + `window.__arcQA.detonate()`  
**Script:** `capture-desktop-explosion.mjs`  
**Captures:** `screenshots/desktop/desktop-overload-peak.png`, `screenshots/desktop/desktop-papers-sheets.png`

## Capture timing

| File | Target sinceDet | Actual sinceDet | MANIFEST frame |
|------|-----------------|-----------------|----------------|
| `screenshots/desktop/desktop-overload-peak.png` | 3.00 s | ~3.00 s | step-05 overload peak (0.32–3.05 s) |
| `screenshots/desktop/desktop-papers-sheets.png` | 3.35 s | ~3.35 s | step-06 electrostatic papers (fade 2.8–3.6 s) |

## White rectangles / electrostatic sheets

Source: `ElectrostaticPapers` — 64 instanced planes (0.52×0.68), color `#f0ece4`.

**When they appear**

- Fired at detonation (t=0); visible when overload > 0.42.
- Burst peak ~0.8–2.5 s; readable cluster ~2.0–3.2 s.
- Fade begins 2.8 s; mostly gone by 3.6 s.

**Overload peak (t ≈ 3.0 s)** — see `screenshots/desktop/desktop-overload-peak.png`

- Papers late-peak / early-fade — still visible but thinning.
- Orbit around coil core (~horizontal mid-band, center/lower-center of canvas).
- Small tilted off-white rectangles (~2–6% viewport width each), not flat UI blocks.

**Papers / explosion-end (t ≈ 3.35 s)** — see `screenshots/desktop/desktop-papers-sheets.png`

- Last readable sheet moment before white flash (4.35 s).
- Fewer, dimmer, more dispersed sheets (left/right of coil, lower third).
- Coexists with overload arcs, smoke column, floor strike pools.

## Control note

Large axis-aligned white bands = not electrostatic papers (flag as DOM/shader artifact).

## Owner check

Side-by-side vs `step-05-overload-peak.jpg` and `step-06-overload-papers.jpg` required for ship gate.
