# DESIGN-LOCK — Workshop Surround Env v1

**Source of truth:** `docs/moodboard/MANIFEST.json` env acceptance rows + `stageConstants.ts` + DESIGN-01..03  
**Program:** [MASTER-PLAN.md](./MASTER-PLAN.md) Option B — ship `step-01` + `step-03`; steps 04–06 plan-only  
**Coil lock:** [DESIGN-LOCK.md](../coil-realism-v1/DESIGN-LOCK.md) — env program must not violate coil frozen anchors

## Frozen geometry & layout

| Constant | Value | Module |
|----------|-------|--------|
| `FLOOR_Y` | **-0.85** | MANIFEST `cross_cutting` |
| `FLOOR_SURFACE_Y` | **-0.84** (`FLOOR_Y + 0.01`) | `stageConstants.ts` |
| `ROOM_WIDTH` | **24** | `stageConstants.ts` |
| `ROOM_DEPTH` | **20** | `stageConstants.ts` |
| `ROOM_HEIGHT` | **10** | `stageConstants.ts` |
| `BACK_WALL_Z` | **-10** | `stageConstants.ts` |
| `SIDE_WALL_X` | **12** | `stageConstants.ts` |
| `PLATFORM_CLEAR_RADIUS` | **1.35** | `stageConstants.ts` |
| `FLOOR_PLANE_W` × `FLOOR_PLANE_D` | **40 × 40** | `stageConstants.ts` |
| `WINDOW_Y` | **3.2** | `stageConstants.ts` |
| `WINDOW_WIDTH` × `WINDOW_HEIGHT` | **4.0 × 3.0** | `stageConstants.ts` |
| Window aperture X (full) | **±4.2** | `WorkshopShell.ts` |
| Beam Y | `ROOM_HEIGHT - 1.35` = **8.65** | `WorkshopShell.ts` |
| `beamY` grid | 4 cross-beams | `WorkshopShell.ts` |

### Frozen prop layout bands

| Band | x | z | scale | Tier |
|------|---|---|-------|------|
| Hero `crate-inst` | ±3.2–6.2 | **3.6–7.0** | **0.8–1.42** | full 12 / lite 4 |
| Mid `crate-proxy` | ±3.2–4.4 | **1.4–2.2** | non-uniform | full 6 / lite 2 |
| `paper-inst` crate indices | — | on crates **0, 8, 10** | — | full only |
| `rope-floor-0` anchor | **−5.8** | **6.4** | tube r **0.025** | full only |
| VOID frustum guard | \|x\| ≤ **5.0** @ z > **3** | camera Z **7.2** FOV **36** | — | capture rule |

**v3 frustum fix is frozen** — do not move hero crates to z > 4.2 @ \|x\| > 5 without capture proof.

## Frozen atmosphere & palette

| Token | Hex / value | Usage |
|-------|-------------|-------|
| `SCENE_BG` | `#0a0c14` | Fog lerp target, background |
| `FOG_WORKSHOP` | `#1a2230` | Idle/workshop fog family |
| `WINDOW_LIGHT` | `#9eb8d4` | Panes, shafts, window lights |
| `WORKSHOP_WOOD` | `#2c241c` | Frames, floor wood branch |
| `WORKSHOP_STONE` | `#3a3228` | Mullions, floor stone |
| `PRACTICAL_WARM` | `#d4c4a8` | Prop rim (idle only) |
| `ACCENT_ARC` | `#5a88b8` | Platform spill stand-in (phase-tint) |
| `FOG_BASE_DENSITY` | **0.046** (lite **0.038**) | `stageConstants.ts` |
| `FOG_SIGNAL_RAMP` | **0.03** | signal-phase density |
| Idle fog multiplier | **×0.85** | `Stage.ts` |
| `scene.environmentIntensity` | **0.56** full / **0.60** lite | `createStageEnvironment.ts` |

### Frozen material parameters (idle)

| Material key | Base hex | envMapIntensity | emissive @ idle |
|--------------|----------|-----------------|-----------------|
| `wood-wall` | `#3a3028` | **0.36** | — |
| `beam-wood` | `#44382e` | **0.36** | `#2a2218` @ **0.10** |
| `window-emissive` | `WINDOW_LIGHT` | n/a | **0.66** × flicker |
| `shaft-godray` | `WINDOW_LIGHT` | n/a | opacity **~0.17** |
| `mat-crate-wood` | `#5a4838` | **0.42** | `#1a1410` @ **0.08** |
| `mat-proxy-crate` | `#8a7058` | **0.46** | `#2a2218` @ **0.14** |
| `mat-paper` | `#e8e4dc` | **0.34** | @ **0.04** |
| `mat-rope` | `#4a3c2e` | **0** | — |
| `mullion-stone` | `WORKSHOP_STONE` | implicit **1.0** | metalness **0.65** |

### Frozen lighting (idle, full tier)

| Light | Intensity | Position / notes |
|-------|-----------|------------------|
| `window-dir-left/right` | **0.88** × flicker | (±4.2, `WINDOW_Y`, `BACK_WALL_Z - 1.5`) |
| `window-point-left/right` | **0.52**, range **16** | x ±4.2, `BACK_WALL_Z + 0.8` |
| `prop-rim-left/right` | **0.38 / 0.32**, range **5.5** | `PRACTICAL_WARM` |
| `prop-fill` | **0.18** | from (−2.0, 2.4, 5.5) |
| `stage-ambient` | **0.088** | `Stage.ts` |
| `stage-rim` | **0.58** | `(3.4, 2.2, −2.6)` |
| `stage-fill` | **0.48** | `PRACTICAL_WARM` `(−2.6, 2.0, 2.8)` |
| `breathe` (floor pool) | **0** below overload | `groundVisualPolicy` — not env-edited in v1 |

### Frozen lite tier (`width < 800`)

- Props: **4** `crate-inst`, **2** `crate-proxy`; no `paper-inst`, `rope-floor-0`
- Shell: single `window-center` ×1.15 width; no side walls
- `liteScale` on workshop lights: **0.65**
- Map tier: `RoomEnvironment` only — no HDR fetch
- Floor: flat `WORKSHOP_STONE` — no floor shader

## Frozen policies

- **Architecture:** workshop factories under `src/three/scenes/environment/`; composed by `createWorkshopEnvironment.ts`; no React in three layer
- **Camera:** VOID preset `(0, 1.00, 7.20)` FOV **36** for step-01 capture — no `Camera.ts` edits in env PR
- **Bloom:** do not bundle composer retune in workshop-surround commits
- **Grid/ring/breathe:** `groundVisualPolicy` overload gating unchanged — env does not enable neon grid at idle
- **Color invariant:** dormant cool blue identity at idle/reveal; **no violet** overload wash on env surfaces
- **Warm strike color:** `STRIKE_*` palette is strike-localized only — never global fog grade

## Allowed modules (this program)

| Module | Allowed changes |
|--------|-----------------|
| `WorkshopShell.ts` | Window tick, shaft planes, beam/wall meshes |
| `WorkshopFloor.ts` | Plane geometry hold; dispose |
| `WorkshopProps.ts` | Layout, instancing, prop materials, horn/bench proxies |
| `WorkshopLighting.ts` | Window/prop light intensities, phase fades |
| `workshopMaterials.ts` | Materials, floor shader uniforms (`uSignal`, `uReveal`), map assignment |
| `createWorkshopEnvironment.ts` | Tick plumbing, uniform forwarding |
| `stageConstants.ts` | Layout/fog constants (no coil constants) |
| `palette.ts` | `WORKSHOP_*`, `WINDOW_LIGHT`, `FOG_WORKSHOP`, `PRACTICAL_WARM` only |
| `Stage.ts` | Idle/signal fog, background lerp, platform spill `PointLight` |
| `createStageEnvironment.ts` | `environmentIntensity` only |
| `detectSceneTier.ts` | Read-only |
| `public/textures/workshop/*` | New baked maps (PNG v1) |
| `src/three/AGENTS.md` | Document env conventions when they change |

### Read-only (reference in captures, no edits)

| Module | Reason |
|--------|--------|
| `Camera.ts` | Prior env PRs explicitly out of scope |
| `createComposer.ts`, `bloomConstants.ts` | Bloom coupling documented, not tuned |
| `groundVisualPolicy.ts` | Overload envelope — coil-coupled breathe/grid |
| `createHeroExperience.ts`, `Loop.ts` | Lifecycle — no env feature additions |

## Out of scope — coil & VFX (must NOT change)

| Path / symbol | Reason |
|---------------|--------|
| `src/three/scenes/coil/**` | Coil geometry, materials, railing factory |
| `src/three/scenes/TeslaCoil.ts` | Coil root |
| `teslaCoilConstants.ts` | Frozen coil layout |
| `teslaCoilMaterials.ts` | Coil PBR |
| `createCoilTorusDetail.ts` | Torus mesh |
| `createWorkshopRailing.ts` | Railing mesh (lives under coil/) |
| `createSecondaryBandRings.ts` | Copper bands |
| `OverloadSmoke.ts` | step-04+ plan-only |
| `StrikeEventBuffer.ts` | step-04+ plan-only |
| `ElectrostaticPapers.ts` | step-06 plan-only |
| `OverloadLightning.ts` | Bolt slots — coil track |
| `ExplosionVfx.ts` | Debris/lightning — coil track |
| `RibbonBoltBatch.ts` | Arc geometry |
| `LightningPool.ts` | Arc slots |
| `detonationTiming.ts` | Timing — read-only reference |

**Naming trap:** `createWorkshopRailing.ts` is **coil track**, not `WorkshopShell.ts`.

## Phase-tint allowances (commit 5 only)

These are the **only** signal/reveal deltas permitted beyond idle lock:

| Uniform / light | Range | Purpose |
|-----------------|-------|---------|
| `uSignal` (floor) | 0 → 1 with `scroll.signal` | Cool pool `#303848` at platform |
| `uReveal` (floor) | `manualCharge ∈ [0.5, 0.75]` | Radial hot center `#8aa8c8` |
| `windowBoost` cap | clamp above signal **0.5** | Subordinate windows at reveal |
| Platform spill `PointLight` | `ACCENT_ARC`, `signal × 0.85` max | Env-owned pool stand-in |
| `propRimFade` | `1 − signal/0.15` | Warm practicals off by signal 0.15 |
| Fog density (non-idle) | `FOG_BASE_DENSITY + signal × FOG_SIGNAL_RAMP` | step-02/03 depth |

No `uReveal` / spill light changes in commits 1–4.

## Acceptance screenshots (reference)

| Frame | MANIFEST path | Capture camera |
|-------|---------------|----------------|
| step-01 idle | `docs/moodboard/v1/step-01-intro-idle.jpg` | VOID `(0, 1.00, 7.20)` FOV **36** |
| step-03 reveal | `docs/moodboard/v1/step-03-reveal-railing.jpg` | `(0, 1.05, 6.40)` FOV **37**, clicks **6–9** |

## Baseline capture (current main)

- `docs/moodboard/baselines/workshop-env-v3/` — step-01 props PASS
- Probe: `propPeaks.total ≥ 2`, lower-third band Δ **0.28**
- Post-program target: `docs/moodboard/baselines/workshop-surround-v1/`

## Bump protocol

Any change to frozen constants requires **MANIFEST.json version bump + owner approval**.  
Adding steps 04–06 env implementation requires a **new program** — not silent scope expansion in v1.
