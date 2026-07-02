# AGENTS.md — src/three

## Normative + Living

This file is normative. The current implementation may not satisfy every rule
yet; new work must move this layer toward these practices, never imitate
existing code that violates them.

This is a living document. When an agent learns a durable Three.js lifecycle,
performance, shader, browser-driver, or VFX constraint, it updates this file.

Root `AGENTS.md` still applies here, including skills routing, testing,
logging, and git rules.

Vanilla Three.js layer. No react-three-fiber or other wrappers — preserve this
architecture unless a plan explicitly justifies another stack.

## Layer Discipline

`React hero events -> createHeroExperience/core loop -> Stage/TeslaCoil/VFX -> WebGL resources`

- Stop rule: if you feel the need to import React state/hooks, route metadata,
  or portfolio copy into `src/three`, stop and rethink the boundary before
  writing code.
- Split modules past roughly 400 lines, or when one function owns unrelated
  concerns such as geometry construction, event handling, shader code,
  postprocessing, and cleanup.
- No network calls inside RAF/tick paths. Future async asset or API work must
  be time-boxed, cancellable, and must not hold mutable render state open
  across the external call.

## Lifecycle Rules

- Why: React Strict Mode and route remounts make leaks show up quickly in this
  hero. Keep the renderer/composer/stage/loop lifecycle explicit.
  `createHeroExperience.ts` returns a cleanup function — every new resource
  must be covered by it.
- Always clean up: RAF loops, event listeners, geometry, materials, textures,
  composers/passes, and renderers. Disposal is a hard implementation habit
  here, not optional polish.
- Renderer pixel ratio is capped; current VFX has a mobile/lite tier and
  reduced-motion handling (`src/hooks/useReducedMotion.ts`). Consider both in
  visual work — verify and report tradeoffs rather than treating them as hard
  blockers on spectacle.

## React ↔ Three Contract

Why: the React and Three layers are intentionally decoupled. `src/three/core/Loop.ts`
and `ImmersiveLanding.tsx` communicate through `hero:*` browser events
(currently: `hero:charge`, `hero:detonate-requested`, `hero:detonated`,
`hero:flash-covering`, `hero:handoff-ready`, `hero:intro-killed-by-flash`,
`hero:ui-cover-ready`). Preserve these contracts unless a plan updates both
the React and Three sides together.

Use structured debug events for durable diagnostics, e.g. `hero_build_start`
and `hero_build_complete` with `duration_ms`. Do not log every frame, particle,
or bolt; aggregate counts.

## Coil Visual Spec (Moodboard)

Why: Three.js changes must align to tracked hero frames, not WIP JPGs.

- Target frames: `docs/moodboard/MANIFEST.json` — cite `step-01` … `step-07` in PRs.
- Sync timing constants with `frames[].detonation_age_s` (e.g. `detonationTiming.ts`).
- Shared geometry anchors: `cross_cutting` (`floor_y`, `torus_y`, radii).
- Handoff color contract: WebGL clear and DOM `handoffCover` both `#fffaf5` (`step-07`).
- Atmosphere hard cutoff ≤4.30s before DOM flash at 4.07s (`step-06` → `step-07`).
- **Floor vs grid:** Workshop wood/stone floor is always the dominant ground read.
  Neon grid `uGridMix` is driven only by post-detonation `scroll.overload` (step-05
  peak), capped subtle (~20% alpha). Never wire `manualCharge`, `signal`, or
  `explosion` into grid/ground-ring mix — see `groundVisualPolicy.ts`.

## Workshop floor shader (PR22)

Why: step-01 ref shows dark worn wood/stone — not beige tan or neon grid wash.

- Full-tier `createFloorMaterial` in `workshopMaterials.ts`: palette-darkened
  wood/stone, platform-edge AO (`uPlatformRadius`), multi-scale grain + dust
  speckle, radial vignette (`uFloorExtent`), sin/cos stone tile patches.
- Gate: `docs/moodboard/gaps/pr22.json` — `primary_gate` `step-01-floor`.

## Cinematic color / emissive policy (PR23)

Why: game-style emissive on metal reads neon; refs show light-driven brass/steel.

- All hero colors live in `palette.ts` — sampled from `public/new_gen/` per PR23 analysis.
- **Copper only** gets sustained Planckian emissive via `applyCopperHeat`.
- Platform/torus/railing/finial: **zero baseline emissive**; brief flash lerp on detonation/overload only.
- Strike orange stays in `StrikeEventBuffer` / strike bolt batch — never global accent.
- Analyzer outputs: `docs/moodboard/analysis/pr23/`.

## Workshop env readability (PR21 + workshop-env-v3)

Why: idle frame must read workshop volume (windows, beams, props), not black void.

- Fog: `FOG_BASE_DENSITY` **0.046** full / **0.038** lite; idle effective **×0.85** → **0.039**.
- `FOG_WORKSHOP` **`#1a2230`**; idle fog color lerp **`WINDOW_LIGHT` @ 0.30**; background idle lerp **0.12**.
- Shell: windows **4.0×3.0**, 3×2 mullion grid; window emissive base **0.66**; pane opacity **0.92**; light shafts opacity **0.17** (height ×0.68, Z +1.8); fog-coupled cap **0.18**.
- Walls/beams: **`MeshStandardMaterial`** walls `#3a3028`; beams `#44382e` emissive **`#2a2218` @ 0.10**; cross-section **0.38×0.28**.
- Lighting: window directionals **0.88** tick floor **≥0.78** (× flicker 0.92); point lights **0.52** range **16**; prop rim **`PRACTICAL_WARM` @ 0.28** at `(±3.4, 1.8, 4.0)`, range **6.0**, fade **`0.28 → 0`** by `signal 0.15`.
- Stage: ambient **0.088**, fill **0.48** at `(-2.6, 2.0, 2.8)`, rim **0.58**; IBL intensities → **IBL tier (hdr-pmrem-v1)** below.
- Floor shader: no `grainFine`; `grainMed` **4.2/3.6**; `slabSize` **8.0**; edge AO peak **0.30**.
- Props: hero instanced z **3.6–4.1**, scale **1.40–1.42**; proxy silhouettes at **z 1.4–2.2**, **|x| 3.2–4.4** (VOID FOV constraint — props at |x|>5 @ z>3 were off-frustum).
- Proxies (full): **6×** hard-edged boxes (`flatShading`, `#8a7058`); prop rim **0.38/0.32** @ `(±3.5, 1.8, 2.0)`; prop fill directional **0.18**.
- Ship gate: `docs/moodboard/baselines/workshop-env-v3/REPORT.md` — `propPeaks.total ≥ 2` via silhouette probe.

## Workshop surround realism (workshop-surround-v1)

Why: v3 fixed frustum-visible proxies but left flat tan boxes and emissive window panes; refs show dense Victorian lab clutter and frosted glass.

- **Coil no-touch rule:** zero edits under `src/three/scenes/coil/**` or `TeslaCoil.ts` for this program.
- Props: slatted foreground crates (`createSlattedCrate.ts`) at v3 z **1.4–2.2** band; `brass-horn-0` on crate index **1**; `bench-proxy-left` at **(−4.0, 1.6)**; papers **0/8/10**; dual ropes near crate indices **6/5**.
- Maps: `public/textures/workshop/wood-grain-{normal,ao,albedo}.png`, `stone-slab-*`; loader `createWorkshopSurfaceMaps.ts`; regenerate `node scripts/generate-workshop-surface-maps.mjs`.
- Capture gate: `window.__heroWorkshopMapsReady` (full tier async; lite sets true immediately).
- Shell: `createFrostedWindowMaterial` — emissive idle **0.66**, opacity **~0.58**, transmission **0.22**; shaft opacity **0.17**; `computeWindowBoost` caps boost at **0.5**.
- Phase tint: floor shader `uSignal` (`#303848`) + `uReveal` (`#8aa8c8`); platform spill `PointLight` `ACCENT_ARC` at `(0, 0.2, 0)`.
- Steps **04–06:** plan-only — `docs/moodboard/baselines/workshop-surround-v1/PLAN-step04..06.md`.
- Ship gate: `docs/moodboard/baselines/workshop-surround-v1/REPORT.md` — `propPeaks.total ≥ 2`, clutter σ ≥ **0.018**, owner step-01 + step-03 UI check.

## Workshop props v2 (workshop-props-v2)

Why: surround-v1 slatted crates still read as flat boxes vs `generated-image-1.jpg`; need merged geometry + iron bands + brick walls.

- **Coil no-touch rule:** same as surround-v1 — zero mesh/material edits under `TeslaCoil.ts` / coil geometry.
- Crates: `buildCrateModule.ts` — merged slats + iron bands; `WorkshopProps.ts` — 6 hero multi-material + 1 instanced depth row.
- Walls: back/side use `createBrickWallMaterial` + stone maps (beams keep wood maps).
- Clutter: floor paper drifts, crate-top papers, bench legs, 4 ropes, brass horn (positions from research brief).
- Removed: `createSlattedCrate.ts`.
- Ship gate: `docs/moodboard/baselines/workshop-props-v2/REPORT.md` — `propPeaks.total ≥ 2`, crate σ ≥ **0.035**, coil diff 0.

## Workshop realism v3 (workshop-realism-v3)

Why: PR #51 still fails owner image diff — horizontal crate stripes, empty platform void, clutter on wrong anchors.

- **Coil no-touch rule:** unchanged.
- Crates: vertical frame-and-panel slats, hero/depth/iron material split; iron **never** gets wood maps.
- Layout: 5 hero proxies z **1.35–1.65**; clutter on heroes; depth row **8** @ z ≥ 4.2.
- Surround: `WorkshopFloor` platform lip `RingGeometry`; floor shader FBM + contact AO; god-ray × windowBoost.
- Lighting: warm foreground bounce, idle platform spill, `propRimFade` floor ≥ 0.48.
- Ship gate: `docs/moodboard/baselines/workshop-realism-v3/REPORT.md` — crate σ ≥ **0.035**, platform Δ ≥ **0.12**.

## Workshop crate framing v4 (forward push)

Why: Owner UI — heroes at z 1.35–1.65 crowd coil/platform; bench overlaps H1.

- Full-tier hero z band **1.98–2.12** (+0.5 forward vs v3); lite phone z **1.12**; lite tablet **1.18**.
- Bench decoupled: `resolveBenchAnchor` → `{ x: h1.x - 0.9, z: h1.z + 0.35 }`.
- H4 stacked `yOffset` **0.38** (was 0.52).
- Dev QA port: **3003** (`PORT=3003 npm run dev`; `FIDELITY_URL=http://localhost:3003`).
- Frustum gate: `probe-frustum-crates.mjs` PASS @ **1440×900** + **375×812**; ultrawide xWide clip tracked separately.
- Research: `docs/moodboard/research/workshop-crate-framing-v4/`; baseline: `docs/moodboard/baselines/workshop-crate-framing-v4/`.
- Ship gate: owner step-01 + step-05 UI vs ref; layout-only — no coil/buildCrateModule edits.

## Homogeneous dark workshop background

Why: Emissive window planes and god-ray shafts read as flat blue cards — not ref; owner rejected window mesh approach.

- **No window meshes** in `WorkshopShell` — walls + beams only; `tickWindowIntensity` is a no-op.
- **No window lights** in `WorkshopLighting` — prop rim/fill/bounce + platform spill only.
- Idle atmosphere: `scene.background` = `FOG_WORKSHOP`; fog color = `SCENE_BG` → `FOG_WORKSHOP` (0.55) — **no** `WINDOW_LIGHT` lerp.
- Brick walls: `#1a1c22` (DESCRIBE-01 shadow family).
- MANIFEST step-01 void fallback OK when back/side walls provide depth cues.
- **No `backdropArc`:** legacy additive half-torus at `z=-5` removed — caused blue arc artifact during charge/overload bloom.

## IBL tier (hdr-pmrem-v1)

Why: full tier replaces procedural `RoomEnvironment` with authored CC0 HDR PMREM; lite stays sync `RoomEnvironment` (no HDR fetch on `<800px`).

Factory: `src/three/scenes/environment/createStageEnvironment.ts`. Full tier async-upgrades from placeholder in `createHeroExperience.ts`; dispose on swap/teardown.

| Tier | Source | PMREM | `scene.environmentIntensity` |
|------|--------|-------|------------------------------|
| **full** | `public/env/workshop-studio-1k.hdr` (1k CC0, Poly Haven `brown_photostudio_02`) | `fromEquirectangular` → **256³** | **0.56** |
| **lite** | `RoomEnvironment` fallback | `fromScene(σ 0.04)` | **0.60** |
| **full boot placeholder** | `RoomEnvironment` until HDR resolves | `fromScene(σ 0.04)` | **0.65** |

Per-material `envMapIntensity` (HDR retune — hold metals implicit **1.0** unless probe fails):

| Material | Target |
|----------|--------|
| Torus / copper | **1.12 / 1.05** |
| Steel / cage / finial | **0.90 / 0.85 / 0.80** |
| Wood wall / beam | **0.36** |
| Crate instanced | **0.42** |
| Paper | **0.34** |
| Proxy crate | **0.46** |

- Do **not** set `scene.background` to env — keep `FOG_WORKSHOP` + fog.
- `renderer.toneMapping = NoToneMapping` — ACES stays in composer only.
- Asset cite: `public/env/README.md`.
- Ship gate: `docs/moodboard/baselines/hdr-pmrem-v1/REPORT.md` — torus lum **80–92**, `propPeaks.total ≥ 2`, step-03 arc legibility.

## Coil surface maps (coil-maps-v1)

Why: procedural metals read flat without micro-normal/AO breakup; biggest material ROI without glTF migration.

Loader: `src/three/scenes/coil/createCoilSurfaceMaps.ts` — async on full tier only; lite skips maps.

| Set | Path | UV repeat | normalScale | aoMapIntensity |
|-----|------|-----------|-------------|----------------|
| Torus brass | `public/textures/coil/torus-brass-*.png` | **(8, 4)** | **(1.2, 0.85)** | **1.00** |
| Copper bands | `public/textures/coil/copper-band-*.png` | **(6, 1)** | **(1.0, 1.0)** | **0.92** |
| Steel cage | `public/textures/coil/steel-cage-*.png` | **(3, 4)** | **(0.85, 0.85)** | **0.80** |

Regenerate: `node scripts/generate-coil-surface-maps.mjs`. Ship gate: `docs/moodboard/baselines/coil-maps-v1/REPORT.md`.

## Copper band geometry (copper-bands-v1)

Why: flat `RingGeometry` bands were sub-pixel at VOID distance; column read as uniform black pillar (`agent-18-band-rings`).

- Bands: extruded `TorusGeometry` — `BAND_MAJOR_R`, `SECONDARY_BAND_TUBE_R` (half radial annulus width).
- Gap insulation: **`#0e0a06`** (was `#141008`) for depth vs column core.
- Rivets: **`RIVET_RADIUS = 0.010`** (2× PR24).
- Copper roughness: **0.22** (was 0.26) for specular edge lines under HDR IBL.
- Anchor radii unchanged — `RING_OUTER_R`, `SECONDARY_RING_Y`, bolt targets intact.
- Ship gate: `docs/moodboard/baselines/copper-bands-v1/REPORT.md` — `bandPeaks ≥ 4`, `copperColumn ≥ 0.22`.

## Charge-phase arc legibility (lightning-charge-legibility-v1)

Why: Profile C bloom threshold (2.15) submerged pre-overload `LightningPool` ribbons; `scroll.progress` ramp over-dimmed charge bolts.

- Pre-detonation intensity: `chargePhaseIntensity` from `manualCharge` + `signal` in `teslaCoilTick.ts` — do not gate solely on `scroll.progress`.
- `LightningPool`: `BASE_WIDTH 0.062`, `coreBoost 5.8`, `setGlobalIntensity(0.85 + 0.55×profile.intensity)`, `setWidthScale(1.10 + 0.42×profile.intensity)`.
- Core/glow tint: `profile.colorT` (`mCharge×0.12` + signal band) drives `setCoreColor` / glow lerp in `teslaCoilTick.ts` — not flat `BOLT_CORE`.
- **Do not touch** `bloomConstants.ts` for this track — step-05 column-white-ratio hold remains.

## VFX vs bloom (vfx-bloom-v1)

Why: Profile C bloom retune fixed column whiteout but smoke/strikes/papers still submerged at step-05 peak (agents 24–26).

**Do not touch** `bloomConstants.ts` — regression hold on column-white-ratio ≤ 0.40.

| Subsystem | Tuning |
|-----------|--------|
| `StrikeEventBuffer` | Higher peak opacity, `renderOrder` 22, color ×4.8 |
| `OverloadSmoke` | Peak opacity 0.28–0.62, `renderOrder` 3, `revealFade` floor 0.42 |
| `ElectrostaticPapers` | Larger planes, foreground 1.35× scale, emissive lift |

Ship gate: `docs/moodboard/baselines/vfx-bloom-v1/REPORT.md`.

## Smoke column shell (smoke-shell-v1)

Why: additive plane layers alone stayed arc-submerged at step-05 peak (`vfx-bloom-v1` PARTIAL smoke gate).

- `OverloadSmoke`: open `CylinderGeometry` shell (`BackSide`, normal blend), peak opacity **0.68** full / **0.52** lite.
- Plane layers switched to **NormalBlending** (was additive front).
- Ship gate: `docs/moodboard/baselines/smoke-shell-v1/REPORT.md` — `smokeColumnRead ≥ 0.012`.

## Mobile lite tier (mobile-lite-v1)

Why: lite viewport (`<800px`) shared desktop bloom/chroma — VFX submerged on mobile peak (agent-30).

Constants: `src/three/core/liteTierConstants.ts` — applied in `Loop.ts` when `viewport.width < FX_TIER_WIDTH_PX`.

| Constant | Value | Effect |
|----------|-------|--------|
| `LITE_BLOOM_OVERLOAD_SCALE` | **0.78** | Lower overload bloom ramp |
| `LITE_CHROMA_SCALE` | **0.62** | Less chromatic aberration |
| `LITE_STRIKE_OPACITY_BOOST` | **1.12** | Strike pool legibility |

Lite smoke shell peak **0.58**; plane opacity ×**1.08** on lite tier.

Ship gate: `docs/moodboard/baselines/mobile-lite-v1/REPORT.md`.

## Coil realism program (coil-realism-v1)

Why: flat hex albedo + orange railing clone blocked step-01–03 material read; torus lum PARTIAL ~70/255 (bar 80–92).

**Color source:** `public/new_gen/generated-image-1.jpg` (idle brass/copper/wood) + `generated-image-3.jpg` (railing). Map albedos tuned to PR23 `WORKSHOP_WOOD` / torus `#917a58` / copper `#c88848`.

Master plan: `docs/moodboard/research/coil-realism-v1/MASTER-PLAN.md`. **Design lock:** `DESIGN-LOCK.md` — no anchor drift.

Loader: `createCoilSurfaceMaps.ts` — albedo + roughness + normal + AO; pedestal wood/iron; railing decoupled from copper.

| Set | Path | Size | UV repeat (full) |
|-----|------|------|------------------|
| Torus brass | `torus-brass-{albedo,roughness,normal,ao}.png` | **1024²** | **(12, 6)** |
| Copper bands | `copper-band-*` | **1024²** | **(6, 1)** |
| Steel / railing | `steel-cage-*` | **512²** | **(3, 4)** |
| Pedestal wood | `pedestal-wood-{albedo,normal,roughness}.png` | **512²** | **(4, 1)** |
| Pedestal iron | `pedestal-iron-*` | **512²** | **(6, 1)** |

Torus: `clearcoat 0.12`, `anisotropy 0.15`, `envMapIntensity 1.16`. Copper: `anisotropy 0.32`. Railing uses `cageSteel` clone + steel maps (not copper).

Regenerate: `node scripts/generate-coil-surface-maps.mjs`. Lite tier skips all maps.

Ship gate: `docs/moodboard/baselines/coil-realism-v1/REPORT.md` — torusLum **80–92**, bandPeaks **≥4**, copperColumn **≥0.22**, railingOrange **≤0.08**.

Capture must wait `window.__heroStageEnvReady` + `window.__heroCoilMapsReady` + `window.__heroWorkshopMapsReady` before screenshot (workshop-surround capture scripts).

**Post-merge track (`fix/coil-warmth-v1`):** copper warm multiply `#ffb868`; subtle torus `#fff8f0`; step-03 arc bounce remains separate.

## Camera (PR15 reverted — signal-based path)

Why: PR15 click keyframes caused aggressive zoom; reverted to signal Z lerp.

- `Camera.ts` uses `VOID_PRESET` — idle `(0, 1.00, 7.20)` FOV 36; signal
  lerps Z `7.20→6.40`; detonation pull-back +0.25Z; overload settle +0.1Z.
- Do **not** re-introduce `manualCharge` click-indexed camera anchors without
  screenshot proof vs `docs/moodboard/MANIFEST.json` step-01–05 acceptance.
- Reduced-motion path stays on `VOID_PRESET` + bright handoff only.
- Baseline captures: `docs/moodboard/baselines/main-audit-v1/captures/`.

## Coil geometry detail (PR24)

Why: ref shows copper band stack, riveted base, torus seams — not smooth grey wedges.

- Column: thin insulation core (`COIL_INNER_RADIUS`) + visible copper rings outside (`createSecondaryBandRings`).
- Torus: seam rivets + groove rings (`createCoilTorusDetail`).
- Base: platform rivets, corner straps, side pipe (`createCoilSidePipe`).
- Ticket: MANIFEST `discrepancy-#2-coil-geometry`.

## VFX renderOrder Stack

Why: additive/transparent VFX layers need a stable draw order so smoke sits
behind atmosphere, papers read before bolts, and strike flashes stay on top.

Low → high (see `renderOrder` on each mesh):

| Order | Module | Role |
|------:|--------|------|
| -2 | `OverloadSmoke` | Volumetric shader column (8 layers; lite 2): back normal + front additive radial falloff |
| -1 | `Stage` ground grid | Subtle floor grid overlay |
| 1 | `WorkshopFloor`, `WorkshopProps` | Opaque workshop ground/props |
| 8 | `ElectrostaticPapers` | Floating papers before bolts; PR20 storm-forward: spawn `overload>0.42`, 20 foreground sheets @ 0.5–1.2 orbit, burst 0.8–2.5s |
| 10 | `RibbonBoltBatch` | Ribbon lightning bolts |
| 16 | `StrikeEventBuffer` | Strike floor pools on top |

Bump only the affected layer when inserting — do not renumber the whole stack.

## Future Showroom Work

The target is a pinned interactive lab/workbench stage behind scrolling
case-study sections. For that work, prefer spec + prototype phases covering:
interaction model, scene metaphor, assets, performance tradeoffs, and a
browser QA plan.

New dependencies require explicit approval. The scroll/animation
implementation stack is open — choose after tradeoff planning.
