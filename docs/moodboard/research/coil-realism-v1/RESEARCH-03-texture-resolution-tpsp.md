# RESEARCH-03 — Texture Resolution / TPSP

**Lens:** R03 — 512 vs 1024 vs 2048 for hero torus @ DPR 1.8  
**Repo:** DPR cap 1.8 → 2592×1620 internal @ 1440×900  
**Design-lock:** yes

## Findings

1. **Texel density rule:** Texture pixels should match **on-screen footprint** — object at ~512px wide needs ≥512² map for 1:1; half screen ≈1024². ([StraySpark texture guide](https://www.strayspark.studio/blog/texture-resolution-guide-games-512-1k-2k-4k))
2. **Hero vs filler:** Hero assets justify 1024–2048; background props 256–512. Coil torus crown ≈15–20% frame height → **~200–280px** on screen → **512² minimum**, **1024² target** for micro-normal read. ([Théo Gohier texel density](https://inspirant.substack.com/p/understanding-the-texel-density-theory))
3. **Web 3D cap:** glTF pipeline guidance: hero viewport-fill **2048 max**; standard **1024**; distant **512**. Size for rendered size, not source. ([IGC asset pipeline](https://intelligentgraphicandcode.com/development/threejs-interfaces/asset-pipeline))
4. **Normal maps:** Keep equal or higher res than albedo — blurring normals kills rivet read. ([Tripo3D downsampling](https://www.tripo3d.ai/e-commerce/web-3d-texture-downsampling-glb-usdz))
5. **Repo today:** 512² tileables on torus/copper/steel — adequate for bandPeaks gate but **sub-pixel rivets** at VOID (7.2m Z).
6. **4K native:** Avoid 2048² on all sets simultaneously — VRAM ~64MB uncompressed per 2048 RGBA map.

## Recommended TPSP table (1440×900 @ DPR 1.8)

| Surface | Screen px (est.) | Map size | TPSP |
|---------|------------------|----------|------|
| Torus crown | 180–260 | **1024²** | ~4–6 |
| Copper band face | 40–80 | **1024²** tile | ~12+ |
| Steel post | 30–60 | **512²** | ~8 |
| Pedestal wood | 80–150 | **512²** | ~3–6 |
| Side pipe | 40–70 | **512²** | ~7 |

## Risks

- 1024² × 6 channels × 3 sets ≈ download budget; use PNG/WebP or defer KTX2.
- Lite tier skips maps — no TPSP benefit on mobile.

## Design-lock compliance

**Yes** — resolution/UV repeat only.
