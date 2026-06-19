# RESEARCH-10 — Wood + Cast Iron Pedestal

**Lens:** R10 — platform/barrel/staves/iron bands  
**Repo:** `createCoilPedestal.ts` — flat colors, no maps  
**Design-lock:** yes

## Findings

1. **Pedestal read:** step-01 ref shows wood barrel + dark iron bands + platform — currently flat `#` colors in pedestal module.
2. **Wood PBR:** Albedo with grain, normal for fiber, roughness 0.55–0.75, metallic 0. Free libraries ship 1K–4K seamless wood. ([Boracity PBR textures](https://www.boracity.com/textures))
3. **Cast iron:** Dark grey albedo, high roughness 0.7–0.9, metallic 1.0, normal for casting pitting. 512² sufficient for periphery. ([Superellipse cast iron](https://superellipse.co/products/aged-cast-iron-metal))
4. **Barrel staves:** UV on BoxGeometry/CylinderGeometry — tile wood along stave axis repeat (2,1) or (4,1).
5. **Resolution:** Pedestal occupies ~80–150px screen width — **512² wood**, **512² iron** adequate; 1024 only if hero crop.

## Recommended map set (new)

| Set | Files | Size |
|-----|-------|------|
| `pedestal-wood-{albedo,normal,roughness}.png` | 512² | tile |
| `pedestal-iron-{albedo,normal,roughness}.png` | 512² | tile |

## Risks

- Pedestal not in `createCoilSurfaceMaps.ts` today — extend loader or local async in pedestal factory.
- Lite tier skip — flat wood hex fallback.

## Design-lock compliance

**Yes** — materials/maps on existing pedestal geometry.
