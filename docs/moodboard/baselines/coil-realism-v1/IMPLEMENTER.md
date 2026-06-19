# IMPLEMENTER — coil-realism-v1

## Landed

- Extended `createCoilSurfaceMaps.ts`: albedo, roughness, normal, AO for torus/copper/steel; pedestal wood/iron; railing + side pipe apply helpers
- `createWorkshopRailing.ts`: `cageSteel` clone, dark brass `#4a3c30` default
- `createCoilSidePipe.ts`: exposes `pipeMat`/`valveMat`, copper clone
- `createCoilColumnCore.ts`: removed 4 arc strips
- `scripts/generate-coil-surface-maps.mjs`: 1024 hero / 512 periphery PBR sets
- `TeslaCoil.ts`: unified map apply after railing/pedestal/pipe constructed
- `src/three/AGENTS.md`: coil-realism-v1 section

## Deferred

- `coil-ktx2-v1` — needs owner dep approval for `public/basis/`
