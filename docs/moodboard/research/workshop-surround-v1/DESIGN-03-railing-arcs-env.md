# DESIGN-03 — Railing arcs env bounce

**Agent:** DESIGNER-03  
**Input:** [DESCRIBE-03](./DESCRIBE-03-railing-arcs-env.md)  
**MANIFEST:** `step-03` — `reveal`  
**Scope:** ENV ONLY — no coil geometry, copper bands, torus, railing mesh, or arc bolt changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Walls / ceiling / beams | `WorkshopShell.ts` | Unchanged shell meshes. Reveal phase: posts/beams read split lighting via window directionals + HDR IBL — center-facing planes pick up cool bounce; recesses stay fog-occluded. No ceiling mesh; beam grid at `beamY = ROOM_HEIGHT - 1.35`. |
| Windows (rear, multi-paned) | `WorkshopShell.ts` | Two full-tier apertures at x **±4.2** (`addFramedWindow`, 3×2 pane grid). DESCRIBE wants windows **subordinate** to center discharge — env code still boosts emissive with `signal` (inherits step-02 GAP). Shaft planes (`opacity` base **0.17**) provide faint cool fill into shadow pockets. |
| Room depth / back wall | `WorkshopShell.ts` + `Stage.ts` | `BACK_WALL_Z = -10`, masonry via `wood-wall` `#3a3028`. Reveal fog: `FOG_BASE_DENSITY + signal × FOG_SIGNAL_RAMP` when not idle; background lerps toward `SCENE_BG`. Depth via prop z-bands + fog — back wall stays low-energy fill. |
| Floor stone + radial shadows | `WorkshopFloor.ts` + `workshopMaterials.ts` | `PlaneGeometry` 40×40 at `FLOOR_SURFACE_Y` (`FLOOR_Y + 0.01`). Full tier floor shader: stone perimeter (`platformMask`), wood center dais, `edgeAo` at `PLATFORM_CLEAR_RADIUS` **1.35**, vignette `uFloorExtent`. **No prop shadow maps** — long sharp shadows from DESCRIBE are unimplemented (GAP). |
| Platform dais lip | `workshopMaterials.ts` (`createFloorMaterial`) | `smoothstep(uPlatformRadius, uPlatformRadius + 0.35, dist)` stone/wood mix + edge AO peak **0.30** defines tier read. DESCRIBE hot center `#8aa8c8` cool fill — **no `uReveal` uniform** today; pool read is indirect via scene lights + coil spill (coil out of scope). |
| Foreground crates / papers / rope | `WorkshopProps.ts` | Same instances as step-01/02. Hero `crate-inst` at z **3.6–4.1** frame lower third; `paper-inst` (indices 0, 8, 10) as bright clutter accents; `rope-floor-0` foreground fiber. Materials respond to stronger cool key at high `signal`. |
| Midground benches / shelves | `WorkshopProps.ts` | `crate-proxy` band (x ±3.2–4.4, z **1.4–2.2**) stands in for workbenches/shelves — silhouette + forward-edge catch from window directionals. DESCRIBE tool walls / brass horns **not modeled** (GAP). |
| Hanging sphere / ceiling hardware | — | Not implemented. Beam anchors only. |
| Window spill lighting | `WorkshopLighting.ts` | Directionals **0.88 + signal × 0.22**; points **0.52 + signal × 0.12**. `propRimFade` → **0** by `signal ≥ 0.15` — removes warm wash, matches DESCRIBE “no ambient orange grade”. |
| Center discharge bounce (env read) | `Stage.ts` | `breathe` `PointLight` (`ACCENT_ARC`) still **overload-gated** (`groundVisualPolicy`) — **not** active at reveal. `backdropArc` may edge-visible at high `arcSignal` (additive fringe, not smoke). Grid/ring off. |
| Localized center bloom | `createComposer.ts` / `bloomConstants.ts` | Edge bloom wrapping brightest region is **post-process**, not env mesh. Document for acceptance; do not tune bloom in env-only pass. |
| Scene IBL | `createStageEnvironment.ts` + `Stage.ts` | HDR PMREM `scene.environmentIntensity` **0.56** (full). Cool specular on `mat-crate-wood` / proxy metals via `envMapIntensity` **0.42 / 0.46**. |
| Camera framing (env context) | `Camera.ts` (read-only) | Reveal band: click-6 anchor **(0, 1.05, 6.40)** FOV **37** — peripheral crates must stay legible in lower third at this preset. |

## Prop catalog (implementation)

Same mesh inventory as step-01 — reveal is lighting/material-response at high `scroll.signal` / `manualCharge` in charge band **[0.50, 0.75]**.

| ID | Reveal-phase behavior | Driven by |
|----|----------------------|-----------|
| `crate-inst-00` … `11` | Corner anchors FL/FR; lit tops `#6a7a8a` cool family per DESCRIBE | window directionals + IBL; dark sides unlit |
| `crate-proxy-00` … `05` | Midground scale read; forward edges lit, backs in shadow | proxy positions z **1.4–2.2** |
| `paper-inst-00` … `02` | High-albedo hotspots `#f4f8ff` facing center | `mat-paper` `#e8e4dc` + increased scene fill |
| `rope-floor-0` | Strand highlights on upper tube arcs | `mat-rope` `#4a4030` roughness **0.95** |
| `window-emissive-*` | Cool rectangles; must stay **dimmer** than platform pool (DESCRIBE) | `0.66 + signal × 0.55` — **over-bright GAP** |
| `shaft-godray-*` | Localized air glow adjunct | opacity cap **0.18** |
| *(gap)* `brass-horn`, `workbench-tools`, `hanging-sphere` | — | specular stand-in: `mullion-stone` metalness **0.65** |

**VOID frustum (FOV 36–37, camera Z ≈ 6.40 at reveal):** hero crates z **3.6–4.1**, scale **1.40–1.42**; verify lower-third clutter legibility vs central energy dominance.

## Material table

| Material key | Module | Base hex (DESCRIBE target) | Current / reveal response | envMapIntensity | Lite fallback |
|--------------|--------|---------------------------|---------------------------|-----------------|---------------|
| `wood-wall` | `workshopMaterials` | `#181614` shadow; `#2a3440` bounce | `#3a3028` | **0.36** | same |
| `beam-wood` | `workshopMaterials` | undersides faint cool bounce | `#44382e` emissive `#2a2218` @ **0.10** | **0.36** | same |
| `floor-shader` (outer stone) | `workshopMaterials` | `#1a1816`–`#2a2620` cool-shifted | stone branch ×0.54 + cool bias | n/a | `WORKSHOP_STONE` flat |
| `floor-shader` (platform) | `workshopMaterials` | `#2e2a24` → `#8aa8c8` hot center | wood center + `edgeAo`; **no radial cool pool uniform** | n/a | flat stone |
| `mat-crate-wood` | `WorkshopProps` | `#3a2e22` / lit `#6a7a8a` | `#5a4838` | **0.42** | same |
| `mat-paper` | `WorkshopProps` | `#e8e4dc` / facing `#f4f8ff` | emissive @ **0.04** — may need reveal boost | **0.34** | dropped |
| `mat-rope` | `WorkshopProps` | `#4a4030` cool threads | `#4a3c2e` | 0 | dropped |
| `mat-proxy-crate` | `WorkshopProps` | bench-zone wood silhouette | `#8a7058` | **0.46** | same |
| `mullion-stone` | `workshopMaterials` | brass stand-in specular `#c8e0ff` | metalness **0.65** | implicit **1.0** | same |
| `window-emissive` | `workshopMaterials` | `#6a7a88` subordinate fill | `WINDOW_LIGHT` `#9eb8d4` | emissive | single window lite |
| `window-frame` | `workshopMaterials` | `#12100e` | `WORKSHOP_WOOD` | implicit **1.0** | same |

**Phase tint:** monochromatic blue-on-black; warm albedo only on metal/wood brightest hits. No smoke column — atmosphere is clear with edge bloom only (composer).

## Lighting deltas (this frame)

| Light | Signal peak (`step-02`) | Reveal (`signal` / `manualCharge` in **[0.50, 0.75]**) |
|-------|-------------------------|------------------------------------------------------|
| `window-dir-left/right` | **0.88 + signal × 0.22** | same formula at high signal (~**0.99–1.10**) |
| `window-point-left/right` | **0.52 + signal × 0.12** | ~**0.58–0.64** |
| `prop-rim-left/right` | **0** (faded by signal 0.15) | **0** — warm practicals off |
| `prop-fill` | **0** | **0** |
| `window-emissive` | **0.66 + signal × 0.55** | ~**0.94–1.03** — risks overpowering platform pool |
| `stage-rim` | **0.58** | unchanged |
| `stage-fill` | **0.48** | unchanged |
| `breathe` (floor pool) | **0** | **0** (overload-gated — GAP vs DESCRIBE platform cool fill) |
| `scene.fog.density` | **0.046 + signal × 0.03** | ~**0.061–0.068** at full signal |
| `scene.fog.color` | `SCENE_BG → FOG_WORKSHOP @ 0.55` | cool fringe, no warm grade |
| `scene.background` | lerps toward `SCENE_BG` | deep neutral shadow identity |
| `backdrop-arc` | `arcSignal > 0.35` possible | additive edge bloom adjunct; opacity up to ~**0.25** with signal + manualCharge |

**Relative balance (DESCRIBE):** center discharge illuminant should dominate; windows 2–3 stops dimmer than foreground props. Env modules do not own center point light — platform pool GAP persists from step-02. Remediation (env-only): floor `uSignal` / `uReveal` cool radial tint; cap `window-emissive` boost above signal **0.5**; optional `PointLight` at `(0, 0.2, 0)` tied to `scroll.signal` in `Stage.ts`.

## Lite tier (`width < 800`)

- **Props kept / dropped:** 4× `crate-inst`, 2× `crate-proxy`; no paper/rope/rear crates.
- **Shell:** single center window; no side walls.
- **Lighting:** all intensities × **liteScale 0.65**; window emissive base **0.38**.
- **Map tier:** `RoomEnvironment` only — weaker brass/specular; ice-blue metal read harder to achieve.
- **Reveal read:** foreground corner crates at z **4.4–4.8** still anchor frame; central cool pool likely under-read without floor shader.

## Risks

- **Performance:** Reveal is light/uniform-only — no new draw calls. Higher fog density + emissive panes slightly increase fill; monitor lite tier.
- **Frustum (VOID Z=7.2 FOV 36):** Reveal camera Z **6.40** widens peripheral visibility — confirm crate corners remain composition anchors without flattening depth.
- **Platform pool GAP:** No env-owned cool radial fill on dais; `breathe` inactive until overload. DESCRIBE platform rim highlights depend on floor shader + future `uReveal` or stage spill light.
- **Window/platform balance GAP:** Inherited from step-02 — windows brighten with `signal` while DESCRIBE requires subordinate window fill.
- **Prop shadow GAP:** No `castShadow` / shadow maps on crates — DESCRIBE long sharp shadows unmet; optional low-res directional shadow pass is env-adjacent scope.
- **Missing props:** brass horns, workbenches, hanging sphere — acceptance uses crate/proxy silhouettes + mullion specular.
- **Bloom coupling:** Center bloom is composer-owned; env PRs must cite bloom baselines separately (`bloomConstants.ts` hold).

## Out of scope (coil)

Coil body, copper bands, torus, railing mesh, arc targeting, cage snap, copper heat — coil track only. Center discharge as illuminant is referenced for env acceptance balance but not implemented in env modules.
