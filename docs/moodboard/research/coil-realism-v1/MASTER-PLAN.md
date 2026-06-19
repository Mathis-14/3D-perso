# MASTER-PLAN — Coil Realism Program v1

**Synthesized from:** RESEARCH-01..10, PLAN-*, BIGPLAN-A/B  
**Branch:** `docs/coil-realism-v1` (this PR)  
**Implementation:** separate PRs after owner sign-off below

## Goal

Photoreal coil materials on **exact same procedural design** — MANIFEST anchors frozen, silhouette unchanged. Close torus lum gap (70→80–92), fix orange railing, texture pedestal/side pipe, de-noise column.

## Architecture decision

**Hybrid Option B** (per `cinematic-three-v1.md`): procedural geometry + baked/tileable PBR maps. **No glTF coil.**

## Ranked implementation PR program

| Order | Slug | Priority | Scope | Primary gate | Effort |
|-------|------|----------|-------|--------------|--------|
| **1** | `coil-albedo-v1` | P1 | Albedo+roughness torus/copper/steel; railing dark brass decouple | step-01, railingOrange ≤0.08 | M |
| **2** | `coil-maps-1k-v1` | P1 | 512→1024 normal+AO; UV repeat tune | torusLum 80–92 | M |
| **3** | `coil-pedestal-maps-v1` | P2 | Wood+iron pedestal 512² maps | step-01 base | M |
| **4** | `coil-torus-clearcoat-v1` | P2 | clearcoat + clearcoatNormal crown | step-01 specular | S |
| **5** | `coil-side-pipe-v1` | P2 | Copper maps on pipe/valve | step-01 periphery | S |
| **6** | `coil-column-read-v1` | P2 | Arc strip de-noise; insulation darken | step-02 bands | S |
| **7** | `coil-ktx2-v1` | P3 | KTX2 UASTC delivery (owner dep approval) | LCP | L |

**Each implementation PR runs:** v5 ARMY + 4 verify subagents (2 code, 2 UI) before commit.

## Explicitly deferred

- glTF coil replacement
- Camera preset changes
- Bloom retune in coil PRs
- Papers VFX (separate track)
- POM/custom shaders unless probe fails after PR2

## v5 pipeline per implementation PR

```
docs/moodboard/baselines/{slug}/
  PLAN.md, DESIGNER-A/B.md, IMPLEMENTER.md, VERIFY.md, QUALITY.md
  FIDELITY-A/B.md, DESIGNER-A/B-RECHECK.md, REPORT.md
  capture.mjs, probe-coil.mjs
```

Update `src/three/AGENTS.md` in same PR as each lands.

## Success metrics (program complete)

| Metric | Current | Target |
|--------|---------|--------|
| step-01 torus score | 3/5 | 4.0/5 |
| torusLum | ~70 | 80–92 |
| bandPeaks | 5 | ≥4 hold |
| copperColumn | 0.268 | ≥0.22 hold |
| Railing color | orange FAIL | dark brass PASS |
| Pedestal | flat | wood/iron read |

## Owner sign-off

- [ ] Approve ranked PR order 1–7
- [ ] Approve texture budget (~920KB PNG v1)
- [ ] Approve KTX2 PR7 as optional (needs `public/basis/` dep)
- [ ] Authorize first implementation branch `fix/coil-albedo-v1`

**Status:** AWAITING OWNER (see REPORT.md)
