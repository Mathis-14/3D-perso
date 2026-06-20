# DESIGN-01 — Idle lab surround

**Agent:** DESIGNER-01  
**Input:** [DESCRIBE-01](./DESCRIBE-01-idle-lab.md)  
**MANIFEST:** `step-01` — `intro`  
**Scope:** ENV ONLY — no coil geometry, copper bands, torus, or railing mesh changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Walls / ceiling / beams | `WorkshopShell.ts` | `PlaneGeometry` back + side walls (`wood-wall`); four `BoxGeometry` cross-beams (`beam-*`). Ceiling joists implied by beam grid + fog occlusion — no separate ceiling mesh. |
| Windows + god-ray shafts | `WorkshopShell.ts` | `addFramedWindow()` per aperture: frame box, 6 emissive panes (3×2 mullion grid), h/v mullions. `MeshBasicMaterial` shaft planes behind panes for volumetric read. `tickWindowIntensity` holds idle emissive + shaft opacity. |
| Room depth / back wall | `WorkshopShell.ts` + `Stage.ts` | `BACK_WALL_Z = -10`, `ROOM_DEPTH = 20`, `ROOM_HEIGHT = 10`. `FogExp2` (`FOG_BASE_DENSITY` 0.046 full / 0.038 lite, idle ×0.85) + `FOG_WORKSHOP` crush rear third. Idle background lerp `FOG_WORKSHOP → WINDOW_LIGHT @ 0.12`. |
| Floor slabs + platform dais | `WorkshopFloor.ts` + `workshopMaterials.ts` | `PlaneGeometry` 40×40 at `FLOOR_SURFACE_Y`. Full tier: custom floor shader (`wood` center / `stone` perimeter via `PLATFORM_CLEAR_RADIUS`). Lite: flat `WORKSHOP_STONE` `MeshStandardMaterial`. |
| Perimeter clutter | `WorkshopProps.ts` | Hero `crate-inst` `InstancedMesh` (12 full / 4 lite). Mid-depth silhouettes `crate-proxy` (6 full / 2 lite). `paper-inst` (3) + `rope-floor-0` full only. |
| Window spill lighting | `WorkshopLighting.ts` | Per-window `DirectionalLight` + `PointLight` at pane positions. Prop rim `PointLight` pair + `propFill` directional for bench-zone warmth at idle. |
| Scene IBL + ambient fill | `Stage.ts` + `createStageEnvironment.ts` | `scene.environment` HDR PMREM (full) or `RoomEnvironment` (lite). Stage-level `AmbientLight` 0.088, rim 0.58, fill 0.48 — not workshop-group children but env acceptance drivers. |
| Grid / ring / breathe (idle) | `Stage.ts` + `groundVisualPolicy.ts` | `computeGroundVisualState` returns all zeros below overload band — grid mix, ring signal, breathe intensity stay off at idle. Matches DESCRIBE “no neon grid at idle”. |

## Prop catalog (implementation)

| ID | Geometry | Instancing | Material | Position band |
|----|----------|------------|----------|---------------|
| `crate-inst-00` … `crate-inst-11` | `BoxGeometry(0.6, 0.5, 0.6)` | `InstancedMesh` count **12** (full) | `mat-crate-wood` | FL/FR perimeter: x ±3.2–6.2, z **3.6–7.0**, scale **0.8–1.42**, rotY varied |
| `crate-inst-00` … `crate-inst-03` | same | `InstancedMesh` count **4** (lite) | `mat-crate-wood` | x ±3.2–3.8, z **4.4–4.8**, scale **1.15–1.18** |
| `crate-proxy-00` … `crate-proxy-05` | `BoxGeometry(0.6, 0.5, 0.6)` clone | **6** individual `Mesh` (full) | `mat-proxy-crate` | Mid-depth silhouettes: x ±3.2–4.4, z **1.4–2.2**, non-uniform scale, `flatShading` |
| `crate-proxy-00` … `crate-proxy-01` | same | **2** `Mesh` (lite) | `mat-proxy-crate` | x ±3.8, z **4.2**, scale **1.25** |
| `paper-inst-00` … `paper-inst-02` | `BoxGeometry(0.35, 0.02, 0.45)` | `InstancedMesh` count **3** (full only) | `mat-paper` | Stacked on `crate-inst` indices **0, 8, 10** (+0.02 Y above crate top) |
| `rope-floor-0` | `TubeGeometry` (CatmullRomCurve3, r=0.025) | single `Mesh` (full only) | `mat-rope` | Anchored near `crate-inst-06` (x −5.8, z 6.4), floor coil on ground |
| *(gap)* `bench-left`, `brass-horn`, `pulley-upper`, `plumb-bob` | — | not implemented | — | DESCRIBE catalog items; `crate-proxy` + rim lights stand in until prop pass |

**VOID frustum guard (FOV 36, camera Z 7.2):** hero crates at z **3.6–4.1** with scale **1.40–1.42**; proxies at z **1.4–2.2**, |x| **3.2–4.4**. Do not place readable props at |x|>5 @ z>3 — off-frustum at idle preset.

## Material table

| Material key | Module | Base hex | Maps | envMapIntensity | Lite fallback |
|--------------|--------|----------|------|-----------------|---------------|
| `wood-wall` | `workshopMaterials.createWoodWallMaterial` | `#3a3028` | none (procedural color) | **0.36** | same |
| `beam-wood` | `workshopMaterials.createBeamMaterial` | `#44382e` emissive `#2a2218` @ 0.10 | none | **0.36** | same |
| `mullion-stone` | `workshopMaterials.createMullionMaterial` | `WORKSHOP_STONE` `#3a3228` | none | implicit 1.0 | same |
| `window-frame` | `workshopMaterials.createWindowFrameMaterial` | `WORKSHOP_WOOD` `#2c241c` | none | implicit 1.0 | same |
| `window-emissive` | `workshopMaterials.createWindowEmissiveMaterial` | `WINDOW_LIGHT` `#9eb8d4` | emissive pane, opacity **0.92**, roughness **0.35** | n/a (emissive) | single center window |
| `shaft-godray` | `WorkshopShell` inline `MeshBasicMaterial` | `WINDOW_LIGHT` | transparent plane, opacity **0.17** base | n/a | one shaft |
| `mat-crate-wood` | `WorkshopProps.createCrateMaterial` | `#5a4838` emissive `#1a1410` @ 0.08 | none | **0.42** | same material, fewer instances |
| `mat-proxy-crate` | `WorkshopProps.createProxyCrateMaterial` | `#8a7058` emissive `#2a2218` @ 0.14 | `flatShading` | **0.46** | same |
| `mat-paper` | `WorkshopProps.createPaperMaterial` | `#e8e4dc` emissive @ 0.04 | none | **0.34** | dropped (full only) |
| `mat-rope` | `WorkshopProps.createRopeMaterial` | `#4a3c2e` | none | 0 (default) | dropped |
| `floor-shader` | `workshopMaterials.createFloorMaterial` | wood `WORKSHOP_WOOD` / stone `WORKSHOP_STONE` | GLSL grain + slab hash, `slabSize` 8.0 | n/a | `MeshStandardMaterial` `WORKSHOP_STONE` roughness 0.88 |

**DESCRIBE color alignment (idle targets):** shadow family `#2a3548` via fog + wall values; window spill `#6a8aaa`–`#9eb8d4` via `WINDOW_LIGHT`; wood `#1e1814`–`#3a2e24` via crate/wall stack; stone floor `#12141a`–`#252830` via floor shader darkening multipliers.

## Lighting deltas (this frame)

| Light | Idle (`scroll.signal < 0.05`) | Notes |
|-------|----------------------------------|-------|
| `window-dir-left/right` | intensity **0.88** × flicker (0.92–1.0) | `WorkshopLighting`, positions (±4.2, `WINDOW_Y`, `BACK_WALL_Z - 1.5`) |
| `window-point-left/right` | intensity **0.52**, range **16** | Behind panes at `BACK_WALL_Z + 0.8` |
| `prop-rim-left/right` | **0.38 / 0.32**, range **5.5** | `PRACTICAL_WARM` — full idle warmth on proxy faces |
| `prop-fill` | **0.18** | `DirectionalLight` from (−2.0, 2.4, 5.5) |
| `window-emissive` (all panes) | `emissiveIntensity` **0.66** × flicker | `WorkshopShell.tickWindowIntensity`, `windowBoost = 0` |
| `shaft-godray` | opacity **~0.157** (0.17 × fog coupling) | Static haze shafts; no signal ramp |
| `stage-ambient` | **0.088** | `Stage.ts` `AMBIENT_LIGHT` |
| `stage-rim` | **0.58** | `RIM_LIGHT` `(3.4, 2.2, −2.6)` |
| `stage-fill` | **0.48** | `PRACTICAL_WARM` `(−2.6, 2.0, 2.8)` |
| `breathe` (floor pool) | **0** | `groundVisualPolicy` — overload-only |
| `scene.fog.density` | `FOG_BASE_DENSITY × 0.85` → **0.039** full | Idle fog color: `SCENE_BG → WINDOW_LIGHT @ 0.30` |
| `scene.background` | `FOG_WORKSHOP → WINDOW_LIGHT @ 0.12` | Cool dormant identity |
| `scene.environmentIntensity` | **0.56** HDR / **0.60** lite room | `createStageEnvironment.ts` |

## Lite tier (`width < 800`)

- **Props kept / dropped:** 4× `crate-inst`, 2× `crate-proxy`. Drop `paper-inst`, `rope-floor-0`, rear-corner hero crates (z 7.0 band).
- **Shell:** single `window-center` (width ×1.15), no side walls — back wall + beams only.
- **Lighting:** window directional **0.32** base (× liteScale 0.65); one prop rim **0.28**; one window point light.
- **Map tier:** `RoomEnvironment` PMREM only — no HDR fetch. Floor flat stone material (no shader).

## Risks

- **Performance:** 12 instanced crates + 6 proxy meshes + 6 window panes ×2 windows is light; rope `TubeGeometry` is the only non-instanced curve — keep count at 1. Shaft planes are `depthWrite: false` — watch overdraw with fog.
- **Frustum (VOID Z=7.2 FOV 36):** Perimeter crates at z 6.4–7.0 are atmosphere anchors — verify silhouette probe (`propPeaks.total ≥ 2`) still passes; they may read as edge stacks not hero props. Proxy band z 1.4–2.2 is the primary mid-depth read.
- **Composition gap:** DESCRIBE side-wall windows vs implementation back-wall apertures at x ±4.2 — acceptable if enclosure + cool rectangles read; relocation is a shell-only follow-up.
- **Missing DESCRIBE props:** benches, brass horn, pulley, plumb bob — proxy crates + warm rim are interim; do not block idle ship on full catalog.

## Out of scope (coil)

Coil body, bands, torus, arcs, copper heat, pedestal mesh — coil track only. Platform dais albedo comes from floor shader `platformMask`; no coil material edits in this design.
