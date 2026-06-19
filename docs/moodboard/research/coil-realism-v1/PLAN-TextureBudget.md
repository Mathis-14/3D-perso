# PLAN-TextureBudget — P07

**Scope:** Global TPSP + download/VRAM budget  
**Gate:** cross-cutting  
**Score target:** N/A (policy)

## Problem

512² normals insufficient for torus crown TPSP; no albedo/roughness today. Need unified budget before implementation.

## Proposed budget (full tier)

| Set | Maps | Size | Est. gzip |
|-----|------|------|-----------|
| torus-brass | albedo, roughness, normal, ao | 1024² | ~280KB |
| copper-band | albedo, roughness, normal, ao | 1024² | ~280KB |
| steel-cage | albedo, roughness, normal, ao | 512² | ~140KB |
| pedestal-wood | albedo, roughness, normal | 512² | ~120KB |
| pedestal-iron | albedo, roughness, normal | 512² | ~100KB |
| **Total PNG v1** | ~17 files | — | **~920KB** |

Lite tier: skip all maps (existing policy).

## Does NOT change

- `FX_TIER_WIDTH_PX = 800`
- DPR cap 1.8

## Effort / risk

**S** / low  
**Depends on:** all material PRs

## Rule

128² VFX only; 512² periphery; 1024² hero metals; 2048² deferred.
