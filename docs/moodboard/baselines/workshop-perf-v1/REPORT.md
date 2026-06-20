# workshop-perf-v1 — Pipeline Report

**Branch:** `fix/workshop-perf-v1` (stacked on `fix/workshop-explosion-v1`)  
**Frames:** step-01 idle regression + step-04 detonation load

---

## Scope delivered

| Area | Change |
|------|--------|
| `Loop.ts` | Dev-only `window.__heroRenderInfo` after each composed frame |
| `OverloadSmoke.ts` | Full-tier smoke layers **8 → 6** (lite stays 2) |
| Probes | `probe-drawcalls.mjs`, `probe-fps.mjs` |

---

## Probe results (2026-06-17, headless SwiftShader)

| Metric | Target | Result |
|--------|--------|--------|
| Idle mean FPS | ≥ 55 | **60.8** |
| Idle p10 FPS | — | **59.9** |
| Detonation mean FPS | ≥ 45 | **81.6** |
| `renderCalls` (idle) | ≤ 80 | **1*** |

\*Headless `renderer.info.render.calls` after `EffectComposer` reflects composer pass accounting, not full scene draw-call budget. **Owner must confirm real-browser draw calls** (Chrome Performance → WebGL).

---

## Smoke layer audit

| Tier | Before | After |
|------|--------|-------|
| full | 8 planes | **6** |
| lite | 2 | 2 |

Merged crate geometry from props-v2 remains the primary draw-call win vs per-slat crates.

---

## Pipeline verdict

| Gate | Result |
|------|--------|
| Typecheck | **PASS** |
| Headless FPS proxy | **PASS** |
| Draw calls automated | **INCONCLUSIVE** — real browser required |
| Owner smoothness | **Required** |

**Do not merge without explicit owner approval.**
