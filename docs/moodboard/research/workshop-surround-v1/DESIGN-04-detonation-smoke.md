# DESIGN-04 — Detonation smoke

**Agent:** DESIGNER-04  
**Input:** [DESCRIBE-04](./DESCRIBE-04-detonation-smoke.md)  
**MANIFEST:** `step-04` — `explosion`  
**Scope:** ENV ONLY — no coil geometry, copper bands, torus, railing mesh, or arc bolt changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Workshop shell (walls / beams) | `WorkshopShell.ts` | Geometry unchanged. Smoke **occludes** shell visually via overdraw from `OverloadSmoke` layers — posts/rafters remain dark anchors; near faces pick up diffused cool highlights through haze. Window panes stay emissive (`tickWindowIntensity` still driven by `scroll.signal`, not `explosion`). |
| Windows through smoke | `WorkshopShell.ts` | Rear apertures at x **±4.2** (full): emissive panes + shafts must stay identifiable — smoke thins toward ceiling line in ref; implementation relies on pane emissive **above** smoke `renderOrder` **3–4** and shaft `depthWrite: false`. |
| Room depth / aerial perspective | `WorkshopShell.ts` + `Stage.ts` + `OverloadSmoke.ts` | DESCRIBE depth collapse from smoke density — `OverloadSmoke` plane stack + `CylinderGeometry` shell (`BackSide`, `NormalBlending`) fill central volume. Scene `FogExp2` does **not** yet ramp on `scroll.explosion` (GAP) — depth loss is smoke-mesh-driven, not fog-density-driven. |
| Floor stone (outer) | `WorkshopFloor.ts` + `workshopMaterials.ts` | Dark stone perimeter via floor shader / lite `WORKSHOP_STONE`. Spark **contact** highlights are separate meshes in `StrikeEventBuffer.ts` at `FLOOR_SURFACE_Y` — not floor-shader emissive. |
| Platform dais + rim | `workshopMaterials.ts` | Platform mask + edge AO survive burst; DESCRIBE softer rim from smoke scatter — no env uniform for smoke softening (visual only via smoke overlay). |
| Foreground crates / papers | `WorkshopProps.ts` | Same instances; read as silhouettes + cool rim lights (`#7090b0` family) through haze gaps. Papers high albedo punch through (`mat-paper` `#e8e4dc`). |
| Midground benches / shelves | `WorkshopProps.ts` | `crate-proxy` silhouette-first at z **1.4–2.2**; faint edge from window bounce. |
| **Smoke volume (atmospheric)** | `OverloadSmoke.ts` | **Primary step-04 env-atmosphere module.** `createOverloadSmoke({ lite })`: **8** plane layers (lite **2**), open cylinder shell. Colors: `#4a6080` → `#6a88b8` → `#a8cce8`. Peak shell opacity **0.68** full / **0.58** lite; plane peaks **0.28–0.62**. `fire(origin)` on detonation; `tick(age, bright, sceneDissolved)` envelope from `detonationTiming.ts`. |
| **Spark floor pools** | `StrikeEventBuffer.ts` | **Env floor interaction** (not coil mesh). `CircleGeometry` pools at `FLOOR_SURFACE_Y` (`FLOOR_Y + 0.01` ≈ **-0.84**). Colors `STRIKE_GLOW` `#ff8c2a` / `STRIKE_CORE` `#fff0d8`; `renderOrder` **22**; capacity **16** full / **8** lite. `biasStrikeToRailingPeriphery` places pools at platform perimeter — warm localized accents, not global grade. |
| Window spill (subordinate) | `WorkshopLighting.ts` | Unchanged explosion hook — still `windowBoost = max(signal, manualCharge × 0.6)`. At detonation, `signal` ≈ **1**; windows provide faint cool fill into shadow pockets. |
| Scene fog / background | `Stage.ts` | `explosionVisual = scroll.explosion × (1 - scroll.bright)` drives `backdropArc` only today. **No** `scene.fog.density` explosion ramp — DESCRIBE soft shadow diffusion partially unmet at env-fog layer (GAP). |
| Camera kickback (env framing) | `Camera.ts` (read-only) | Explosion lerps Z toward **6.85**; shake mult **0.85** — acceptance screenshots at `detonation_age_s` **[0, 1.35]** must use post-detonation scroll. |
| Grid / ring / breathe | `groundVisualPolicy.ts` + `Stage.ts` | Still overload-gated — **off** during early detonation smoke onset (`explosion` band, pre-overload). Matches DESCRIBE: no neon grid wash on stone floor. |

## Prop catalog (implementation)

Same static meshes as step-01 — explosion phase adds **atmospheric overlays** and **floor strike pools**, not new prop geometry.

| ID | Detonation-phase behavior | Driven by |
|----|--------------------------|-----------|
| `crate-inst-*` | Partially veiled; top edges cool rim `#7090b0` | smoke occlusion + window lights |
| `crate-proxy-*` | Silhouette-first midground rows | smoke + low fill |
| `paper-inst-*` | Bright flat white through haze | high albedo `mat-paper` |
| `rope-floor-0` | Low-key mass; strand catch through haze gaps | smoke layer gaps |
| `window-emissive-*` | Faint blue-gray rectangles through smoke | emissive intensity ~**1.0** at signal peak |
| `shaft-godray-*` | Diffused scatter read | smoke overdraw softens shafts |
| `smoke-shell-0` | Backlit column wrapper | `OverloadSmoke` cylinder shell |
| `smoke-plane-00` … `07` | Volumetric glow layers | `OverloadSmoke` plane stack |
| `strike-pool-00` … `15` | Orange-yellow floor embers at dais perimeter | `StrikeEventBuffer` slots |
| *(gap)* `brass-instruments` | elongated specular of burst | unmodeled — mullion/crate env response only |

## Material table

| Material key | Module | Base hex (DESCRIBE) | Detonation response | envMapIntensity | Lite fallback |
|--------------|--------|---------------------|---------------------|-----------------|---------------|
| `floor-shader` (outer) | `workshopMaterials` | `#141210`–`#222018` | dark base; spark pools additive on top | n/a | flat stone |
| `floor-shader` (platform) | `workshopMaterials` | `#283038` → `#a0c0e0` hot center | cool fill under smoke; rim speckle from strike pools | n/a | flat stone |
| `mat-crate-wood` | `WorkshopProps` | `#2a2018` shadow; rims `#7090b0` | silhouette + rim | **0.42** | same |
| `mat-paper` | `WorkshopProps` | `#f0ece4` → `#ffffff` | punches through haze | **0.34** | dropped |
| `mat-rope` | `WorkshopProps` | low-key fiber | occasional strand catch | 0 | dropped |
| `wood-wall` | `workshopMaterials` | `#100e0c`; smoke-lit `#283038` | low energy; texture near core only | **0.36** | same |
| `window-emissive` | `workshopMaterials` | cool subordinate `#6a7a88` | must remain legible through smoke | emissive | single window |
| `smoke-shell` | `OverloadSmoke.ts` | `#304050`–`#80a0c0` lit core | alpha **0–0.68** envelope; `NormalBlending` `BackSide` | n/a | peak **0.58** |
| `smoke-plane-*` | `OverloadSmoke.ts` | `#6a88b8` / `#a8cce8` | alpha **0.25–0.55** band per DESCRIBE; `NormalBlending` | n/a | 2 layers, ×**1.08** opacity |
| `strike-pool` | `StrikeEventBuffer.ts` | `#c87820`–`#f0c040` localized | `STRIKE_GLOW`/`STRIKE_CORE` ×**6.2** toneMapped false; additive | n/a | ×**1.12** opacity boost |

**Smoke timing** (`detonationTiming.ts`): ramp **0.75s** → peak hold **1.5–3.0s** → fade **3.4–4.05s**. MANIFEST `detonation_age_s` **[0, 1.35]** samples onset through early peak.

## Lighting deltas (this frame)

| Light / uniform | Reveal (`step-03`) | Detonation (`scroll.explosion → 1`, `sinceDet` **0–1.35s**) |
|-----------------|-------------------|--------------------------------------------------------------|
| `window-dir-left/right` | ~**1.0** at signal peak | unchanged (signal ≈ **1**) |
| `window-point-left/right` | ~**0.64** | unchanged |
| `prop-rim-left/right` | **0** | **0** |
| `window-emissive` | ~**1.0** | ~**1.0** × flicker |
| `stage-rim` / `stage-fill` | static | static |
| `breathe` | **0** | **0** until overload band |
| `scene.fog.density` | **0.046 + signal × 0.03** | **same** — no explosion delta (GAP) |
| `scene.fog.color` | cool `FOG_WORKSHOP` mix | unchanged |
| `backdrop-arc` | low additive fringe | `explosionVisual` raises opacity — fringe only |
| `smoke-shell uOpacity` | **0** | **0 → 0.68** per age envelope |
| `smoke-plane uOpacity` | **0** | layer-staggered **0.28–0.62** peak |
| `strike-pool opacity` | **0** | **2+** active slots at floor when strikes fire |

**Color contract (MANIFEST):** dominant cool cyan-blue → white through smoke; warm tone **only** in `strike-pool` meshes at `FLOOR_SURFACE_Y` — never global orange fog grade.

## Lite tier (`width < 800`)

- **Props kept / dropped:** same lite inventory — 4 crates, 2 proxies; no paper/rope.
- **Smoke:** **2** plane layers + shell; shell peak **0.58**; plane opacity ×**1.08**; reduced layer count lowers volumetric read — accept thinner column.
- **Strikes:** **8** pool slots; `LITE_STRIKE_OPACITY_BOOST` **1.12** for floor legibility.
- **Shell:** single window — rear framing anchor still required through haze.
- **Map tier:** `RoomEnvironment` — weaker metal specular streaks through smoke.

## Risks

- **Performance:** `OverloadSmoke` adds **9** transparent meshes (8 planes + shell) full tier — watch overdraw with window shafts + fog. Lite tier acceptable.
- **Frustum (VOID Z=7.2 FOV 36):** Camera kickback Z **6.85** — foreground crates must remain framing anchors under smoke; verify `propPeaks.total ≥ 2` with smoke at `sinceDet ≈ 1.0s`.
- **Smoke onset timing GAP:** `SMOKE_RAMP_START = 0.75s` — MANIFEST early detonation frames **0–0.75s** may show little smoke; align capture age or retune ramp for step-04 onset read.
- **Fog explosion GAP:** `Stage.ts` fog ignores `scroll.explosion` — DESCRIBE soft shadow diffusion relies entirely on smoke meshes; optional `fog.density += explosionVisual × k` in env pass.
- **Window/smoke ordering:** Panes must win legibility contest vs smoke alpha — may need emissive boost or smoke `depthWrite` tuning near `BACK_WALL_Z`.
- **Strike pool count:** MANIFEST requires **2+** orange pools — depends on strike event rate from bolt batch (coil-adjacent); env acceptance should probe `StrikeEventBuffer` active slots, not coil geometry.
- **Bloom coupling:** Smoke legibility tied to `bloomConstants.ts` hold — `OverloadSmoke` `renderOrder` **3–4** vs strikes **22**; do not regress column whiteout metrics.

## Out of scope (coil)

Coil body, bands, torus, railing strike proxy mesh, arc geometry, copper heat, `ExplosionVfx` debris/lightning — coil track. `OverloadSmoke.fire(origin)` and `StrikeEventBuffer.push` are invoked from coil tick but are **atmospheric/floor-response** modules mapped here for env acceptance.
