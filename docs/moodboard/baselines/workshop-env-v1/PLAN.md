# workshop-env-v1 — P0 implementation spec

**Base:** `main` @ `a952b31`  
**Ticket:** `discrepancy-#1-workshop-env`  
**MANIFEST frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Audit inputs:** agents 07–10 (`docs/moodboard/baselines/main-audit-v1/agents/`)  
**Scope:** Readability of workshop volume at idle — shell, lighting, fog, peripheral props. No coil geometry (#2) or camera (#6) changes in this PR.

---

## Problem summary

All four audited subsystems score **2/5**. Code structure is sound (`createWorkshopEnvironment` composition, instancing, dispose); idle WebGL captures fail step-01 because:

1. Back wall, side walls, and ceiling beams are crushed black — room volume unreadable.
2. Windows read as flat grey panes; no cool glow spill or crepuscular shafts.
3. Fog/background show uniform void — no depth falloff or dusty haze.
4. Peripheral props exist in code but are invisible at `WORKSHOP_PRESET` camera distance.

Fixes must land together (shell audit explicitly depends on lighting + fog).

---

## Files to change

| Path | Owner (agent) | Change |
|------|---------------|--------|
| `src/three/scenes/environment/stageConstants.ts` | 07, 09 | Fog density constants; optional prop-layout constants if extracted |
| `src/three/scenes/environment/WorkshopShell.ts` | 07, 08 | Window shaft opacity/geometry; emissive idle base; beam edge separation |
| `src/three/scenes/environment/workshopMaterials.ts` | 07 | Wall shader ambient lift; floor albedo under window spill (no tile-grid regression) |
| `src/three/scenes/environment/WorkshopLighting.ts` | 08 | Window directional/point idle intensities; idle flicker floor |
| `src/three/scenes/Stage.ts` | 08, 09 | Idle fog color/density tick; periphery ambient/fill; `scene.background` idle mix |
| `src/three/palette.ts` | 09 | `FOG_WORKSHOP` / fog-lerp targets if sampled swatches require shift |
| `src/three/scenes/environment/WorkshopProps.ts` | 10 | `FULL_CRATE_LAYOUT` / `LITE_CRATE_LAYOUT` positions; hero-crate silhouettes; prop material rim catch |
| `src/three/scenes/environment/WorkshopFloor.ts` | 07, 11 | Platform-edge AO or lip mesh if shader-only lift insufficient |
| `src/three/scenes/environment/createWorkshopEnvironment.ts` | 07, 10 | Wire prop tick only if shell/lighting coupling added; otherwise no-op |

**Out of scope (separate tickets):** `src/three/core/Camera.ts` (#6), coil modules (#2), `createGridFloor` / `groundVisualPolicy.ts` (idle grid mix is already 0 — only revisit if floor still reads as checker after env lift).

---

## Numeric tuning targets

Values are **targets for full tier** at idle (`scroll.signal < 0.05`, `scroll.overload < 0.05`). Lite tier scales ~0.65× on lights, keeps single center window.

### Fog & atmosphere (`Stage.ts`, `stageConstants.ts`)

| Parameter | Current (full) | Target (full) | Notes |
|-----------|----------------|---------------|-------|
| `FOG_BASE_DENSITY` | `0.038` | `0.044` | Raise base; agent-09 |
| Idle effective density (`× 0.85`) | `0.0323` | `0.037` | Must show wall/floor depth falloff in webgl capture |
| `FOG_BASE_DENSITY_LITE` | `0.032` | `0.036` | |
| Idle fog color lerp `SCENE_BG → WINDOW_LIGHT` | `0.15` | `0.30` | Cool haze, not grey wash |
| Idle `scene.background` | `FOG_WORKSHOP` static | Lerp `FOG_WORKSHOP → WINDOW_LIGHT` at `0.12` | Separates void edge from room |
| `FOG_SIGNAL_RAMP` | `0.03` | `0.03` (hold) | Do not widen signal haze until idle passes |

PR21 swatch band for fog mid-tones: `#121e2a`–`#1e2a42` (luminance 0.11–0.16).

### Window lighting (`WorkshopLighting.ts`, `WorkshopShell.ts`)

| Parameter | Current (full idle) | Target (full idle) | Notes |
|-----------|---------------------|--------------------|-------|
| Window `DirectionalLight` intensity | `0.52` → tick `~0.41` | `0.78` → tick `≥ 0.62` | Agent-08: periphery crushed |
| Window `PointLight` intensity | `0.28` | `0.45` | Range stays `14` |
| Window emissive base (`tickWindowIntensity`) | `0.42` | `0.58` | Signal boost cap unchanged (`+0.55`) |
| `createWindowEmissiveMaterial` initial `emissiveIntensity` | `0.48` | `0.58` | Align with tick base |
| Light shaft `MeshBasicMaterial.opacity` | `0.04` | `0.14` | Agent-07/08/09: below threshold today |
| Shaft `PlaneGeometry` height | `ROOM_HEIGHT × 0.55` | `ROOM_HEIGHT × 0.62` | Taller spill |
| Shaft Z offset | `BACK_WALL_Z + 2.8` | `BACK_WALL_Z + 2.2` | Closer to camera for floor catch |

### Stage fill (`Stage.ts`)

| Parameter | Current | Target | Notes |
|-----------|---------|--------|-------|
| `AmbientLight` intensity | `0.065` | `0.095` | Wall readability without flattening coil |
| `fill` (`PRACTICAL_WARM`) intensity | `0.34` | `0.42` | Victorian wood bounce |
| `scene.environmentIntensity` | `0.58` | `0.62` | Beam/prop edge separation |

### Shell geometry (hold unless capture still fails)

| Parameter | Current | Target | Notes |
|-----------|---------|--------|-------|
| Room `24 × 20 × 10` | unchanged | unchanged | Agent-07: geometry present, contrast wrong |
| Window positions `x = ±4.2`, `WINDOW_Y = 3.2` | unchanged | unchanged | |
| Ceiling beam `beamY` | `ROOM_HEIGHT - 1.35` | `ROOM_HEIGHT - 1.35` | Visibility via lighting, not reposition |
| Beam cross-section | `0.32 × 0.24` | `0.32 × 0.24` | Optional rim-only pass if still invisible |

### Peripheral props (`WorkshopProps.ts`)

Reposition **nearest six** full-tier crates into lower-third periphery at workshop camera `(0, 1.15, 8.50)` FOV 42:

| Crate index (layout order) | Current `(x, z)` | Target `(x, z)` |
|----------------------------|------------------|-----------------|
| 0 | `(-4.5, 5.5)` | `(-3.6, 5.0)` |
| 1 | `(4.5, 5.5)` | `(3.6, 5.0)` |
| 8 | `(-2.4, 4.6)` | `(-3.2, 4.8)` |
| 9 | `(2.4, 4.6)` | `(3.2, 4.8)` |
| 10 | `(-3.6, 3.6)` | `(-4.0, 5.2)` |
| 11 | `(3.4, 4.0)` | `(4.0, 5.2)` |

Depth rows (`z ≥ 6.0`, `|x| ≥ 5.5`) stay for parallax.  
Lite tier: pull four crates to `z = 4.8–5.2`, `|x| = 3.2–3.8`.

Prop materials: raise crate albedo `#362a20 → #4a3a2c`; add `envMapIntensity: 0.35` on `MeshStandardMaterial` for rim catch (agent-10).

### Floor (supporting, agent-07/11)

| Parameter | Current | Target | Notes |
|-----------|---------|--------|-------|
| Floor shader vignette falloff | `0.28` at extent | `0.20` | Less peripheral crush |
| Stone/wood base multiplier | `× 0.44 / × 0.48` | `× 0.52 / × 0.54` | Brighter under window spill |
| `PLATFORM_CLEAR_RADIUS` | `1.35` | `1.35` (hold) | Platform lip mesh optional follow-up |

---

## Acceptance criteria (step-01)

Cite `docs/moodboard/MANIFEST.json` → `step-01.acceptance`. Verify on **desktop full tier** at `click00` via `docs/moodboard/baselines/main-audit-v1/capture.mjs` (`FIDELITY_URL`, port 3025).

### composition
- [ ] Coil centered ~38–48% frame height.
- [ ] **Workshop volume readable:** back wall plane + at least one window glow visible in webgl capture (not void-black periphery).
- [ ] No arcs at idle.

### geometry
- [ ] Platform seated at `FLOOR_Y = -0.85` (unchanged).
- [ ] Coil geometry unchanged in this PR.

### color
- [ ] Dormant cool blue identity; no overload violet.
- [ ] Wood/stone floor dominates over any neon grid at idle (`gridMix = 0`).

### camera
- [ ] Workshop preset: `(0, 1.15, 8.50)` FOV 42 — **do not change in this PR**; props must read at this pose.

### vfx
- [ ] LightningPool invisible; grid/ring pulse minimal.

### dom
- [ ] Hero copy + charge orb legible; coil not in bottom 18%.

### workshop-env-specific (agents 07–10)
- [ ] WebGL capture shows **≥2 peripheral crates** or paper sheets in lower-left/right thirds.
- [ ] **≥1 ceiling beam** silhouette separable from background.
- [ ] Window cool spill visible on back wall or floor (not flat grey mullion cross).
- [ ] Depth falloff: back wall visibly darker/foggier than mid-floor (atmospheric separation).

### ship gate
- [ ] `docs/moodboard/baselines/workshop-env-v1/REPORT.md` + PNG artifacts (`click00-step-01-full.png`, `click00-step-01-webgl.png`).
- [ ] `npm run typecheck` passes.
- [ ] Owner UI check on desktop + one mobile/lite viewport.

---

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Fog + brighter floor washes coil contrast | High | Tune fog color toward `WINDOW_LIGHT`, not white; cap ambient below `0.10`; verify coil still reads brass/copper |
| Raised shaft opacity blows bloom / clips HDR | Medium | Keep shafts `depthWrite: false`; test with existing composer; cap opacity at `0.16` if bloom halos |
| Props clip railing or dominate coil | Medium | Keep hero crates at `|x| ≥ 3.2`, `z ≤ 5.2`; verify coil remains composition center per step-01 |
| `FogExp2` cannot deliver ref god-rays | Known | Shaft proxies are acceptable P0; full volumetrics deferred — document gap in REPORT |
| Lite / mobile perf regression | Low | Scale light intensities, single window; skip extra hero crate meshes on lite |
| Floor checker regression | Low | PR22 removed tile joints — do not reintroduce `tileSize`/`tileJoint`; validate step-01 color row |
| Cross-ticket coupling (#6 camera) | Medium | If props still miss frame after reposition, file camera nudge separately; this PR must not edit `Camera.ts` |
| Signal/overload phases regress | Medium | Gate all idle tuning behind `isIdle`; re-capture `step-03` / `step-05` webgl as smoke (no MANIFEST score regression) |

---

## Implementation order

1. **Fog + Stage fill** — cheapest global lift; unblocks wall/beam read.
2. **Window lights + emissive + shafts** — step-01 window glow acceptance.
3. **Props reposition + material rim** — foreground clutter scale.
4. **Floor albedo / vignette** — only if step-01 color row still fails after 1–3.
5. **Capture + REPORT** — dual full + webgl, cite MANIFEST `step-01`.

---

## References

- `docs/moodboard/baselines/main-audit-v1/agents/agent-07-workshop-shell.md`
- `docs/moodboard/baselines/main-audit-v1/agents/agent-08-workshop-lighting.md`
- `docs/moodboard/baselines/main-audit-v1/agents/agent-09-workshop-fog.md`
- `docs/moodboard/baselines/main-audit-v1/agents/agent-10-workshop-props.md`
- `src/three/AGENTS.md` — Workshop env readability (PR21) section
