# DESCRIBE-04 — Detonation smoke

**Agent:** DESCRIBER-04  
**Reference:** `public/new_gen/generated-image-4.jpg`  
**MANIFEST:** `step-04` — `explosion`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: Same tall workshop shell as earlier phases, now largely obscured by volumetric haze. Timber posts and rafters remain as dark vertical/horizontal anchors; only near faces toward the burst pick up diffused cool highlights through smoke. Ceiling recesses stay black; beam undersides show soft scattered light rather than hard specular cuts.
- Windows (count, placement, glass read): Rear multi-paned windows still visible through smoke layers. Daylight read is cooler and dimmer than the detonation core — faint blue-gray rectangles that prevent back wall from going absolute black. Smoke thins slightly near the ceiling line, allowing window shapes to remain identifiable.
- Room depth / back wall: Depth collapses visually compared to step-03; smoke density creates aerial perspective. Back wall masonry is barely legible — rough texture appears only where diffuse light penetrates. Corners are pure shadow; midground props emerge as silhouettes with soft edge halos.

## Floor and platform surround

- Floor material / clutter pattern: Outer floor remains dark continuous stone/earth. The circular dais is flooded with cool blue-white fill from above, highest intensity at center and tapering to the rim. Localized warm pin-points appear on the floor surface where falling sparks strike — tiny orange-yellow reflections contrasting the dominant cool wash. These warm pools are **localized contact highlights**, not an ambient orange grade. Crate and bench shadows are shorter and softer than step-03 because of smoke diffusion.
- Platform edge (not coil pedestal detail): Platform lip remains readable as a brighter cool ring against the darker outer floor. Edge highlights are softer (smoke-scattered) but the two-tier dais silhouette must survive the burst. Spark reflections occasionally kiss the platform rim, adding warm speckle without washing the stone cool.

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Wooden crates | Foreground left/right, partially veiled by smoke | Dark wood; top edges and forward faces get sharp cool rim lights; sides in deep shadow | High |
| Papers / documents | Crate tops and floor scatter | Bright flat white shapes; high contrast against smoke-darkened surroundings | Medium — flash-readable |
| Rope coils | Foreground floor | Low-key fiber mass; occasional strand catch light through haze gaps | Medium |
| Brass instruments / funnels | Right foreground on crates | Distorted, elongated specular reflections of the burst; warm metal body largely suppressed | Low–medium |
| Workbenches & tool walls | Left/right midground | Silhouette-first; soft low-intensity edge definition from floor/wall bounce | High — depth rows |
| Shelves & hanging clutter | Background against walls | Near-silhouette; only forward-facing planes show faint cool fill | Medium |
| Spark shower (env interaction) | Floor contact near dais perimeter | Ephemeral orange-yellow ember points; not geometry — localized floor response | Burst-only accent |

## Lighting and atmosphere

- Primary sources: Detonation core delivers flickering cool blue-white energy with higher contrast than step-03. Light is both direct and heavily scattered by smoke volume — creating a luminous fog column around the burst axis. Speculars on metal props are blown brighter and slightly streaked compared to the reveal phase.
- Secondary / window spill: Rear windows contribute faint cool fill into shadowed prop pockets and the upper third of the room. Window light does not neutralize the smoke tint; it only keeps architectural framing visible.
- Haze / god rays / phase tint: **Thick workshop smoke** fills the volume — the defining step-04 atmospheric change. Smoke is backlit by the discharge, producing volumetric glow, edge bloom, and softened shadows. Phase tint shifts to high-energy cool white at the core with smoke desaturating midground props to blue-gray. Warm accents exist only as localized spark hits on the floor, not in the air grade.

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Floor stone (outer) | `#141210` – `#222018` | 0.85–0.92 | Dark base; spark hits add `#e8a040` micro-speculars |
| Platform stone | `#283038` cool fill → `#a0c0e0` hot center | 0.78–0.88 | Strongest floor response; survives under smoke |
| Crate wood | `#2a2018` shadow; rims `#7090b0` | 0.72–0.82 | Silhouette + rim; interior faces near black |
| Paper | `#f0ece4` → `#ffffff` facing burst | 0.95 | High albedo punches through haze |
| Brass props | `#7a5028` body; specular `#d0e8ff`–`#ffffff` | 0.30–0.40 | Elongated highlights; energy-blown |
| Wall masonry | `#100e0c` with `#283038` smoke-lit facing | 0.90–0.96 | Low energy; texture only near core |
| Smoke volume (atmospheric) | `#304050` – `#80a0c0` lit core; alpha 0.25–0.55 | N/A (volume) | Backlit column; obscures midground without erasing windows |
| Spark floor pools | `#c87820` – `#f0c040` localized | emissive burst | 2+ distinct warm pools at `FLOOR_Y`; not global |

## MANIFEST env acceptance (this frame)

- Composition (env): Smoke column occupies central volume while foreground crates and rear windows remain framing anchors. Workshop clutter readable as layered silhouettes; floor dais and outer stone ring still identifiable under the burst.
- Color (env): Dominant cool cyan-blue → white energy through smoke. Warm tone restricted to localized floor spark pools at platform perimeter — no full-frame orange grade. Window fill stays cool subordinate gray-blue.
- VFX (atmosphere only): Dense detonation smoke onset wraps the burst axis with volumetric backlight and bloom. Soft shadow diffusion replaces step-03's hard shadow rays. Floor shows 2+ distinct orange spark reflection pools separate from arc color. Workshop shell must remain legible through haze (not void black).

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
