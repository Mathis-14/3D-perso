# RESEARCH-06 — Brushed Metal / Clearcoat

**Lens:** R06 — copper bands vs normal-only  
**Design-lock:** yes

## Findings

1. **Anisotropy** stretches specular along brush direction — ideal for **copper hoop bands** (circumferential scratches). ([three.js MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html))
2. **Clearcoat** simulates lacquer/varnish over rough base — torus brass crown may read as **oxidized base + thin polish layer** via clearcoat 0.1–0.15 + clearcoatNormalMap (fine orange peel).
3. **Independent clearcoat normals:** Base normalMap handles pitting; clearcoatNormalMap optional for micro-scratch on polish layer only.
4. **Copper bands:** Anisotropy **0.25–0.4** + existing normal tile (6,1) repeat likely sufficient before clearcoat. Anisotropy >0.5 at 7m = sparkle noise.
5. **Normal-only path (coil-maps-v1):** Already PASS torusContrast σ — adding anisotropy is **incremental**, not replacement.

## Recommendation

- **Copper:** anisotropy first, skip clearcoat.
- **Torus:** clearcoat + optional clearcoatNormal (512²) in PR4 after albedo/1k maps.
- **Steel/railing:** neither — dark matte iron/brass.

## Risks

- Anisotropy without rotation map = uniform direction (acceptable for bands).

## Design-lock compliance

**Yes**
