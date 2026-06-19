# DESIGN-05 — Overload storm surround

**Agent:** DESIGNER-05  
**Input:** [DESCRIBE-05](./DESCRIBE-05-overload-storm.md)  
**MANIFEST:** `step-05` — `overload`  
**Scope:** ENV implementation + **plan-only** notes for coil-coupled VFX (smoke, strikes, storm column). No coil geometry, copper bands, torus, or railing mesh changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Walls / ceiling / beams | `WorkshopShell.ts` | Existing shell unchanged. Smoke peak must leave beam silhouettes + both window arches readable through haze — verify beam `envMapIntensity` 0.36 catches storm spill only at edges; no new geometry. |
| Windows (dark cool anchors) | `WorkshopShell.ts` | **ENV delta:** drive `window-emissive` toward near-black cool (`#0e1218`–`#1a2030`) when `scroll.overload > 0.35 && scroll.bright < 0.52`. Suppress `shaft-godray` opacity toward **0.04–0.06** in same band. Windows are silhouette anchors, not active fill at smoke peak. |
| Room depth / back wall | `WorkshopShell.ts` + `Stage.ts` | Depth via smoke falloff (coil plan) + existing fog. **ENV delta:** raise `scene.fog.density` during overload band (`scroll.overload > 0.12`, `bright < 0.55`) to `FOG_BASE_DENSITY + overloadVisual × 0.018` (cap ~0.064 full). Fog color stays `FOG_WORKSHOP` family — **no violet** wash. |
| Floor slabs + platform dais | `WorkshopFloor.ts` + `workshopMaterials.ts` | Floor shader unchanged. Cool breathe wash on lit patches comes from coil-coupled `breathe` `PointLight` in `Stage.ts` (plan-only tuning below). Platform ring read via existing `platformMask` + step shadow. |
| Perimeter clutter (static) | `WorkshopProps.ts` | Keep `crate-inst`, `crate-proxy`, `paper-inst` (3), `rope-floor-0`. No new props this frame. DESCRIBE bench/brass/pipe scatter gaps remain proxy + crate stand-ins. |
| Window spill lighting | `WorkshopLighting.ts` | **ENV delta:** scale window `DirectionalLight` + `PointLight` by `(1 - overloadSuppress)` where `overloadSuppress = smoothstep(0.25, 0.65, scroll.overload) × (1 - scroll.bright × 0.7)`. Prop rim already fades via `propRimFade` — hold at **0** through step-05 band. |
| Grid / ring / breathe (overload) | `Stage.ts` + `groundVisualPolicy.ts` | Existing overload envelope (`GRID_MIX_OVERLOAD_START` 0.12). Breathe intensity + cool floor pool color lerp — **plan-only** retune (coil-coupled, lives in `Stage.ts`). Grid mix capped `0.38`; must not wash wood/stone floor at peak. |
| Thick layered smoke + sparks | `OverloadSmoke.ts` (coil) | **Plan only** — see [Plan only (coil-coupled)](#plan-only-coil-coupled). |
| Orange floor strike pools | `StrikeEventBuffer` + `OverloadLightning.ts` (coil) | **Plan only** — localized `#ff9a40` pools at `FLOOR_SURFACE_Y`, not ambient wash. |
| Storm column fill | `TeslaCoil.ts` + bloom/composer | **Plan only** — omnidirectional cool white `#e4f2ff` / `#b8e8ff` area read; env surfaces receive spill only. |

## Prop catalog (implementation)

| ID | Geometry | Instancing | Material | Position band |
|----|----------|------------|----------|---------------|
| `crate-inst-00` … `crate-inst-11` | `BoxGeometry(0.6, 0.5, 0.6)` | `InstancedMesh` **12** (full) | `mat-crate-wood` `#5a4838` | Perimeter z **3.6–7.0**, scale **0.8–1.42** — hero silhouettes through smoke |
| `crate-inst-00` … `crate-inst-03` | same | **4** (lite) | `mat-crate-wood` | z **4.4–4.8** |
| `crate-proxy-00` … `crate-proxy-05` | `BoxGeometry(0.6, 0.5, 0.6)` | **6** `Mesh` (full) | `mat-proxy-crate` | Mid-depth z **1.4–2.2** — workbench stand-in band |
| `crate-proxy-00` … `crate-proxy-01` | same | **2** (lite) | `mat-proxy-crate` | z **4.2** |
| `paper-inst-00` … `paper-inst-02` | `BoxGeometry(0.35, 0.02, 0.45)` | **3** (full only) | `mat-paper` `#e8e4dc` | Static piles on crate indices **0, 8, 10** — not dynamic vortex |
| `rope-floor-0` | `TubeGeometry` r=0.025 | single (full) | `mat-rope` | Near `crate-inst-06` |
| *(gap)* workbenches, brass instruments, glass jars, pipe sections | — | not implemented | — | Crate stacks + proxy silhouettes satisfy DESCRIBE density until prop pass |

**VOID frustum guard (FOV 38→40 overload, camera ~(0, 1.03, 6.90)):** side gutter crates at |x| 5.8–6.2 remain atmosphere anchors; central smoke column must not erase window arches at x ±4.2.

## Material table

| Material key | Module | Base hex | Maps | envMapIntensity | Lite fallback |
|--------------|--------|----------|------|-----------------|---------------|
| `wood-wall` | `workshopMaterials.createWoodWallMaterial` | `#3a3028` (DESCRIBE `#2a2520`–`#3d3530`) | none | **0.36** | same |
| `beam-wood` | `createBeamMaterial` | `#44382e` emissive `#2a2218` @ 0.10 | none | **0.36** | edge highlight from storm spill only |
| `window-emissive` | `createWindowEmissiveMaterial` | idle `WINDOW_LIGHT` → peak **`#121820`** emissive @ **0.08–0.12** | opacity **0.92** | n/a | single window, same suppress curve |
| `shaft-godray` | `WorkshopShell` inline | `WINDOW_LIGHT` | opacity **0.04–0.06** at smoke peak | n/a | suppressed |
| `mat-crate-wood` | `WorkshopProps` | `#5a4838` (DESCRIBE `#4a3a2c`–`#5c4838`) | none | **0.42** | fewer instances |
| `mat-proxy-crate` | `WorkshopProps` | `#8a7058` | `flatShading` | **0.46** | same |
| `mat-paper` (static) | `WorkshopProps` | `#e8e4dc` emissive @ 0.04 | none | **0.34** | dropped lite |
| `floor-shader` | `createFloorMaterial` | dark stone `#1a1816`–`#2e2824` via shader multipliers | GLSL grain + slab | n/a | flat `WORKSHOP_STONE` |
| `smoke-volume` *(coil plan)* | `OverloadSmoke.ts` | `#c8d8e8`–`#e8f0ff` cool white | shader planes + shell | n/a | 2-layer lite |

**Color invariant:** cool ice-white atmospheric identity on walls/fog; warm wood/stone under cool spill — **no violet** overload tint on env surfaces.

## Lighting deltas (this frame)

| Light | Idle / signal | Overload storm (`sinceDet` **0.32–3.05**, smoke peak **1.5–3.0** s) |
|-------|---------------|----------------------------------------------------------------------|
| `window-dir-left/right` | 0.88 × flicker | **0.88 → 0.18** via `overloadSuppress`; storm-driven fill dominates |
| `window-point-left/right` | 0.52 | **0.52 → 0.14** same suppress |
| `window-emissive` (panes) | 0.66 × flicker | **0.66 → 0.10**; near-black glass read |
| `shaft-godray` | ~0.157 | **~0.05**; diffused particulate replaces shafts |
| `prop-rim-left/right` | fades with signal | **0** (existing `propRimFade`) |
| `prop-fill` | 0.18 × fade | **0** |
| `breathe` (floor pool) | 0 | **plan:** intensity `overloadVisual × 5.5` (full), color lerp `ACCENT_ARC → ACCENT_OVERLOAD` targeting `#b8e8ff→#e4f2ff` on floor patches |
| `stage-rim / stage-fill` | 0.58 / 0.48 | unchanged — global; storm read is local breathe + smoke |
| `scene.fog.density` | 0.039 idle | **0.046 + overloadVisual × 0.018** (cap ~0.064) |
| `scene.background` | idle lerp | `FOG_WORKSHOP → SCENE_BG` mix driven by signal/overload (existing `Stage.ts` non-idle path) |
| `strike-pool-lights` *(coil plan)* | off | localized `STRIKE_LIGHT` `#ff9a40` at `FLOOR_SURFACE_Y` via `StrikeEventBuffer` |

## Plan only (coil-coupled)

Items below satisfy DESCRIBE / MANIFEST acceptance but **must not land in `Workshop*` modules** — implement on coil / VFX track only.

| System | Owner module | Plan |
|--------|--------------|------|
| Thick layered smoke | `OverloadSmoke.ts` | Retint layers from current `#4a6080`–`#a8cce8` toward DESCRIBE `#c8d8e8`–`#e8f0ff`. Hold peak `sinceDet` **1.5–3.0** s per `SMOKE_PEAK_START/END`. 8 layers full / 2 lite. Origin at `COIL_CORE_Y`. Back wall + beams must remain silhouette-readable. |
| Suspended spark particulate | `OverloadLightning.ts` or dedicated burst pass | Fine spark points in smoke volume — not env geometry. Aggregate count; no per-frame row logs. |
| Orange floor strike pools | `StrikeEventBuffer` + strike channel bolts | Localized emissive pools at `FLOOR_Y ≈ -0.85` / `FLOOR_SURFACE_Y`; `#ff9a40` family. Not global color grade. Lite tier: DOM/canvas probe only if PointLights skipped. |
| Storm column area light | `Stage.ts` `breathe` + composer bloom | Cool white omnidirectional wash; MANIFEST bloom **2.2–2.4**; floor breathe `#b8e8ff→#e4f2ff`. Cap so `columnWhiteRatio ≤ 0.40` at `sinceDet ≈ 2.5` s. |
| Overload slots / arcs | `OverloadLightning.ts` | 96 full / 48 lite slots; omnidirectional storm — env does not author arc geometry. |

**Timeline anchors (`detonationTiming.ts`):** `OVERLOAD_SPIKE_END` 0.32 s; smoke ramp from 0.75 s; peak hold ends 3.0 s; fade starts 3.4 s.

## Lite tier (`width < 800`)

- **Props kept / dropped:** 4× `crate-inst`, 2× `crate-proxy`. Drop static `paper-inst`, `rope-floor-0`. Peripheral clutter density acceptable at reduced count if silhouettes survive smoke.
- **Shell:** single center window — apply same overload suppress curve; one shaft plane.
- **Lighting:** window base **0.32** × liteScale; prop rim **0** in overload band.
- **Coil plan:** smoke **2** layers; overload slots **48**; strike pools probe-gated per MANIFEST.
- **Map tier:** `RoomEnvironment` only; `envMapIntensity` cap **0.60** — watch metal specular cross-talk with storm bloom (coil track).

## Risks

- **Performance:** smoke 8 shader layers + 96 bolt slots + strike buffer circles — env tick must stay O(1); no per-prop overload loops in `WorkshopProps`.
- **Frustum (VOID Z≈6.9 FOV 38–40):** smoke column can swallow window arches if opacity too high — gate shell visibility via silhouette probe on beam + window frame contrast.
- **Color:** current smoke tint skews blue-gray (`#6a88b8`); DESCRIBE wants ice-white peak — retint is coil-only but env fog must not add competing violet/cyan grade.
- **Composition:** DESCRIBE workbench runs absent — mid-depth read depends on `crate-proxy` band; ship when proxies + rear crates survive smoke, not when full catalog lands.
- **Coil coupling:** `breathe` and `groundVisualPolicy` live in `Stage.ts` — coordinate retune with coil bloom profile to avoid burying smoke/strikes.

## Out of scope (coil)

Coil body, bands, torus, rupture sequence, railing mesh, arc targeting, copper heat — coil track only. This design authors env shell/prop/light deltas and plans coil-coupled atmosphere without editing `TeslaCoil` geometry.
