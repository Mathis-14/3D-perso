# coil-maps-v1 — Pipeline Report

**Branch:** `fix/coil-maps-v1`  
**Backlog:** P1 #5 baked normal/AO  
**Pipeline:** v5 ARMY (10 agents)

## Verdict: **SHIP (incremental)**

| Gate | Result |
|------|--------|
| Torus local contrast (σ) | **PASS** 0.089 ≥ 0.045 |
| Torus lum probe | **PARTIAL** ~70/255 |
| Copper band peaks | **PARTIAL** 1 (geometry limit — P1 #6) |
| step-02 capture | **PASS** |
| hdr-pmrem / props | **HOLD** |

## Landed

- 6× 512² generated maps in `public/textures/coil/`
- `createCoilSurfaceMaps.ts` + async bind in `createHeroExperience.ts`
- Torus/copper/steel normal + AO on full tier

## Next

- **P1 #6** copper band contrast (geometry extrusion, rivet scale)

## Regenerate

```bash
node scripts/generate-coil-surface-maps.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-maps-v1/capture.mjs
node docs/moodboard/baselines/coil-maps-v1/probe-coil.mjs
```
