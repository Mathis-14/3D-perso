# PLAN-RailingSteel — P03

**Scope:** Dark brass/iron railing — decouple orange copper  
**Modules:** `createWorkshopRailing.ts`, `TeslaCoil.ts` (cageSteel vs copper clone)  
**Gate:** step-03  
**Score target:** 3.0 → 3.8

## Problem vs ref

Railing clones `copperMat` and forces `#b87333` orange (agent-17/20 FAIL). Ref step-03: dark brass/iron cage at R=1.0.

## Proposed changes

1. **Stop cloning copperMat** — use dedicated `railingMat` or `cageSteel` with maps.
2. Color target: `#4a3c30` dark brass / `#363430` iron (match steel cage family).
3. Apply `steel-cage-*` maps or new `railing-brass-*` 512² set with repeat (3,4).
4. Roughness 0.52–0.58, envMapIntensity 0.85.

## Does NOT change

- `RAILING_RADIUS`, `POST_COUNT`, `RAIL_Y`
- Post/torus rail geometry

## Effort / risk

**S** / low — material decouple + retint  
**Depends on:** coil-albedo-v1 (steel map set extension)

## Visual score target

**3.8/5** step-03 railing color
