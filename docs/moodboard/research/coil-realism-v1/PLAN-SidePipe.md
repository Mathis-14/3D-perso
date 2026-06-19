# PLAN-SidePipe — P05

**Scope:** Side pipe + valve cluster copper read  
**Modules:** `createCoilSidePipe.ts`  
**Gate:** step-01 periphery  
**Score target:** 3.0 → 3.5

## Problem vs ref

Side pipe reads black plastic vs ref copper valve cluster (agent-19).

## Proposed changes

1. Share `copper` mat + copper-band maps on pipe/valve meshes.
2. Valve: slightly lower roughness (0.18), higher envMapIntensity (1.08).
3. Pipe body: reuse copper albedo/roughness from coil-albedo-v1.

## Does NOT change

- Pipe path geometry / attachment point
- Full-tier-only visibility (lite skips side pipe)

## Effort / risk

**S** / low  
**Depends on:** coil-albedo-v1

## Visual score target

**3.5/5** step-01 periphery pipe
