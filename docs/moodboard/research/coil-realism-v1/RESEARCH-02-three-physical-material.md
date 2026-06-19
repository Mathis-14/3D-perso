# RESEARCH-02 — Three.js MeshPhysicalMaterial (r170)

**Lens:** R02 — clearcoat, anisotropy, envMapIntensity  
**Repo:** `teslaCoilMaterials.ts`, `createCoilSurfaceMaps.ts`  
**Design-lock:** yes

## Findings

1. **`MeshPhysicalMaterial`** extends StandardMaterial with **anisotropy** (brushed metal) and **clearcoat** (varnish/lacquer layer). ([three.js docs](https://threejs.org/docs/pages/MeshPhysicalMaterial.html))
2. **Clearcoat normals:** `clearcoatNormalMap` + `clearcoatNormalScale` apply **independently** of base `normalMap` — smooth lacquer over rough base. If null, clearcoat layer is unperturbed. ([Issue #12867](https://github.com/mrdoob/three.js/issues/12867))
3. **Anisotropy:** `anisotropy` 0–1, `anisotropyRotation`, optional `anisotropyMap` (RG direction, B strength). Useful for **copper band hoop scratches** (rotation aligned to torus tangent). ([Clearcoat + Anisotropy demo](https://threejsdemos.com/demos/materials/clearcoat-anisotropy))
4. **`normalMapType`:** Default TangentSpace — correct for tileable coil maps. ObjectSpace rarely needed.
5. **`envMapIntensity`:** Per-material override already used (torus 1.12, copper 1.05). Tuning lum 70→80–92 likely needs **combined** albedo + envMapIntensity, not IBL alone.
6. **Repo uses clearcoat lightly** (0.05–0.12 on metals) — room to add clearcoatNormal on torus crown only.
7. **Shader note:** clearcoat/anisotropy require UV even without base normalMap (fixed r154+). ([PR #26334](https://github.com/mrdoob/three.js/pull/26334))

## Recommended settings (starting hypothesis)

| Material | clearcoat | clearcoatRoughness | anisotropy | anisotropyRotation |
|----------|-----------|-------------------|------------|-------------------|
| Torus brass | 0.12 | 0.18 | 0.15 | band tangent |
| Copper bands | 0.08 | 0.22 | 0.35 | π/2 (hoop) |
| Steel/railing | 0.06 | 0.35 | 0.0 | — |

## Risks

- High clearcoat + bloom → white crown at overload (out of scope for coil PRs).
- Anisotropy on all surfaces = visual noise at 7m distance.

## Design-lock compliance

**Yes** — material property tuning only.
