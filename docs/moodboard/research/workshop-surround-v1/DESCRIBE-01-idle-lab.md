# DESCRIBE-01 — Idle lab surround

**Agent:** DESCRIBER-01  
**Reference:** `public/new_gen/generated-image-1.jpg`  
**MANIFEST:** `step-01` — `intro`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: Large cavernous late-industrial workshop volume; high ceiling lost in shadow. Thick dark timber or iron beams span overhead; vertical posts/pillars anchor corners and mid-wall bays. Walls read as aged dark brick or stone — matte, irregular, cold. Ceiling structure (joists, cross-beams) barely legible above the haze line.
- Windows (count, placement, glass read): At least two tall multi-paned factory windows on side walls (left and right visible), set high with deep reveals. Glass is grimy, frosted, or dust-coated — no sharp exterior view; only a soft cool-blue luminous rectangle. Additional narrow panes may sit in the back wall recess, contributing rim glow without defining outdoors.
- Room depth / back wall: Strong perspective recession; back wall and rear corners sink into near-black. A secondary work zone (bench, shelving silhouette) is readable mid-depth left and right, but the rear third is atmosphere + shadow, not detail. Workshop volume must read as enclosed and deep, not a shallow cyclorama.

## Floor and platform surround

- Floor material / clutter pattern: Dark stone or poured concrete slabs — large format, low specular, cool-neutral. Perimeter is heavily littered: crate stacks, rope coils, paper drifts, and small brass debris break the flat plane. Clutter density is highest in the front-left and front-right quadrants; a clearer sight-line corridor leads to the central platform. No neon grid or emissive floor treatment at idle — wood/stone dominates.
- Platform edge (not coil pedestal detail): Low circular dais at floor center — one or two shallow stone/wood tiers with a worn lip. Edge catches a faint cool rim from overhead spill; top surface is darker than the surrounding floor. Platform reads as permanent install, not a floating game pedestal.

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Wooden crates | Perimeter stacks (FL, FR, rear corners); some used as impromptu tables | Weathered oak/pine, dark stain, chipped edges, iron banding | High — primary clutter anchor |
| Papers / blueprints | Floor drifts, crate tops, bench surfaces | Yellowed rag paper, rolled sheets, loose corners | Medium-high — scattered, not uniform carpet |
| Rope coils | Floor (near crates), wall hooks mid-height | Natural hemp/manila, coarse twist, dull tan | Medium — 2–4 visible coils |
| Brass instruments | Crate top right (horn/funnel form), bench scatter | Tarnished brass, soft warm specular | Low-medium — accent glints |
| Workbenches | Left wall bay, rear-right shadow | Heavy dark wood, tool clutter, small boxes | Medium — 1–2 primary benches readable |
| Wooden stool / chair | Rear-left, partially occluded | Matching bench wood, matte | Low — single piece |
| Pulley / hoist | Upper right ceiling bay | Dark iron, rope line | Low — silhouette prop |
| Plumb bob / weight | Ceiling hang near center-right | Cast iron, cable | Low — single accent |
| Pipes / fittings | Bench and crate scatter | Copper/brass mix, oxidized | Low — garnish |

## Lighting and atmosphere

- Primary sources: Overhead practical(s) or skylight shaft above the platform — narrow volumetric god rays descend through dusty air. Intensity is moderate at idle; rays are visible but not blown out. No localized orange or violet washes.
- Secondary / window spill: Cool blue-gray fill from tall side windows; illuminates upper wall faces and window mullions; floor remains relatively dark except where rays cross.
- Haze / god rays / phase tint: Heavy airborne particulate — shafts have soft edges and falloff. Global tint is dormant cool blue identity (#2a3548 shadow family, #6a8aaa window spill). Contrast is cinematic low-key: deep crushed blacks in corners, controlled midtones on props.

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Aged brick / stone walls | #1a1c22 – #2d3038 | 0.85–0.95 | Subtle normal breakup; no wetness |
| Dark wood (beams, crates, benches) | #1e1814 – #3a2e24 | 0.75–0.90 | Directional grain; edge wear lighter |
| Stone / concrete floor | #12141a – #252830 | 0.80–0.95 | Large tiles; micro-aggregate normal |
| Window glass | #5a7088 emissive behind | 0.15–0.30 | Frosted transmission; no sharp HDRI exterior |
| Brass props | #6a5030 – #9a7848 | 0.35–0.55 | Tarnish in recesses; sparse env reflections |
| Paper | #c8b890 – #e0d4b0 | 0.90+ | Thin stack depth; no emissive |
| Rope fiber | #4a3c28 – #6a5840 | 0.95 | Anisotropic fuzz optional on hero coil |

## MANIFEST env acceptance (this frame)

- Composition (env): Workshop volume readable — back wall recession + window glow rectangles establish enclosure; void fallback acceptable only if the same depth cues remain.
- Color (env): Dormant cool blue identity throughout shadows and window spill; no overload violet in walls, haze, or floor. Wood and stone floor values dominate; any floor grid/ring treatment stays sub-threshold at idle.
- VFX (atmosphere only): Minimal ambient pulse — haze static, god-ray intensity steady, no storm smoke or spark wash.

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
