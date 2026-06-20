# DESCRIBE-02 — Signal glow surround

**Agent:** DESCRIBER-02  
**Reference:** `public/new_gen/generated-image-2.jpg`  
**MANIFEST:** `step-02` — `signal`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: Same cavernous workshop shell as step-01 — high timber/iron ceiling grid, dark stone or brick walls, heavy posts. Structural read unchanged; signal phase adds rim definition on beam undersides and pillar edges nearest the platform via central cool spill.
- Windows (count, placement, glass read): Identical placement — tall multi-paned side windows (left and right). Glass still frosted/grimy; exterior read remains abstract cool blue. Window luminance is now second-tier to the platform glow — panes appear slightly dimmer relative to the floor pool.
- Room depth / back wall: Back wall and rear corners remain deep shadow; rear shelving/bench silhouettes unchanged. Signal lighting increases local contrast on mid-ground props (especially left bench and front crate faces) without opening up the far volume — depth is still haze + shadow.

## Floor and platform surround

- Floor material / clutter pattern: Same dark stone/concrete slab treatment. Clutter layout unchanged from idle. Signal phase adds a cool-white pool on the platform surround and nearest floor tiles — specular hits on brass debris and crate edges; paper stacks catch a faint blue lift on their top faces. Floor still reads wood/stone dominant; no violet or orange ambient wash.
- Platform edge (not coil pedestal detail): Dais lip and tier faces receive stronger cool rim light and short forward spill onto the first ring of floor tiles. Edge contrast increases vs idle; pedestal stone reads slightly cooler (#8898a8 highlight family).

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Wooden crates | Same perimeter stacks (FL, FR, rear) | Weathered wood; signal adds edge highlights on facing planes | High — unchanged count |
| Papers / blueprints | Floor drifts, crate tops, left bench | Yellowed paper; top sheets pick up cool fill | Medium-high |
| Rope coils | Floor and wall hooks | Hemp/manila; fibers catch rim on sun-facing loops | Medium |
| Brass funnel / horn | Crate top right | Tarnished brass; stronger specular ping under signal spill | Low-medium |
| Workbench (left) | Left wall bay | Dark wood; tools and boxes more legible than idle | Medium |
| Metal cylinders / fittings | Bench and floor scatter | Oxidized copper/brass; localized hot spots | Low |
| Ceiling sphere / bob | Upper frame | Iron or dark metal; faint edge light from below | Low |

## Lighting and atmosphere

- Primary sources: Central platform emits cool-white / ice-blue spill (environmental bounce only — not describing arc geometry). Overhead god rays persist but compete with upward floor bounce; combined effect is higher key on the center third of the room.
- Secondary / window spill: Cool blue window fill unchanged in hue; relative balance shifts — windows read ~30–40% dimmer vs platform pool. Side walls show a gentle blue-gray gradient brightest at window height.
- Haze / god rays / phase tint: Particulate still visible; ray shafts slightly brighter where they cross the signal pool. Phase tint stays in the #7ec4ff bolt-edge family for atmospheric fringe only — no violet fog, no warm overload. Shadow contrast increases (deeper corner blacks, brighter prop rims).

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Aged brick / stone walls | #1a1c22 base; #3a4a58 signal rim | 0.85–0.95 | Near-platform faces gain cool bounce |
| Dark wood (beams, crates, benches) | #1e1814 – #3a2e24; highlights #4a5a68 | 0.75–0.90 | Specular edge on facing grains |
| Stone / concrete floor | #12141a – #303848 (pool zone) | 0.80–0.95 | Localized cool pool, not full-frame emissive |
| Window glass | #5a7088 – #6a88a0 | 0.15–0.30 | Slightly subdued vs idle |
| Brass props | #9a8848 highlights | 0.35–0.55 | Stronger env response under signal |
| Paper | #d0c8a0 lit faces | 0.90+ | Subtle cool fill on upper sheets |
| Haze volume | #4a6080 scatter | — | Anisotropic god-ray pass; density unchanged |

## MANIFEST env acceptance (this frame)

- Composition (env): Workshop enclosure unchanged — back wall + windows still frame the volume; signal spill must not flatten depth or blow out prop silhouettes at the perimeter.
- Color (env): Atmospheric fringe and floor pool align with cool #7ec4ff family; no violet ambient or bolt wash on walls. Wood/stone floor remains the dominant albedo; central glow is localized, not full-room neon.
- VFX (atmosphere only): Brighter volumetric core and floor bounce vs idle; haze catches directional energy from the platform. No smoke ramp, orange strike pools, or overload bloom on environment surfaces.

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
