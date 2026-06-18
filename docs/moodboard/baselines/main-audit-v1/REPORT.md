# Main Audit v1 — Quality Report

**Date:** 2026-06-17  
**Checkpoint:** `head-post-hotfix` (PR15 camera reverted, signal-based Z lerp restored)  
**Capture harness:** `docs/moodboard/baselines/main-audit-v1/capture.mjs`  
**Reference:** `docs/moodboard/v1/` (tracked proxies for `public/new_gen/`)

## Executive summary

Post hotfix, the **aggressive zoom regression from PR15 is fixed** — click-11 framing now shows more floor/environment vs pre-revert captures. However, the hero remains **far from the new_gen 4K cinematic target** (batch mean **2.6/5** across 30 feature audits). The gap is structural: flat procedural materials, weak workshop volume, PR22 floor tile moiré at idle, and overload bloom whiteout that submerges smoke/papers/strikes.

**Process failure confirmed:** PR15 shipped with code-only gap PASS and no Playwright artifacts. This audit establishes screenshot-first gates going forward.

---

## Checkpoint comparison (camera revert proof)

| Checkpoint | Commit | click-11 coil framing | Notes |
|------------|--------|----------------------|-------|
| `post-b3-golden` | `4f7df85` | Good breathing room | Pre-Phase-D baseline user liked (PR8/10/12 era) |
| `pre-pr15-batch` | `852715d` | PR15 zoom — coil ~65% frame | Aggressive manualCharge anchors |
| `head-post-hotfix` | HEAD + revert | Coil ~50% frame, floor visible | Signal Z lerp 7.20→6.40 restored |

**Screenshots:**
- Pre-PR15 zoom: `captures/pre-pr15-batch/capture-pre-pr15-batch-desktop-click11-step-04-webgl.png`
- Post hotfix: `captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`

---

## MANIFEST step verdicts (head-post-hotfix)

### step-01 — Intro idle (click 0)

**Verdict: PARTIAL / REGRESSION on environment**

| Region | vs ref `step-01-intro-idle.jpg` | Capture |
|--------|----------------------------------|---------|
| Composition | Coil ~42% frame height — acceptable band | `...click00-step-01-webgl.png` |
| Environment | Ref: Victorian lab, windows, props, stone dais. Capture: dark void + **checkered floor moiré** | same |
| Materials | Brass torus reads; column solid black; no wood/stone warmth | same |
| Grid policy | Void grid correctly hidden at idle (`groundVisualPolicy`) — **checker is PR22 floor tile joints** | same |
| Workshop | Shell/fog/props wired but not readable in frame | same |

### step-02 — Signal arcs (clicks 1–3)

**Verdict: PARTIAL**

| Region | vs ref | Capture |
|--------|--------|---------|
| Arcs | Downward trunks present; color ice-blue OK | `...click03-step-02-webgl.png` |
| Geometry | Copper bands low contrast vs ref helix/stack | same |
| Camera | Z lerp smooth — no PR15 snap | same |
| Environment | Still void-like; no workshop depth | same |

### step-03 — Reveal railing (clicks 6–9)

**Verdict: PARTIAL**

| Region | vs ref | Capture |
|--------|--------|---------|
| Railing | Orange ring visible at R=1.0 | `...click09-step-03-webgl.png` |
| Arc targeting | Perimeter snap directionally correct | same |
| Composition | Coil + arcs fill frame; railing subtle | same |

### step-04 — Explosion onset (click 11, sinceDet 0.5s)

**Verdict: PARTIAL**

| Region | vs ref | Capture |
|--------|--------|---------|
| Arc density | Good fan at detonation edge | `...click11-step-04-webgl.png`, `...sinceDet-0p50-step-04-webgl.png` |
| Smoke | Minimal vs ref plumes | sinceDet 0.5 |
| Floor strikes | Not legible pre-overload peak | same |
| Camera | Kickback +0.25Z visible | same |

### step-05 — Overload peak (sinceDet 1.5–2.5s)

**Verdict: REGRESSION on atmosphere / PARTIAL on arcs**

| Region | vs ref `step-05-overload-peak.jpg` | Capture |
|--------|-------------------------------------|---------|
| Arc storm | Omnidirectional bolts present | `...sinceDet-1p50-step-05-webgl.png`, `...sinceDet-2p50-step-05-webgl.png` |
| Bloom | **Nuclear white column blowout** — ref shows readable coil + layered storm | 2.5s capture |
| Smoke (PR19) | Layers exist in code; **invisible in capture** — bloom submerged | 1.5–2.5s |
| Strikes (PR8) | Pools wired; **orange not legible** at peak | 2.5s |
| Color | Ice-blue identity OK; no violet regression | same |

### step-06 — Papers (sinceDet 3.5–4.25s)

**Verdict: PARTIAL**

| Region | vs ref | Capture |
|--------|--------|---------|
| Papers (PR20) | Orbit instances work; too small/low contrast | `...sinceDet-3p50-step-06-webgl.png` |
| Atmosphere | Arc decay OK; pre-handoff timing correct | `...sinceDet-4p25-step-06-webgl.png` |
| DOM handoff | `#fffaf5` cover at ~4.25s — PASS | full variant |

---

## Region critique (cross-cutting)

### Composition
Camera hotfix restored pre-PR15 breathing room. Coil no longer dominates 65–70% at charge peak. MANIFEST height bands mostly met at click 0 and 11 post-revert.

### Environment
Biggest visual gap vs new_gen. Ref shows full workshop volume; captures read as **void test stage with checkered floor**. PR21 env modules exist but don't photograph at idle. PR22 floor shader tile grid (`tileSize 1.75`) creates moiré — false-green gap registry.

### Materials
No normal/roughness/AO maps anywhere in `src/three/`. Procedural albedo only. Metals read as flat hex fills. This is the primary blocker for "4K cinematic" — not more geometry modules.

### Electrical VFX
Ribbon bolt renderer (agent-22, score 4) is solid. Charge targeting directionally correct. Overload palette wired. Problem is **post-chain**: bloom + chroma bury secondary VFX.

### Atmosphere
PR10/19 smoke and PR12/20 papers are **architecturally keep, visually fix**. At sinceDet 1.5–2.5s they should co-dominate with storm per ref — currently absent in screenshots.

### Post
Composer Profile B hits intensity targets in code but produces whiteout in capture. Chromatic aberration heavy. Tune before adding more VFX layers.

### DOM
Charge UI legible. Copy overlaps coil pillar at click 11 — improved with wider framing post-revert. Handoff contract (step-07) intact.

---

## Per-merged-PR recommendations (audit-first)

| PR | Verdict | Action |
|----|---------|--------|
| **PR15** camera | **REVERTED** | Hotfix merged — do not re-merge click keyframes without screenshot proof |
| PR18 bloom/renderOrder | **FIX** | Reduce overload bloom threshold; verify step-05 capture before any intensity increase |
| PR21 workshop env | **FIX** | Increase shell/fog/prop readability at idle — not revert |
| PR22 floor shader | **FIX** | Remove tile joint checker at camera distance; match ref stone/wood |
| PR23 palette | **KEEP + tune** | Policy correct; railing orange too hot |
| PR24 coil geometry | **KEEP + tune** | Modules exist; need contrast + texture maps |
| PR19 smoke v2 | **KEEP + tune** | Lifecycle correct; raise visibility vs bloom |
| PR20 papers v2 | **KEEP + tune** | Orbit works; scale/contrast vs ref |

No full reverts recommended except PR15 (done). Fix order: **floor → bloom → HDR env → texture maps → VFX visibility**.

---

## Capture inventory

Three checkpoints × full matrix stored under:
- `captures/head-post-hotfix/` — current + camera revert
- `captures/pre-pr15-batch/` — 852715d (includes PR15 zoom)
- `captures/post-b3-golden/` — 4f7df85 (golden B3)

Run command:
```bash
npm run dev -- -p 3025
CHECKPOINT=head-post-hotfix FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/main-audit-v1/capture.mjs
```

30 agent reports: `agents/agent-01-camera.md` … `agent-30-tier-mobile.md`

Research brief: `docs/moodboard/research/cinematic-three-v1.md`
