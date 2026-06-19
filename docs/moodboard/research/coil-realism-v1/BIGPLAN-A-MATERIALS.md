# BIGPLAN-A — Materials & Maps Track

**Inputs:** P01–P05, P07–P08, RESEARCH-01–10  
**Date:** 2026-06-19

## Executive summary

Merge all material/map work into **7 ranked implementation PRs**. Resolve 512 vs 1024: **1024 for hero metals** (torus, copper), **512 for periphery** (steel, pedestal, pipe shares copper). Albedo before clearcoat. KTX2 deferred to PR7.

## Unified texture table

| Surface | Albedo | Roughness | Normal | AO | Size |
|---------|--------|-----------|--------|-----|------|
| Torus brass | yes | yes | yes | yes | **1024²** |
| Copper bands | yes | yes | yes | yes | **1024²** |
| Steel cage/railing | yes | yes | yes | yes | **512²** |
| Pedestal wood | yes | yes | yes | — | **512²** |
| Pedestal iron | yes | yes | yes | — | **512²** |

**Download budget (PNG v1):** ~920KB gzip total (P07).

## Ranked PR list (materials track)

| # | Slug | Scope | Key modules | Gate |
|---|------|-------|-------------|------|
| 1 | `coil-albedo-v1` | Albedo+roughness on torus/copper/steel; railing decouple | `createCoilSurfaceMaps.ts`, `teslaCoilMaterials.ts`, `createWorkshopRailing.ts` | step-01 + step-03 railing |
| 2 | `coil-maps-1k-v1` | Upgrade 512→1024 normal+AO; tune UV repeat | generator, `public/textures/coil/*` | torusLum 80–92 |
| 3 | `coil-pedestal-maps-v1` | Wood+iron pedestal maps | `createCoilPedestal.ts` | step-01 base |
| 4 | `coil-torus-clearcoat-v1` | clearcoat + optional clearcoatNormal on crown | torus mat | step-01 specular |
| 5 | `coil-side-pipe-v1` | Copper maps on pipe/valve | `createCoilSidePipe.ts` | step-01 periphery |
| 7 | `coil-ktx2-v1` | KTX2 UASTC (optional, owner dep) | loader, `public/basis/` | LCP |

## Conflict resolutions

| Conflict | Resolution |
|----------|------------|
| 512 vs 1024 torus | **1024** — TPSP math (R03) + torus lum gap |
| Albedo vs clearcoat order | **Albedo PR1**, clearcoat **PR4** |
| Railing: new maps vs steel reuse | **Reuse steel-cage 512²** + dark brass tint PR1 |
| IBL intensity vs maps | **Maps first**; envMapIntensity bump max +0.06 (R08) |

## Target metrics (hold + improve)

- torusLum **80–92** (from ~70)
- bandPeaks **≥4** (hold 5)
- copperColumn **≥0.22** (hold 0.268)
- railingOrangeRatio **≤0.08** (new)

## Merge notes with Big Planner B

- PR6 `coil-column-read-v1` is geometry track — no material conflict
- Do not bundle bloom changes in any materials PR
