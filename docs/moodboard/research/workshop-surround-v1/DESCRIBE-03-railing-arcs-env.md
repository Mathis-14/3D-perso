# DESCRIBE-03 — Railing arcs env bounce

**Agent:** DESCRIBER-03  
**Reference:** `public/new_gen/generated-image-3.jpg`  
**MANIFEST:** `step-03` — `reveal`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: Tall workshop volume with heavy timber posts and rafters. Ceiling stays mostly in deep shadow; undersides of beams catch a faint cool bounce from the central discharge. A hanging metal sphere near the ceiling picks up a subtle overhead blue rim. Vertical support posts read as split lighting — the face toward center is saturated cool blue, the opposite face falls to near-black, which sells room depth.
- Windows (count, placement, glass read): Multiple tall multi-paned windows on the back wall, evenly spaced left-to-right. Glass reads as cool daylight fill — noticeably dimmer than the artificial center glow. Panes stay legible as rectangular bright patches against dark masonry; no strong interior detail through the glass.
- Room depth / back wall: Back wall is far enough to fall into low-intensity fill. Stone or brick texture is visible but subdued; surfaces closer to center receive a faint blue wash, while corners and recesses stay ink-black. Depth is reinforced by props stacking in layers from foreground crates through midground benches to background shelving.

## Floor and platform surround

- Floor material / clutter pattern: Continuous dark worn stone or packed earth outside the dais; rough micro-texture catches grazing light on bumps and joints. Long, sharp shadows radiate outward from the central light, cast by crates, rope coils, and bench legs. Scattered papers and small debris on the floor read as bright flat shapes where they face the discharge. No ambient orange wash — floor color stays cool and desaturated except where directly lit.
- Platform edge (not coil pedestal detail): Raised circular dais with a visible step/lip. Top surface receives the strongest direct cool fill, brightest at center and softening toward the rim. Platform edge and step faces show crisp rim highlights that define the tier separation from the surrounding floor. The lip catches enough light to remain readable even when the coil occupies the center.

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Wooden crates | Lower-left and lower-right foreground; stacked 1–2 high | Weathered plank wood; grain visible on lit tops and inward faces | High — anchors frame corners |
| Scattered papers / parchment | Crate tops and floor patches near foreground | Matte fibrous stock; faces center as near-pure white hotspots | Medium — bright accent clutter |
| Coiled rope | Foreground floor and crate sides | Hemp/canvas fiber; cylindrical coils with strand-level highlights on upper arcs | Medium |
| Brass / copper horns & pipes | Right-side crate stacks and bench surfaces | Warm metal base color barely survives under cool light; sharp white-blue specular streaks | Low–medium — hero specular accents |
| Workbenches & shelves | Left and right midground, against walls | Dark wood + mixed tool silhouettes; tops and forward edges lit, backs in shadow | High — defines lab scale |
| Bottles, gauges, small tools | Shelf and bench surfaces | Glass and metal pin highlights; mostly silhouette + edge catch | Medium — midground texture |
| Hanging sphere / lamp hardware | Upper midground near ceiling | Dark metal with single cool highlight | Low — overhead anchor |

## Lighting and atmosphere

- Primary sources: Intense cool blue-white point-like discharge at room center acts as the dominant illuminant. Illuminance falls off rapidly with distance; foreground props are 2–3 stops brighter than the back wall. Specular response on metals is hard and mirror-like toward the source.
- Secondary / window spill: Cool daylight through rear windows provides a faint fill in otherwise black shadow pockets — enough to keep window frames and distant clutter from clipping to zero, but not enough to compete with center bounce.
- Haze / god rays / phase tint: Localized air glow (bloom) wraps the brightest region, softening contact between center energy and nearest props. Overall phase tint is monochromatic blue-on-black; warm prop albedos only peek through on metals and wood grain in the brightest hits. No smoke column yet — atmosphere is clear with edge bloom only.

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Floor stone / earth | `#1a1816` – `#2a2620` cool-shifted under light | 0.82–0.92 | Macro wear; grazing highlights on pebbles/joints |
| Platform stone | `#2e2a24` lit → `#8aa8c8` in hot center | 0.75–0.85 | Stronger direct response than outer floor |
| Crate wood | `#3a2e22` base; lit faces `#6a7a8a` cool | 0.70–0.80 | Plank normal detail; dark sides stay unlit |
| Paper / parchment | `#e8e4dc` unlit; `#f4f8ff` facing discharge | 0.95 | High albedo; primary readable clutter accent |
| Rope fiber | `#4a4030` with cool highlight threads | 0.85 | Anisotropic micro-highlight on coil crests |
| Brass / copper props | `#8a5a30` suppressed; specular `#c8e0ff` | 0.35–0.45 | Narrow specular cones; color mostly overridden by cool light |
| Wall masonry | `#181614` with `#2a3440` bounce on facing planes | 0.88–0.95 | Low bounce energy; texture visible only near center |
| Window glass / frame | `#6a7a88` cool fill; dark frame `#12100e` | 0.15 glass / 0.70 frame | Secondary fill only |

## MANIFEST env acceptance (this frame)

- Composition (env): Foreground crate corners frame the central dais; midground benches and shelves establish workshop scale; back wall windows provide a cool horizon line. Peripheral clutter must remain legible in the lower third while the center energy dominates.
- Color (env): Environment reads cool blue-white under discharge with deep neutral shadows. No global warm wash. Metals may hint warm base but speculars stay ice-blue. Window fill stays subordinate cyan-gray.
- VFX (atmosphere only): Localized center bloom softens nearest prop edges; no volumetric smoke sheet. Shadow rays from props are long and sharp. Floor and platform must show clear cool fill gradient from center outward.

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
