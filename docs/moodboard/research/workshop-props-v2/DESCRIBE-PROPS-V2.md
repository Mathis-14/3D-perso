# DESCRIBE-PROPS-V2 — Foreground crate fidelity (step-01)

**Agent:** Researcher 1 — DESCRIBE  
**Reference:** `public/new_gen/generated-image-1.jpg`  
**Owner feedback:** UI improved post PR #50; **boxes still read as procedural planks**, not weathered Victorian clutter.

## Foreground crates (P0)

| Ref read | Current WebGL gap |
|----------|-------------------|
| **Slatted oak/pine** with visible plank gaps, end-grain hints, weathered gray-brown `#3a2e24–#5a4838` | Per-slat `Mesh` groups (~20 meshes/crate × 6) — uniform plank rhythm, no end caps |
| **Iron banding** — dark straps at ⅓ and ⅔ height, slight specular | Thin wood-colored bands only (`createCrateBandMaterial`) — no metal read |
| **Stacked silhouettes** — 1–2 high, asymmetric corners, chipped edges | Uniform scaled boxes; no corner post chamfer |
| **Papers** — drifts on crate tops **and floor** near LL foreground | 3 flat sheets on crate tops only |
| **Rope** — 2–4 coils on floor and crate corners | 2 tubes on depth-row anchors only |
| **Brass horn** on right mid crate | Single cylinder — acceptable silhouette, needs crate base realism first |

## VOID framing (hold)

Camera VOID `(0, 1.00, 7.20)` FOV **36**. Readable props: z **1.4–2.2**, |x| **3.2–4.4**. Do not move hero clutter off-frustum.

## Acceptance (visual)

- Foreground crates read as **wood + iron**, not tan procedural voxels
- Floor paper drifts visible in lower-left third at idle capture
- Iron band specular ping under window spill
