# MASTER-PLAN — Workshop Surround Program v1

**Synthesized from:** DESIGN-01..06, gap sections therein, `workshop-env-v3/REPORT.md`, current `src/three/scenes/environment/*`  
**Gap input:** DESIGN gap tables (standalone `GAP-ANALYSIS.md` not yet landed — P0–P3 rows below match DESIGN-01..06 + v3 audit)  
**Visual reference:** `public/new_gen/generated-image-{1..6}.jpg` (MANIFEST `legacy_source`)  
**Implementation:** single PR `fix/workshop-surround-v1` — **6 commits**, **no `coil/*` files**

## Goal

Ship **step-01 (idle lab)** and **step-03 (reveal env bounce)** in code. Close the largest env gaps between DESCRIBE refs and WebGL: prop density/read, shell depth, lighting/haze, and signal–reveal phase tint. **Steps 04–06 are plan-only** in this program (smoke, overload storm, papers chaos defer to coil/VFX track).

## Architecture decision — Option B

Per `cinematic-three-v1.md` §2: **procedural workshop geometry + baked/tileable PBR maps** (normal/AO/roughness). No glTF env replacement. Coil geometry, railing mesh, arcs, and `TeslaCoil.ts` remain on the coil track — env modules only *respond* to `scroll.signal` / fog.

| Option | Ship in code | Plan-only |
|--------|--------------|-----------|
| **B (chosen)** | `step-01`, `step-03` env | `step-04`..`step-06` env + all coil-coupled VFX |
| Rejected A | Full step-01..06 env in one PR | Scope explosion; smoke/papers need coil coupling |
| Rejected C | step-01 only | Leaves step-03 platform/window balance GAP open |

## Gap registry (condensed)

### P0 — step-01 blockers (post v3)

| Gap | new_gen | Current code | Status |
|-----|---------|--------------|--------|
| Props off-frustum | img-s01 clutter in lower third | v3 proxies z 1.4–2.2 | **CLOSED** (v3) |
| Room volume crushed | back wall + window glow | shell + fog idle lerp | **PARTIAL** — maps + shell pass needed |
| Missing catalog props | benches, brass horn, pulley, plumb bob | crate-proxy stand-in | **ACCEPT** interim — props-realism commit adds horn + bench read |

### P1 — step-01 env

| Ticket | Gap | Module |
|--------|-----|--------|
| env-maps | Walls/crates procedural color only; no grain normal | `workshopMaterials.ts`, `WorkshopProps.ts` |
| prop-density | DESCRIBE brass/bench accents absent | `WorkshopProps.ts` |
| floor-moiré | Shader grain photographs at VOID Z=7.2 | `workshopMaterials.ts` (hold v3 freq caps) |

### P2 — step-02/03 env (in scope via `phase-tint` commit)

| Frame | Env-only gap | Module |
|-------|--------------|--------|
| step-02 | Windows **brighten** with `signal`; DESCRIBE wants dimmer vs platform pool | `WorkshopShell.ts`, `WorkshopLighting.ts` |
| step-02 | No floor `uSignal` cool pool tint | `workshopMaterials.ts` |
| step-03 | No `uReveal` radial cool fill on dais | `workshopMaterials.ts`, `Stage.ts` spill light |
| step-03 | `breathe` overload-gated — platform pool under-read at reveal | `Stage.ts` (env spill only; not breathe retune) |

### P3 — plan-only (steps 04–06)

| Frame | Gap | Deferred reason |
|-------|-----|-----------------|
| step-04 | `scene.fog` ignores `scroll.explosion` | Coil-coupled; `OverloadSmoke` primary read |
| step-04 | Smoke onset `SMOKE_RAMP_START=0.75s` vs MANIFEST early frames | Coil timing track |
| step-05 | Window suppress toward `#121820`; overload fog ramp | Env deltas authored in DESIGN-05; lands after smoke track |
| step-05 | Smoke retint ice-white `#c8d8e8`–`#e8f0ff` | `OverloadSmoke.ts` — coil |
| step-06 | 64× flying papers, mist fade | `ElectrostaticPapers.ts` — coil |
| step-06 | `PAPERS_SPAWN_OVERLOAD` 0.42 vs MANIFEST 0.6 | Coil constant fix |

## Ranked one-PR program — 6 commits

**Branch:** `fix/workshop-surround-v1`  
**Base:** `main` post `workshop-env-v3`  
**Hard rule:** **zero edits** under `src/three/scenes/coil/**` or `TeslaCoil.ts`

| Order | Commit slug | Priority | Scope | Primary gate | Effort |
|-------|-------------|----------|-------|--------------|--------|
| **1** | `props-realism` | P0/P1 | Hero/proxy layout hold; add `brass-horn-0` + `bench-proxy` silhouettes; paper/rope indices; frustum guard | step-01 `propPeaks.total ≥ 2` | M |
| **2** | `materials-maps` | P1 | 512² wood/stone normal+AO maps; assign to wall, beam, crate, proxy; floor shader freq hold | step-01 walls/crates read grain at VOID | M |
| **3** | `shell-read` | P1 | Beam edge lift; shaft opacity **0.17**; window emissive idle **0.66**; back-wall depth | step-01 window rectangles + beam grid | S |
| **4** | `lighting-haze` | P1 | Idle fog `×0.85`, background lerp, window dir **0.88** / point **0.52**, prop rim **0.38/0.32**, fill **0.18** | step-01 cool dormant identity | M |
| **5** | `phase-tint` | P2 | Floor `uSignal` + `uReveal`; cap `windowBoost` above signal **0.5**; platform spill `PointLight` `(0, 0.2, 0)`; signal fog ramp hold | step-02 + step-03 env acceptance | M |
| **6** | `baseline docs` | ship | `docs/moodboard/baselines/workshop-surround-v1/` captures, probes, REPORT; PLAN stubs for steps 04–06 | dual fidelity A+B PNG + owner check | S |

Commits are **sequential and cumulative** — each must pass `npm run typecheck` before the next.

### Commit 1 — `props-realism`

**Files:** `WorkshopProps.ts`, optional `stageConstants.ts` (layout constants only)

| Change | DESIGN source | Acceptance |
|--------|---------------|------------|
| Keep v3 `FULL_PROXY_LAYOUT` band z **1.4–2.2** | DESIGN-01 VOID guard | `probe-bands.mjs` ≥2 silhouettes |
| Add `brass-horn-0`: low-poly funnel on `crate-inst` index **1** | DESCRIBE-01 brass accent | Specular ping in webgl capture |
| Add `bench-proxy-left`: stretched box x **−4.0**, z **1.6** | DESCRIBE-01 workbench | Mid-depth left bay read |
| Hold `paper-inst` on indices **0, 8, 10**; `rope-floor-0` near crate-06 | DESIGN-01 catalog | Full tier only |
| Lite: 4 crates + 2 proxies — drop paper/rope | DESIGN-01 lite | 375×812 smoke |

**Out of scope:** pulley, plumb bob, hanging sphere (P3 catalog pass).

### Commit 2 — `materials-maps`

**Files:** `workshopMaterials.ts`, `WorkshopProps.ts`, `public/textures/workshop/*` (new, ≤~400KB PNG budget)

| Map | Resolution | Assignees |
|-----|------------|-----------|
| `wood-grain-normal.png` + `wood-grain-ao.png` | 512² | `wood-wall`, `beam-wood`, `mat-crate-wood` |
| `stone-slab-normal.png` | 512² | floor shader stone branch (UV repeat **8.0**) |
| Roughness | scalar hold | no ORM pack v1 |

**Policy:** Option B baked maps — no KTX2 in this PR (defer like coil-ktx2-v1).

### Commit 3 — `shell-read`

**Files:** `WorkshopShell.ts`, `workshopMaterials.ts` (window materials only)

| Parameter | Target | Notes |
|-----------|--------|-------|
| Shaft opacity base | **0.17** | `MeshBasicMaterial`, `depthWrite: false` |
| Window emissive idle | **0.66** × flicker | `tickWindowIntensity` |
| Mullion grid | 3×2 hold | v2 landed |
| Beam `envMapIntensity` | **0.36** | separation vs wall |
| Side walls | back-wall apertures x **±4.2** | DESCRIBE side-wall gap — **no relocation** this PR |

### Commit 4 — `lighting-haze`

**Files:** `WorkshopLighting.ts`, `Stage.ts`, `stageConstants.ts`, `palette.ts` (workshop swatches only if sampled shift required)

| Parameter | Idle target | Module |
|-----------|-------------|--------|
| `FOG_BASE_DENSITY` | **0.046** (lite **0.038**) | `stageConstants.ts` |
| Idle fog density | `× 0.85` → **0.039** | `Stage.ts` |
| Idle fog color | `SCENE_BG → WINDOW_LIGHT @ 0.30` | `Stage.ts` |
| Idle background | `FOG_WORKSHOP → WINDOW_LIGHT @ 0.12` | `Stage.ts` |
| Window directional | **0.88** full / **0.32** lite base | `WorkshopLighting.ts` |
| `scene.environmentIntensity` | **0.56** HDR / **0.60** lite | `createStageEnvironment.ts` |
| Stage ambient / rim / fill | **0.088 / 0.58 / 0.48** | `Stage.ts` |

**Out of scope:** `Camera.ts`, bloom/composer.

### Commit 5 — `phase-tint`

**Files:** `workshopMaterials.ts`, `WorkshopShell.ts`, `WorkshopLighting.ts`, `Stage.ts`, `createWorkshopEnvironment.ts` (uniform plumbing)

| Change | step-02 | step-03 |
|--------|---------|---------|
| Floor `uSignal` lerp | cool pool `#303848` @ platform center | inherits |
| Floor `uReveal` radial | — | hot center `#8aa8c8` @ `manualCharge ∈ [0.5, 0.75]` |
| `windowBoost` cap | clamp emissive boost above signal **0.5** | same |
| Platform spill light | `PointLight` `ACCENT_ARC` intensity `signal × 0.85` | ramp with charge band |
| `propRimFade` | hold `1 − signal/0.15` | warm practicals **0** |
| Fog signal ramp | `FOG_BASE_DENSITY + signal × 0.03` | ~**0.061–0.068** at reveal |

**Capture presets:**

| Frame | Camera | Scroll |
|-------|--------|--------|
| step-02 | VOID `(0, 1.00, 7.20)` FOV **36** → signal lerp Z **6.40** | `charge_band [0.08, 0.42]` |
| step-03 | `(0, 1.05, 6.40)` FOV **37** | `charge_band [0.50, 0.75]`, clicks **6–9** |

**Known residual:** center discharge illuminant is coil-owned — env spill light is a **stand-in** for platform pool until coil bounce track lands.

### Commit 6 — `baseline docs`

**Files:** `docs/moodboard/baselines/workshop-surround-v1/*`

```
workshop-surround-v1/
  PLAN.md              — this program + commit checklist
  PLAN-step04.md       — DESIGN-04 plan-only (smoke, strikes)
  PLAN-step05.md       — DESIGN-05 plan-only (overload suppress)
  PLAN-step06.md       — DESIGN-06 plan-only (papers, mist)
  capture-step01.mjs
  capture-step03.mjs
  probe-bands.mjs      — reuse v3 silhouette probe
  VERIFY.md
  REPORT.md
  FIDELITY-A.md / FIDELITY-B.md
```

**Ship gate (AGENTS.md):** PNG artifacts + REPORT before merge; cite MANIFEST `step-01` + `step-03`; owner UI check mandatory.

## Plan-only — steps 04–06 (not in this PR)

Authoritative design specs: [DESIGN-04](./DESIGN-04-detonation-smoke.md), [DESIGN-05](./DESIGN-05-overload-storm.md), [DESIGN-06](./DESIGN-06-papers-chaos.md).

| Step | Env owner modules (future) | Coil-coupled (never in Workshop*) |
|------|---------------------------|-----------------------------------|
| step-04 | `Stage.ts` fog explosion ramp (optional) | `OverloadSmoke.ts`, `StrikeEventBuffer.ts` |
| step-05 | Window suppress, overload fog | `OverloadSmoke` retint, `breathe` retune |
| step-06 | Window restore, fog relax | `ElectrostaticPapers.ts`, mist column |

`PLAN-step04..06.md` in commit 6 carry acceptance rows + module owners for the next program.

## v5 pipeline (this PR)

```
docs/moodboard/baselines/workshop-surround-v1/
  PLAN.md, IMPLEMENTER.md, VERIFY.md, QUALITY.md
  FIDELITY-A/B.md, REPORT.md
  capture-step01.mjs, capture-step03.mjs, probe-bands.mjs
```

Update `src/three/AGENTS.md` when workshop env conventions change (map paths, phase uniforms).

## Success metrics

| Metric | v3 baseline | Target (program complete) |
|--------|-------------|---------------------------|
| step-01 composite | **3.5–3.7/5** | **≥4.0/5** env regions |
| `propPeaks.total` | ≥2 | **≥2** hold |
| step-03 window vs platform | windows overpower pool | windows **subordinate** (visual compare) |
| step-03 floor pool | absent | cool radial read without coil edits |
| steps 04–06 | n/a | PLAN docs landed, zero Workshop code |

## Explicitly deferred

- Any `src/three/scenes/coil/**` or `TeslaCoil.ts` edit
- `OverloadSmoke.ts`, `StrikeEventBuffer.ts`, `ElectrostaticPapers.ts`, `OverloadLightning.ts`
- `Camera.ts` preset changes
- `createComposer.ts` / `bloomConstants.ts` retune
- Side-wall window relocation (shell follow-up)
- Full DESCRIBE prop catalog (pulley, plumb bob, glass jars)
- KTX2 texture delivery
- `castShadow` prop shadow maps

## Coil boundary check

**Must NOT change:**

- `src/three/scenes/coil/**`
- `src/three/scenes/TeslaCoil.ts`
- `teslaCoilConstants.ts`, `teslaCoilMaterials.ts`
- `createCoilTorusDetail.ts`, `createWorkshopRailing.ts` (coil factory — not env)

**May read-only reference:** `scroll.signal`, `scroll.manualCharge`, `scroll.explosion`, `scroll.overload`, `scroll.bright` in env tick paths.

## Owner sign-off

- [ ] Approve Option B scope (step-01 + step-03 code; 04–06 plan-only)
- [ ] Approve 6-commit order and texture budget (~400KB PNG)
- [ ] Approve platform spill light stand-in for reveal pool
- [ ] Authorize branch `fix/workshop-surround-v1`

**Status:** PLAN READY — awaiting owner sign-off before implementation
