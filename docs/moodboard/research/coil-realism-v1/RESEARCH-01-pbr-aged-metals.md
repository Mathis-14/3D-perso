# RESEARCH-01 — PBR Aged Brass / Copper

**Lens:** R01 — tarnished metal channel split  
**Repo target:** torus brass, copper bands, steel cage  
**Design-lock:** yes — material maps only, no geometry drift

## Findings

1. **Metallic/Roughness workflow:** Metallic map is binary for pure metals; tarnish/patina uses **gradients** (lower metalness, higher roughness in oxidized zones). ([80.lv tarnished metal](https://80.lv/articles/shaping-time-the-craft-of-aged-and-tarnished-metal))
2. **Albedo for metals:** Specular color lives in albedo for metals (not black diffuse). Brass reference `#d6b97b`; copper `#fad0c0` (sRGB midtones). Patina = desaturated darker greens/browns in albedo, not emissive. ([PBR albedo chart](https://www.patreon.com/posts/pbr-workflow-by-33044076))
3. **Roughness split:** Polished wear = low roughness (0.15–0.35); oxidized patches = 0.6–1.0. Weathering reads from **roughness variation** more than albedo alone. ([SurfaceMentor weathered metal](https://surfacementor.com/2025/10/09/%e2%9a%99%ef%b8%8f-creating-weathered-metal-effects-in-substance-3d-painter/))
4. **Normal + height:** Convert height → normal; layer grunge normals masked by patina mask for micro-pitting without geometry. ([80.lv](https://80.lv/articles/shaping-time-the-craft-of-aged-and-tarnished-metal))
5. **AO role:** Darkens crevices (band gaps, rivet bases, torus groove rings) — complements existing 512² AO on coil.
6. **Repo gap:** `teslaCoilMaterials.ts` uses flat hex albedo only; coil-maps-v1 added normal+AO but **no albedo/roughness maps**.
7. **Emissive policy:** Patina must not use emissive — repo PR23 copper-only heat. Brass/torus = zero baseline emissive.

## Recommended map sizes (this repo)

| Surface | Albedo | Roughness | Normal | AO |
|---------|--------|-----------|--------|-----|
| Torus brass | 1024² tile | 1024² tile | 1024² (upgrade from 512) | 1024² |
| Copper bands | 1024² tile | 1024² tile | 1024² | 1024² |
| Steel/railing | 512² tile | 512² tile | 512² | 512² |

## Risks

- Over-saturated albedo + HDR IBL → blown highlights (torus lum already ~70/255).
- Lite tier skips maps — flat hex fallback must remain acceptable.

## Design-lock compliance

**Yes** — maps and material constants only; no anchor changes.
