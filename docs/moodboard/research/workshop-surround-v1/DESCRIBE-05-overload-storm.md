# DESCRIBE-05 — overload storm

**Agent:** DESCRIBER-05  
**Reference:** `public/new_gen/generated-image-5.jpg`  
**MANIFEST:** `step-05` — `overload`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: High gabled ceiling with heavy dark wooden rafters and cross-beams; beams read as thick structural timbers in silhouette against the smoke layer. Perimeter walls are dark stone or brick with rough, matte texture; upper wall mass recedes into shadow while lower thirds catch spill from the storm. Back wall is partially obscured by volumetric smoke but still implies a deep rectangular volume behind the central platform.
- Windows (count, placement, glass read): Two tall arched multi-pane windows — one left wall, one right wall — symmetrically placed in the mid-upper field. Panes are small-grid industrial (6–8 divisions per sash); glass reads near-black with faint cool rim, implying night exterior. No readable exterior scene; windows act as dark cool anchors framing the storm, not as active light sources at peak overload.
- Room depth / back wall: Deep workshop bay; back wall sits ~8–10 m behind camera with workbenches and crate stacks forming a cluttered mid-ground band. Depth is conveyed by smoke falloff and progressive darkening toward the rear corners; peripheral clutter stacks higher at the sides than at center, leaving a vertical smoke column as the brightest depth cue.

## Floor and platform surround

- Floor material / clutter pattern: Dark stone or heavy wood planks across the full bay; planks run roughly toward camera with low specular. Floor is mostly in shadow except where cool white spill and orange strike pools break the darkness. Foreground clutter: loose papers and scrolls on crate tops (left-lower and right-lower), coiled rope, metal pipe sections, and scattered brass fittings at the platform perimeter — not on the coil dais itself.
- Platform edge (not coil pedestal detail): Circular raised platform footprint visible as a darker wood/metal ring at center; surround floor drops to main workshop level with a subtle step shadow. Thin metal guard posts are present at the platform perimeter but mesh detail is out of scope — env read is “raised dais island in an otherwise flat cluttered floor.”

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Heavy wooden workbenches | Left and right walls, mid-ground | Dark stained oak, matte, edge-worn | 2 primary runs + fragments |
| Stacked wooden crates | Perimeter, especially right rear and left mid | Weathered crate wood, iron band hints | High — 6–10 visible units |
| Brass / copper instruments | On benches and crate tops | Aged brass, low polish, warm specular catch | Medium scatter |
| Glass apparatus (tubes, jars) | Bench surfaces, rear corners | Clear/translucent glass, faint cool highlight | Low–medium |
| Loose papers / scrolls | Foreground crate tops, bench edges | Aged parchment, off-white, curled edges | Medium static piles |
| Coiled rope | Right wall hooks and floor lean | Hemp/canvas rope, desaturated tan | 2–3 coils |
| Metal pipe sections | Floor near crates, bench undersides | Dark iron, occasional rust | Low scatter |
| Mechanical debris | Floor periphery | Unidentified iron/brass parts | Low |

## Lighting and atmosphere

- Primary sources: Omnidirectional cool white-blue storm fill from the central column region (`#e4f2ff` / `#b8e8ff` family); acts as a harsh area light washing ceiling beams, smoke volume, and floor pools. Secondary warm pinpoints from orange/yellow floor strike embers (`#ff9a40` family) scattered at impact points near platform perimeter and crate bases.
- Secondary / window spill: Minimal at peak — windows remain cool dark anchors; any spill is suppressed by smoke density. Ambient fill is storm-driven, not window-driven.
- Haze / god rays / phase tint: Thick layered white-gray smoke billows from center outward, partially occluding back wall and upper beams. Smoke is brightest at core, grading to blue-gray at edges. Fine spark particles suspended in the volume. No distinct crepuscular god-ray cones at this phase — light is diffused through particulate rather than shafted. Overall phase tint: cool ice-white overload, no violet cast.

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Stone/brick walls | `#2a2520` – `#3d3530` warm charcoal | 0.82–0.92 | Subtle mortar variation; low env response |
| Ceiling beams | `#1e1814` – `#3a2e24` dark walnut | 0.75–0.85 | Edge highlights from storm spill only |
| Floor planks / stone | `#1a1816` – `#2e2824` near-black brown | 0.70–0.80 | Cool breathe wash on lit patches |
| Workbench wood | `#3d2e22` – `#4a3828` | 0.78–0.88 | Matte; brass tools provide warm accents |
| Crate wood | `#4a3a2c` – `#5c4838` | 0.80–0.90 | Slightly lighter than floor for silhouette |
| Window glass | `#0e1218` – `#1a2030` cool near-black | 0.05–0.15 | Faint cool rim; no interior reflection read |
| Brass props | `#8a6a40` – `#b08850` | 0.35–0.50 | Storm highlights only at peak |
| Paper (static) | `#d8d4cc` – `#e8e4dc` off-white | 0.90+ | No emissive; curled normals catch spill |
| Smoke volume | `#c8d8e8` – `#e8f0ff` cool white | N/A (volume) | Layered density; peak t ≈ 1.5–3.0 s |

## MANIFEST env acceptance (this frame)

- Composition (env): Workshop volume remains readable through smoke — back wall band, both window arches, and peripheral crate silhouettes survive the storm. Clutter occupies lower third and side gutters; central vertical smoke column dominates upper-mid field without collapsing room depth.
- Color (env): Cool ice-white atmospheric identity; floor breathe wash `#b8e8ff→#e4f2ff` on lit floor patches; orange strike pools localized at floor level, not ambient wash. Wood/stone surfaces stay warm-dark under cool spill — no violet overload tint on walls or fog.
- VFX (atmosphere only): Thick layered smoke at peak density; suspended spark particulate; localized orange floor pools at `FLOOR_Y≈-0.85`. Smoke peak band t ≈ 1.5–3.0 s. Windows and beams remain silhouette anchors through haze.

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
