# FAN-RHYTHM n=5

## Fan array order (matches scroll)

`distral` · `p2` · `p3` (Mantra) · `p4` (OpenAlpha) · `p5` (CVI)

| Index | Poster | Tone |
|-------|--------|------|
| 0 | Distral dark | dark |
| 1 | Anthropic dual-logo | light |
| 2 | Mantra landing screenshot | mid (UI screenshot) |
| 3 | OpenAlpha logo white | light |
| 4 | CVI viridis | dark |

No adjacent double-light (Anthropic–OpenAlpha separated by Mantra screenshot). **PASS** for rhythm.

## Geometry

- `groupOffsetXLg`: +13.3px — negligible; no manual tweak v1.
- `spreadScale(2)`: 1.0 for maxSide=2 — no compression at n=5.
- Clip risk at 768px: outer cards ±262px + 260px width — **verify in browser QA**.

## Poster

- `posterStyle: 'screenshot'` with `coverImage: /projects/mantra/cards/card-hero.png`
