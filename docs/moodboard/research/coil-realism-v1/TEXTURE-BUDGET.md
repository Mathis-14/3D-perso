# TEXTURE-BUDGET — Coil Realism v1

**Rule of thumb:** 128² motion VFX · 256² lite periphery · 512² env/periphery · 1024² hero metals · 2048² deferred

## Full tier map inventory

| Surface | Albedo | Rough | Normal | AO | Resolution | UV repeat (est.) |
|---------|--------|-------|--------|-----|------------|------------------|
| Torus brass | ✓ | ✓ | ✓ | ✓ | **1024²** | (12, 6) post-1k |
| Copper bands | ✓ | ✓ | ✓ | ✓ | **1024²** | (6, 1) |
| Steel cage | ✓ | ✓ | ✓ | ✓ | **512²** | (3, 4) |
| Railing | reuse steel | reuse | reuse | reuse | **512²** | (3, 4) |
| Pedestal wood | ✓ | ✓ | ✓ | — | **512²** | (4, 1) staves |
| Pedestal iron | ✓ | ✓ | ✓ | — | **512²** | (6, 1) bands |
| Side pipe | share copper | share | share | share | **1024²** | (6, 1) |

## File paths (target)

```
public/textures/coil/
  torus-brass-{albedo,roughness,normal,ao}.png
  copper-band-{albedo,roughness,normal,ao}.png
  steel-cage-{albedo,roughness,normal,ao}.png
  pedestal-wood-{albedo,roughness,normal}.png
  pedestal-iron-{albedo,roughness,normal}.png
```

## Download / VRAM estimate (PNG v1)

| Tier | Files | Disk (gzip est.) | VRAM peak (full tier load) |
|------|-------|------------------|----------------------------|
| Hero metals 1024×4×2 | 8 | ~450KB | ~32MB uncompressed |
| Periphery 512×3×2 + steel×4 | 14 | ~470KB | ~18MB |
| **Total** | ~22 | **~920KB** | ~50MB (mitigated by mipmaps) |

## Lite tier (<800px)

**No maps loaded** — flat hex fallbacks synced to albedo averages (PLAN-LiteTier).

## KTX2 v2 (PR7)

| Map type | Compression |
|----------|-------------|
| Normal | UASTC |
| Albedo/AO | ETC1S |
| Roughness | ETC1S |

Requires owner approval for `public/basis/` transcoder.

## TPSP @ 1440×900 DPR 1.8

| Surface | Screen px | Map | TPSP |
|---------|-----------|-----|------|
| Torus crown | 180–260 | 1024 | ~4–6 |
| Copper band | 40–80 | 1024 tile | ~12+ |
| Railing post | 30–60 | 512 | ~8 |
| Pedestal wood | 80–150 | 512 | ~3–6 |
