# PLAN-TorusCrown — P01

**Scope:** Torus patina + torus lum 70→80–92  
**Modules:** `createCoilTorusDetail.ts`, `teslaCoilMaterials.ts` (torus), torus map set  
**Gate:** step-01  
**Score target:** 3.0 → 4.0

## Problem vs ref

Ref step-01: weathered brass crown with readable specular breakup. Current: flat `#917a58`, 512² normal+AO, lum PARTIAL ~70/255.

## Proposed changes

1. **coil-albedo-v1:** Add `torus-brass-albedo.png`, `torus-brass-roughness.png` (512→1024 in coil-maps-1k-v1).
2. Patina variation in albedo (desaturated green-brown micro patches per R01).
3. **coil-torus-clearcoat-v1:** clearcoat 0.12, clearcoatRoughness 0.18, optional clearcoatNormal 512².
4. Tune `envMapIntensity` 1.12→1.16 only if probe still <80 after maps.

## Does NOT change

- `TORUS_Y`, `TORUS_RIM_RADIUS`, `TORUS_TUBE_RADIUS`
- Finial visibility (none)
- Baseline emissive (zero)

## Effort / risk

**M** / medium — albedo+IBL interaction  
**Depends on:** P07 texture budget, P08 loader

## Visual score target

**4.0/5** step-01 torus read
