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

## Workshop env readability (PR21 + workshop-env-v1)

Why: idle frame must read workshop volume (windows, beams, props), not black void.

- Fog: `FOG_BASE_DENSITY` **0.044** full / **0.036** lite; idle effective **×0.85** → **0.037**.
- `FOG_WORKSHOP` **`#1a2230`**; idle fog color lerp **`WINDOW_LIGHT` @ 0.30**; background idle lerp **0.12**.
- Shell: window emissive base **0.58**; light shafts opacity **0.14** (height ×0.62, Z +2.2).
- Lighting: window directionals **0.78** tick floor **≥0.62**; point lights **0.45** at idle.
- Stage: ambient **0.095**, fill **0.42**, `environmentIntensity` **0.62**.
- Props: hero crates pulled to periphery z≈4.8–5.2; albedo **`#4a3a2c`**.
- Screenshot gate: `docs/moodboard/baselines/workshop-env-v1/REPORT.md` — step-01 still **PARTIAL** after v1.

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
