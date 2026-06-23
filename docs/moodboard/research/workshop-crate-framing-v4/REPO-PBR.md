# REPO-PBR — wood + iron material split

**Sources:** three.js `webgl_materials_physical`; [`workshopMaterials.ts`](../../../../src/three/scenes/environment/workshopMaterials.ts).

## Adopt

- **Hero vs depth material split** — `createCrateWoodMaterial` vs `createDepthCrateWoodMaterial`; hero gets full map bind.
- **Iron band material** — no wood maps; `createIronBandMaterial` separate slot in hero mesh.
- **envMapIntensity** — crate instanced 0.42, hero wood per hdr-pmrem-v1 table; layout change does not require PBR retune.

## Reject

- Emissive on wood crates — ref-1 shows rim-lit matte wood only.

## Framing v4 impact

None — materials unchanged. Re-capture idle @ 3003 post-layout for owner AO/contact read.
