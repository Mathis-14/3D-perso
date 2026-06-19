# PLAN-InsulationColumn — P06

**Scope:** Column core + arc strip de-noise  
**Modules:** `createCoilColumnCore.ts`, `coreMatInsulation`  
**Gate:** step-02 column read  
**Score target:** 2.0 → 3.2

## Problem vs ref

4 partial arc strips on insulation cylinder add unintended silhouette noise (agent-16). Column should read as dark pillar with **copper bands outside**.

## Proposed changes

1. **Option A (preferred):** Remove 4 arc strips OR reduce to 2 at 0.008 thickness, opacity blend.
2. Darken insulation: `#0a0806` → `#060504` (match gap color family).
3. No maps on insulation — matte dielectric roughness 0.72.

## Does NOT change

- `COIL_INNER_RADIUS`, `COIL_HEIGHT`, `COIL_CORE_Y`
- Band positions outside column

## Effort / risk

**S** / low geometry tweak  
**Depends on:** none (can ship as coil-column-read-v1)

## Visual score target

**3.2/5** step-02 secondary-as-bands
