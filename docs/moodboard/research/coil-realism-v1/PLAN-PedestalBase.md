# PLAN-PedestalBase — P04

**Scope:** Platform, barrel staves, iron bands  
**Modules:** `createCoilPedestal.ts`, new pedestal map loader  
**Gate:** step-01 base read  
**Score target:** 2.5 → 3.5

## Problem vs ref

Pedestal uses flat wood/iron hex colors — no grain or casting pitting (R10).

## Proposed changes

1. New map sets: `pedestal-wood-{albedo,normal,roughness}.png`, `pedestal-iron-*` at 512².
2. Extend `createCoilSurfaceMaps.ts` or pedestal-local async load (full tier only).
3. UV repeat: wood staves (4,1), platform top (2,2), iron bands (6,1).

## Does NOT change

- Platform tier dimensions, `FLOOR_Y` seating
- Pedestal silhouette / barrel stave count

## Effort / risk

**M** / medium — new map set + loader wiring  
**Depends on:** P07, P08

## Visual score target

**3.5/5** step-01 base periphery
