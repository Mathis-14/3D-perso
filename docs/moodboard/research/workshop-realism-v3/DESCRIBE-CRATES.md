# DESCRIBE-CRATES — Foreground crate ROI vs step-01 ref

**Agent:** Researcher 1 — DESCRIBE  
**Reference:** `public/new_gen/generated-image-1.jpg`  
**ROI:** Lower-left / lower-right thirds (y 55–85%, x 0–35% / 65–100%)

## Ref read

| Signal | Target |
|--------|--------|
| Plank direction | **Vertical** on camera-facing faces |
| Iron | 3 dark straps at ¼ / ½ / ¾ height; dull metal edge ping |
| Stack | Right cluster taller; 1 crate stacked offset |
| Wood | Warm gray-brown `#3a2e24–#5a4838`, matte, grain on rim-lit edges only |
| Gaps | Dark void between slats — not painted stripes |

## Gap vs PR #51 + WIP

| Gap | Fix target |
|-----|------------|
| Horizontal stripe read | Vertical slats; remove mid-height wood rails |
| Iron = wood texture | Exclude iron from `bindWoodMaps` |
| σ 0.026–0.029 | End-caps, rivets, overlap layout → ≥ 0.035 |
| Clutter on depth row | Anchor papers/horn/ropes to hero proxies z 1.35–1.65 |

## VOID hold

Camera VOID `(0, 1.00, 7.20)` FOV 36 — heroes stay z **1.35–1.65**, |x| **3.5–4.5**.
