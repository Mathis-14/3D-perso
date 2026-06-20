# DESCRIBE-06 — papers chaos

**Agent:** DESCRIBER-06  
**Reference:** `public/new_gen/generated-image-6.jpg`  
**MANIFEST:** `step-06` — `overload-max`  
**Scope:** ENV ONLY — do not describe coil geometry, copper bands, torus, or railing mesh.

## Architecture

- Walls / ceiling / beams: Same industrial late-19th workshop shell as step-05: high ceiling with thick dark wooden beams and rafters. Beams are more visible than at smoke peak because haze is slightly less opaque at mid-height, leaving readable timber edges against the bright central column. Walls are dark textured stone/brick; left and right planes frame the chaos with stable architectural mass while the center reads as a turbulent volume.
- Windows (count, placement, glass read): Two large multi-paned windows — left wall and right wall — arched or rectangular-upper with industrial grid mullions. At this phase windows contribute dim cool ambient (`#8898a8` family) rather than staying fully black; glass has a soft blue-gray transmission read. Placement symmetric; lower sills align with workbench height. Exterior still unreadable — overcast night or distant cool sky implied.
- Room depth / back wall: Full bay depth preserved; back wall and rear clutter band visible through swirling papers and mist. Mid-ground workbenches and crate stacks form a continuous peripheral horizon line. Papers in flight create a foreground–mid-ground motion layer that reinforces z-depth without obscuring room corners entirely.

## Floor and platform surround

- Floor material / clutter pattern: Dark stone or concrete floor with low reflectance; partially obscured by mist, paper shadows, and cool spill pools. Static clutter persists at periphery: bench papers, crate stacks, rope, brass tools. Dynamic layer: dozens of white paper sheets suspended in a vortex around the central column, ranging from ankle height to above beam line — highest density in a toroidal orbit band around the core, thinning toward walls.
- Platform edge (not coil pedestal detail): Circular raised platform at center; env read is a stable wood/metal island while papers orbit above and around it. Platform perimeter posts are visible as thin vertical interrupts in the paper field but mesh detail is out of scope.

## Props catalog

| Prop | Placement | Material read | Density |
|------|-----------|---------------|---------|
| Cluttered wooden workbench | Left wall, mid-ground | Dark stained wood, paper-covered top | 1 primary + shelf items |
| Stacked wooden crates | Right wall, mid-to-rear | Weathered crate wood, stacked 2–3 high | High — 5–8 units |
| Rope coils on hooks | Right wall above crates | Thick hemp rope, tan-gray | 2–3 hangs |
| Brass instruments / tubes / lenses | Crate tops and bench | Aged brass, glass lenses | Medium scatter |
| Books and static papers | Bench surface, crate lids | Parchment and cloth-bound volumes | Medium static |
| **Flying papers (dynamic)** | Orbital vortex around center, full volume | Off-white `#e8e4dc`, matte, slight curl | **High — ~40–64 sheets visible** |
| Floor debris | Periphery near benches | Mixed paper scraps, small parts | Low |

## Lighting and atmosphere

- Primary sources: Intense cool white-blue discharge fill from central column (`#e4f2ff` dominant); high-contrast highlights on paper edges and brass props. Papers catch rim light on leading edges facing the storm core.
- Secondary / window spill: Dim cool blue-gray ambient from both windows (`#708090` – `#98a8b8`); provides fill on left bench and right crate stack, preventing peripheral crush to pure black. Window spill is secondary to storm fill but more active than step-05 peak.
- Haze / god rays / phase tint: Thick volumetric mist throughout the bay; mist catches storm light and creates a glowing ethereal air read. Papers diffuse and scatter light within the volume. Faint cool field edge tint `#c8d8ff` at the vortex boundary. Swirl motion implied by paper trajectories — upward and outward force. No violet phase tint; blue-white overload remains dominant.

## Materials (PBR intent)

| Surface | Color family | Roughness | Notes |
|---------|--------------|-----------|-------|
| Stone/brick walls | `#2a2520` – `#3a322c` | 0.82–0.92 | Window spill adds cool lift on lower thirds |
| Ceiling beams | `#1e1814` – `#3a2e24` | 0.75–0.85 | Paper shadows cross beam faces |
| Floor stone/concrete | `#1a1816` – `#2a2420` | 0.72–0.82 | Mist softens contact shadows |
| Workbench wood | `#3a2c20` – `#4a3828` | 0.78–0.88 | Paper-covered top reduces wood read |
| Crate wood | `#4a3a2c` – `#5c4838` | 0.80–0.90 | Right-stack hero silhouettes |
| Window glass | `#283038` – `#3a4550` cool gray | 0.08–0.20 | Active cool transmission at this phase |
| Brass props | `#8a6a40` – `#b08850` | 0.35–0.50 | Specular pops through paper gaps |
| **Flying papers** | `#e8e4dc` off-white | 0.92+ | Thin card stock; no emissive; high normal variation from curl |
| Static papers | `#d0ccc4` – `#e0dcd4` aged | 0.90+ | Bench/crate piles; flatter than dynamic set |
| Mist volume | `#b0c0d0` – `#d0e0f0` cool gray-white | N/A (volume) | Denser than idle, slightly less opaque than step-05 smoke peak |

## MANIFEST env acceptance (this frame)

- Composition (env): Peripheral workshop anchors (windows, benches, crate stacks, beams) remain readable through paper vortex and mist. Papers orbit in a band around `COIL_CORE_Y≈0.475`, filling mid-field without erasing side-gutter architecture. Lower third retains static clutter density; dynamic papers add motion layer without replacing prop silhouettes.
- Color (env): Papers off-white `#e8e4dc`; field edge faint `#c8d8ff`; overload atmosphere stays blue-white dominant on walls and fog. Warm wood tones persist at periphery under cool storm + window mix. No violet wash on env surfaces.
- VFX (atmosphere only): 64 instanced papers (full tier) in electrostatic orbit; spawn when `overload > 0.6`; fade complete by t ≈ 4.20 s. Volumetric mist + storm fill; papers as particulate motion layer. Static bench/crate papers remain as ground truth clutter beneath the dynamic set.

## Out of scope (coil)

- Coil body, bands, torus, arcs targeting, copper heat — deferred to coil track.
