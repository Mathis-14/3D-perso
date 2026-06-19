# DESIGN-06 — Papers chaos surround

**Agent:** DESIGNER-06  
**Input:** [DESCRIBE-06](./DESCRIBE-06-papers-chaos.md)  
**MANIFEST:** `step-06` — `overload-max`  
**Scope:** ENV implementation + **plan-only** notes for coil-coupled VFX (flying papers, mist column, storm fill). No coil geometry, copper bands, torus, or railing mesh changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Walls / ceiling / beams | `WorkshopShell.ts` | Same shell as step-05. **ENV delta:** beams more readable than smoke peak — haze slightly less opaque at mid-height (coil smoke fade + env fog relax). Beam faces may receive paper shadow interrupts via dynamic layer (coil) only; env beams unchanged. |
| Windows (active cool spill) | `WorkshopShell.ts` | **ENV delta:** restore window contribution vs step-05 peak. Drive `window-emissive` to `#283038`–`#3a4550` with `emissiveIntensity` **0.28–0.42** when `scroll.overload > 0.45 && scroll.bright < 0.55`. Shaft opacity **0.10–0.14** — soft blue-gray transmission, exterior still unreadable. |
| Room depth / back wall | `WorkshopShell.ts` + `Stage.ts` | Full bay depth through papers + mist. **ENV delta:** fog density slightly below step-05 peak: `FOG_BASE_DENSITY + overloadVisual × 0.012` (cap ~0.058) so rear clutter band (`z ≈ 3.6–7.0` crates) stays legible. |
| Floor + static clutter | `WorkshopFloor.ts` + `WorkshopProps.ts` | Floor shader unchanged. Static `paper-inst` (3), crates, rope persist as ground-truth beneath dynamic paper field. DESCRIBE bench-left + book piles → proxy/bench stand-in gap unchanged. |
| Window spill lighting | `WorkshopLighting.ts` | **ENV delta:** partial restore of window lights — `DirectionalLight` / `PointLight` at **55–70%** of idle when `overload ∈ [0.45, 0.95]` and `bright < 0.52`. Window spill secondary to storm fill but **more active than step-05 peak** (DESCRIBE `#708090`–`#98a8b8` family via `WINDOW_LIGHT` lerp). |
| Grid / ring / breathe | `Stage.ts` + `groundVisualPolicy.ts` | Same overload envelope as step-05; breathe + grid remain coil-coupled. **Plan-only** intensity/color hold through `PAPERS_FADE_END` (4.2 s). |
| Flying papers (dynamic) | `ElectrostaticPapers.ts` (coil) | **Plan only** — 64 instanced sheets, toroidal orbit around `COIL_CORE_Y ≈ 0.475`. |
| Volumetric mist + storm fill | `OverloadSmoke.ts` + bloom (coil) | **Plan only** — mist denser than idle, slightly less opaque than step-05 smoke peak; `#b0c0d0`–`#d0e0f0`. |
| Platform perimeter posts | coil railing mesh | **Out of scope** — thin vertical interrupts in paper field are coil track; env reads stable dais island via floor shader only. |

## Prop catalog (implementation)

| ID | Geometry | Instancing | Material | Position band |
|----|----------|------------|----------|---------------|
| `crate-inst-00` … `crate-inst-11` | `BoxGeometry(0.6, 0.5, 0.6)` | **12** (full) | `mat-crate-wood` | Right-stack hero silhouettes (DESCRIBE): x **3.2–6.2**, z **3.6–7.0** |
| `crate-inst-00` … `crate-inst-03` | same | **4** (lite) | `mat-crate-wood` | Reduced perimeter |
| `crate-proxy-00` … `crate-proxy-05` | `BoxGeometry(0.6, 0.5, 0.6)` | **6** (full) | `mat-proxy-crate` | Left bench stand-in: x **−3.2–4.4**, z **1.4–2.2** |
| `crate-proxy-00` … `crate-proxy-01` | same | **2** (lite) | `mat-proxy-crate` | x ±3.8, z **4.2** |
| `paper-inst-00` … `paper-inst-02` | `BoxGeometry(0.35, 0.02, 0.45)` | **3** (full) | `mat-paper` `#d0ccc4`–`#e0dcd4` static | Bench/crate lid piles — flatter than dynamic set |
| `rope-floor-0` | `TubeGeometry` | single (full) | `mat-rope` | Right wall hook stand-in near `crate-inst-06` |
| `paper-orbit-00` … `paper-orbit-63` *(coil plan)* | `PlaneGeometry(0.52, 0.68)` | **64** `InstancedMesh` dynamic | `mat-paper-fly` `#e8e4dc` | Toroidal band r **0.5–1.95** around `(0, COIL_CORE_Y, 0)`; ankle to above beam line |
| *(gap)* books, brass lenses, workbench top papers | — | partial via static `paper-inst` | — | Full bench mesh deferred |

**VOID frustum guard:** dynamic papers fill mid-field — peripheral anchors (windows x ±4.2, crate stacks, beams) must remain readable; papers orbit must not erase side-gutter architecture (DESCRIBE acceptance).

## Material table

| Material key | Module | Base hex | Maps | envMapIntensity | Lite fallback |
|--------------|--------|----------|------|-----------------|---------------|
| `wood-wall` | `createWoodWallMaterial` | `#3a3028` | none | **0.36** | window spill adds cool lift on lower thirds |
| `beam-wood` | `createBeamMaterial` | `#44382e` | none | **0.36** | paper shadows cross faces (dynamic, coil) |
| `window-emissive` | `createWindowEmissiveMaterial` | `#283038`–`#3a4550` @ emissive **0.28–0.42** | opacity **0.92** | n/a | center window, same curve |
| `shaft-godray` | `WorkshopShell` | `WINDOW_LIGHT` | opacity **0.10–0.14** | n/a | softer than step-05 peak |
| `mat-crate-wood` | `WorkshopProps` | `#5a4838` | none | **0.42** | right-stack silhouettes |
| `mat-paper` (static) | `WorkshopProps` | `#e8e4dc` emissive @ 0.04 | none | **0.34** | dropped lite |
| `mat-paper-fly` *(coil plan)* | `ElectrostaticPapers.ts` | `#e8e4dc` / `#f0ece4` emissive **0.38–0.86** | `transparent`, `depthWrite: false` | n/a | **0** instances lite — static clutter only |
| `floor-shader` | `createFloorMaterial` | `#1a1816`–`#2a2420` | GLSL | n/a | flat stone lite |
| `mist-volume` *(coil plan)* | `OverloadSmoke.ts` | `#b0c0d0`–`#d0e0f0` | shader layers | n/a | 2-layer lite, lower peak opacity than step-05 |

**Field edge tint *(coil plan)*:** faint `#c8d8ff` at vortex boundary — shader/uniform on paper or smoke shell, not wall albedo.

## Lighting deltas (this frame)

| Light | Step-05 smoke peak | Papers chaos (`sinceDet` **0.60–4.30**, spawn **overload > 0.6**) |
|-------|-------------------|---------------------------------------------------------------------|
| `window-dir-left/right` | ~0.18 (suppressed) | **0.50–0.62** — active secondary fill |
| `window-point-left/right` | ~0.14 | **0.30–0.38** |
| `window-emissive` | ~0.10 near-black | **0.28–0.42** cool gray transmission |
| `shaft-godray` | ~0.05 | **0.10–0.14** |
| `prop-rim-left/right` | 0 | **0** — storm + window mix sufficient |
| `breathe` (floor pool) | plan peak | **plan:** sustain cool storm fill; fade with `bright` ramp after 4.1 s |
| `scene.fog.density` | up to ~0.064 | **~0.052–0.058** — slightly clearer mid-height for beam/paper read |
| `scene.background` | overload mix | same non-idle path; blue-white dominant, no violet |
| `paper-rim` *(coil plan)* | — | storm core highlights on paper leading edges facing column |

## Plan only (coil-coupled)

| System | Owner module | Plan |
|--------|--------------|------|
| Flying papers | `ElectrostaticPapers.ts` | **64** instances full tier; **0** lite (static `paper-inst` only). Spawn when `overload > 0.6` (MANIFEST / DESCRIBE); align code constant `PAPERS_SPAWN_OVERLOAD` (currently 0.42) on coil pass. Fade complete by `PAPERS_FADE_END` **4.20** s. Orbit radius band **0.5–1.95**, `COIL_CORE_Y ≈ 0.475`, `renderOrder` 14. Color `#e8e4dc`, roughness **0.92+**, no emissive blowout. |
| Volumetric mist | `OverloadSmoke.ts` | Slightly less peak opacity than step-05; hold readable beams. Retint toward `#b0c0d0`–`#d0e0f0`. Coordinate fade with papers after `SMOKE_FADE_START` 3.4 s. |
| Storm column / bloom | composer + `breathe` | Intense `#e4f2ff` discharge fill; papers catch rim on edges facing core. Coil ≤45% frame coverage during peak (MANIFEST camera). |
| Cage / railing fail | `TeslaCoil` visual state | **0.95–2.25** s railing fade; base last **1.55** s — coil geometry track, not env. |
| Burst envelope | `ElectrostaticPapers.ts` | `BURST_START` 0.8 – `BURST_END` 2.5 s outward force; swirl via orbit speed + `burstPush`. |

**Spawn / fade timeline:** papers invisible below `overload 0.6`; life fade from **3.6** s; full reset **4.20** s. Reduced motion: scale orbit motion **0.45×**.

## Lite tier (`width < 800`)

- **Props kept / dropped:** 4× `crate-inst`, 2× `crate-proxy`, no static `paper-inst` / rope. Peripheral workshop anchors must still read.
- **Dynamic papers:** **dropped** — MANIFEST 64-count is full tier only; lite relies on static clutter + mist/smoke lite layers.
- **Shell:** center window with restored spill curve (55–70% window light band).
- **Coil plan:** smoke 2 layers; no `ElectrostaticPapers` group visible.
- **Map tier:** `RoomEnvironment`; lower `envMapIntensity` cap to keep paper albedo legible when full tier lands.

## Risks

- **Performance:** 64 dynamic `InstancedMesh` matrices per frame + smoke layers — env must not add per-paper logic; `frustumCulled = false` on papers is coil concern.
- **Frustum (VOID Z≈6.9, shake):** paper vortex can occlude windows — acceptance requires peripheral anchors readable; tune orbit outer radius cap **1.95** before env window relocation.
- **Depth sorting:** `depthWrite: false` on flying papers risks z-fighting with static `paper-inst` — offset static piles to crate tops only (existing indices).
- **Spawn threshold drift:** code `0.42` vs MANIFEST `0.6` — fix on coil track to avoid early paper spawn during step-05 band.
- **Handoff boundary:** papers must finish fade before white flash (`WHITE_SCREEN_FLASH_AT` 4.35 s) — env fog/background must not pre-empt DOM handoff.

## Out of scope (coil)

Coil body, bands, torus, rupture, railing mesh, arc mix, copper heat — coil track only. Dynamic paper motion, mist column density, and storm bloom are planned above but implemented outside `Workshop*` modules.
