# PLAN-LoaderPipeline — P08

**Scope:** PNG v1 → optional KTX2 v2  
**Modules:** `createCoilSurfaceMaps.ts`, `createHeroExperience.ts`  
**Gate:** LCP / async

## Problem

Loader handles normal+AO only. Need albedo (sRGB), roughness (linear), pedestal sets.

## Proposed changes

1. **coil-albedo-v1:** Extend `CoilSurfaceMapSet` with `albedoMap`, `roughnessMap`.
2. Color space: albedo `SRGBColorSpace`, others `NoColorSpace`.
3. Async bind unchanged — placeholder materials until resolve.
4. **coil-ktx2-v1 (later):** `KTX2Loader` + PNG fallback; owner approval for `public/basis/`.

## Does NOT change

- Hero lifecycle / cleanup contract
- Lite tier null return

## Effort / risk

**M** / medium (albedo), **L** (KTX2)  
**Depends on:** P07

## LCP target

Maps load <500ms on throttled 4G; hero visible with RoomEnvironment placeholder until resolve.
