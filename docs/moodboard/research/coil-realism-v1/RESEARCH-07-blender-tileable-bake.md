# RESEARCH-07 — Blender Tileable Bake

**Lens:** R07 — 1024² seamless metal/wood tileables  
**Design-lock:** yes

## Findings

1. **Cycles bake** to Image Texture node — types: Normal (Tangent), AO, Diffuse (albedo), Roughness. ([Blender baking manual](https://docs.blender.org/manual/en/latest/render/cycles/baking.html))
2. **Tileable workflow:** Plane UV 0–1, procedural material with Mapping repeat, bake color/roughness/normal, **Gimp/Photoshop offset** for seam repair. ([Blender.fi tileable tutorial](https://blender.fi/2023/06/20/bake-procedural-materials-to-tileable-texture-maps-blender-gimp-tutorial/))
3. **Normal space:** Tangent space for Three.js/OpenGL — do not invert Y unless targeting DirectX.
4. **Repo generator:** `scripts/generate-coil-surface-maps.mjs` — procedural FBM, no Blender dependency. **Upgrade path:** hand-authored or Blender bake PNGs dropped into `public/textures/coil/` without loader change.
5. **Seam-free requirement:** coil-maps-v1 PLAN mandates verify before commit — apply to 1024 upgrades.

## Recommended pipeline

1. **v1:** Extend Node generator to 1024 + add albedo/roughness channels (procedural).
2. **v2 (optional):** Blender substance-style brass/copper tileables authored against ref step-01.

## Risks

- Blender in CI not available — pre-commit baked PNGs only.

## Design-lock compliance

**Yes**
