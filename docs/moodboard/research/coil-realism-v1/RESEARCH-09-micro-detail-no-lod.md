# RESEARCH-09 — Micro-Detail Without LOD

**Lens:** R09 — rivets/grooves at 7m VOID camera  
**Design-lock:** yes — no silhouette mesh swap

## Findings

1. **Normal maps** primary tool for sub-pixel detail at distance — rivets/grooves in `createCoilTorusDetail.ts` are **geometry** but sub-pixel; normal tile at 1024² with higher UV repeat on crown helps.
2. **Parallax / POM:** Custom shader or TSL `parallaxOcclusion` — fakes depth without tessellation. ([Three.js Blocks POM](https://www.threejs-blocks.com/docs/parallaxOcclusion)) **Not in vanilla repo stack** — defer unless normal insufficient.
3. **Decals:** `DecalGeometry` for local detail — poor fit for 6 band rings + instanced rivets.
4. **Slight geo bump:** Increase groove ring tube radius or rivet radius within design-lock (RIVET_RADIUS already 0.010) — diminishing returns vs maps.
5. **Agent-15 finding:** Torus rivets sub-pixel at VOID — **map-first**, optional rivet radius +0.002 only if probe fails after 1k maps.

## Recommendation

- Phase 1: 1024 normals + albedo variation
- Phase 2: UV repeat tune on torus (8,4)→(12,6)
- Skip POM unless fidelity gate fails after PR2

## Risks

- POM = custom shader maintenance, lite tier cost.

## Design-lock compliance

**Yes** — optional micro geo within existing primitives only.
