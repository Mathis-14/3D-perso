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

Camera VOID `(0, 1.00, 7.20)` FOV 36 — heroes stay z **1.35–1.65**.

| Tier | |x| band @ z 1.35–1.65 | Notes |
|------|----------------------|-------|
| **Full** | **≤ ~3.0** @ aspect **1.6** (1440×900); aspect lerp to **~4.6–4.9** outer heroes @ **2.37** (2560×1080) | `crateFraming.ts` — scales/rotY/yOffset fixed |
| **Lite phone** (≤430px) | **±0.55** @ z **~0.85** | 390×844 recommendation |
| **Lite tablet** (431–799px) | **±2.1** @ z **~0.8**, scale **~1.1** | landscape tablet |
| **Lite portrait** | depth `LITE_CRATE_LAYOUT` **skipped** | width < 800 && height > width |

Frustum gate: max hero |ndcX| **≤ 0.98** @ 1440×900 (probe `probe-frustum-crates.mjs`).
