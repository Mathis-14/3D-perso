# S3 — Explosion rectangle / paper geometry code audit

**Repo:** `/Users/mathis/Documents/dev/3D-perso`  
**Scope:** All paper-like or `PlaneGeometry` / flat-rectangle meshes visible during detonation → overload → bright handoff  
**Capture timeline reference:** `capture-timeline.mjs` (frames at sinceDet 0.45–4.38s)

---

## Culprit ranking (explosion rectangles)

| Rank | Source | Rationale |
|------|--------|-----------|
| **1** | `ElectrostaticPapers.ts` | Purpose-built floating parchment `PlaneGeometry(0.52, 0.68)` sheets; 64 instances; cream `#f0ece4`; active overload peak ~0.1–3.6s |
| **2** | `OverloadSmoke.ts` plane layers | Large billboards 0.75–4s; soft blue rectangles, not parchment |
| **3** | `WorkshopProps.ts` clutter papers | Static crate/floor papers; hidden once `overload > 0.12` (~0.1s post-detonation) |
| **4** | `ExplosionVfx` overlay / `ScreenFlash` | Fullscreen white/plasma — not peripheral paper |
| **5** | `WorkshopShell` panes/shafts | Always-on environment |

**Primary culprit for floating white sheets during explosion: `ElectrostaticPapers`.**

---

## Scroll gates (`Loop.ts` → `ScrollState`)

| Gate | Active when |
|------|-------------|
| `signal` | Pre-breach charge ramp |
| `explosion` | Late charge band |
| `sinceDetonation` | Post-`hero:detonated` (age for VFX) |
| `overload` | Rise 0.1s; hold to ~4.35s |
| `bright` | 4.1–5.05s white handoff |

---

## Primary audit table

| # | Source | File | Geometry | Count | Active (sinceDet) | Culprit? |
|---|--------|------|----------|-------|-------------------|----------|
| 1 | Electrostatic papers | `ElectrostaticPapers.ts` | `PlaneGeometry(0.52, 0.68)` | 64 | ~0.1s → fade 2.8–3.6s | **PRIMARY** |
| 2 | Workshop clutter papers | `WorkshopProps.ts` | `BoxGeometry(0.35, 0.02, 0.45)` | 9 | Hidden after overload > 0.12 | Low post-detonation |
| 3 | Overload smoke | `OverloadSmoke.ts` | `PlaneGeometry` layers | 8 | 0.75–4.05s | Secondary |
| 4–7 | Debris, shards, sphere, flash | `ExplosionVfx.ts`, `ScreenFlash.ts` | Various | — | Late phases | Not paper |
| 8–11 | Grid, floor, shell | `Stage.ts`, `WorkshopFloor.ts`, `WorkshopShell.ts` | Planes | — | Always / indirect | Background |

---

## ElectrostaticPapers visibility

- Spawn: `overload > 0.42` (~0.042s after detonation)
- Fade: `PAPERS_FADE_START/END` = 2.8 / 3.6s
- Burst push: 0.8–2.5s
- `?novfx=papers` disables entirely

## WorkshopProps hide gate

```ts
hideClutter =
  scroll.explosion > 0.08 ||
  scroll.overload > 0.12 ||
  scroll.bright > 0.04 ||
  scroll.signal > 0.35
```

Post-detonation overload hits 1.0 by ~0.1s → clutter papers hidden quickly.

---

## Isolation QA

**A/B test:** `http://localhost:3025/?novfx=papers` vs baseline at sinceDet ~1.75s — if rectangles disappear, confirms ElectrostaticPapers as source.

---

## Timeline crosswalk

| Frame | sinceDet | Dominant rectangles |
|-------|----------|---------------------|
| early-arcs | 0.45s | Electrostatic spawning; clutter hidden |
| mid-overload | 1.75s | **Electrostatic at burst peak** |
| peak-overload | 3.0s | Papers fading; smoke peak |
| late-pre-flash | 4.2s | Papers off; bright ramp |
| flash-onset | 4.38s | Screen flash + sphere |
