# PLAN-LiteTier — P10

**Scope:** Lite degradation for coil maps  
**Modules:** `createCoilSurfaceMaps.ts`, `FX_TIER_WIDTH_PX`, geometry segment counts  
**Gate:** 375×812

## Problem

Full tier gets maps; lite skips (correct). Need explicit fallback colors matching retuned full-tier albedo averages.

## Proposed changes

1. Keep `createCoilSurfaceMaps` returning `null` on lite.
2. Update flat hex fallbacks in `teslaCoilMaterials.ts` to match albedo map averages after coil-albedo-v1.
3. Lite: `POST_COUNT_LITE`, reduced band segments (existing) — no map fetch.
4. No KTX2 decode on lite.

## Does NOT change

- `FX_TIER_WIDTH_PX = 800`
- Lite bloom/chroma (mobile-lite-v1)

## Effort / risk

**S** / low  
**Depends on:** coil-albedo-v1 color targets

## Visual score target

**3.0/5** mobile idle — acceptable flat fallback
