# DESIGN-REALISM-V3 — Implementation spec

**Agent:** Researcher 3 — DESIGN

## Crates

| Asset | Strategy | Draw calls |
|-------|----------|------------|
| Hero crates (5) | `buildCrateModule` vertical slats + iron + interior groups | **5** |
| Depth row (8) | Instanced merged geom, depth wood material | **1** |
| Midground garnish | Pipe + stool merged or 2 meshes | **2** |

## Materials

| Key | Hex | Maps |
|-----|-----|------|
| heroWood | `#5a4838` tint `#e8d4c0` | wood-grain ×1.8, normalScale 1.1 |
| depthWood | `#4a3c30` | wood-grain ×1.8, normalScale 0.72 |
| iron | `#2a2420` r0.56 m0.74 | **none** |
| platform lip | `#2a2824` stone | stone-slab optional |

## Platform

- Outer ring: `RingGeometry(PLATFORM_CLEAR_RADIUS, PLATFORM_CLEAR_RADIUS + 0.22, 48)`
- Lip height: 0.04, y = `FLOOR_SURFACE_Y + 0.02`
- Shader: existing floor + `probe-platform` lip Δ ≥ 0.12

## Lighting (idle)

- Platform spill: 0.15 base, warm lerp at signal
- Foreground bounce: `PRACTICAL_WARM` at (±3.6, 0.62, 1.55)
- propRimFade floor: ≥ 0.48 at signal peak
