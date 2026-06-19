# PLAN-CopperBands — P02

**Scope:** Copper band stack + signal heat read  
**Modules:** `createSecondaryBandRings.ts`, copper mat, copper-band maps  
**Gate:** step-02  
**Score target:** 3.5 → 4.0

## Problem vs ref

Post copper-bands-v1: bandPeaks PASS (5). step-02 needs bands readable **under arcs** with copper heat visible on winding only (PR23).

## Proposed changes

1. Albedo+roughness maps on copper (1024² tile, repeat 6,1).
2. `anisotropy: 0.3`, `anisotropyRotation` aligned to hoop (R06).
3. Hold `applyCopperHeat` — no emissive on torus/railing.
4. Verify `copperColumn ≥ 0.22` regression on probe.

## Does NOT change

- `BAND_MAJOR_R`, `SECONDARY_BAND_TUBE_R`, `SECONDARY_RING_Y[]`
- Extruded torus band geometry
- Bolt anchor radii

## Effort / risk

**M** / low  
**Depends on:** coil-albedo-v1, coil-maps-1k-v1

## Visual score target

**4.0/5** step-02 band read
