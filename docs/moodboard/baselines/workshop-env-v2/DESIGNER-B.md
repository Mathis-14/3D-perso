# Designer B — Workshop Env v2 Idle Tuning Card

**Date:** 2026-06-18  
**Designer:** B (independent)  
**Baseline:** `workshop-env-v1` post-ship (B recheck **2.7 / 5**)  
**Frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Capture baseline:** `docs/moodboard/baselines/workshop-env-v1/click00-step-01-webgl.png`  
**Code:** `src/three/scenes/environment/*.ts`, `src/three/scenes/Stage.ts`  
**Score target:** **3.5 / 5** weighted step-01 (from **2.7** post-v1)  
**Camera preset:** Hold `VOID_PRESET` `(0, 1.00, 7.20)` FOV 36 in this PR; file camera nudge (#6) only if props still miss after P0

---

## v1 post-read (why v2 exists)

v1 delivered window directionals, shaft proxies, fog lift, and floor albedo — but **screenshot gates still fail**:

| Blocker | v1 evidence | v2 mandate |
|---------|-------------|------------|
| Checker/moiré floor | `click00-step-01-webgl.png` — diamond grid beats stone | Kill high-freq grain; enlarge slab; no tile joints |
| Zero prop silhouettes | `prop-silhouette-count-min` = 0 despite layout code | Forward pull + scale + rim catch; contrast over count |
| Back wall / beams flat | back_wall ROI darkRatio 0.237; no beam edge | **Lit wall material** (not shader-only lift) |
| Window spill story | pane glow only; no wall/floor gradient | Shafts + spill directional; not emissive-only |
| Fog homogenization | grey atmosphere without depth cue | **Lower** idle density after lights land; shafts as haze carrier |

PR21 JSON PASS without shape read is **not ship** (B position unchanged from v1).

---

## vs Designer A (expected v2 divergences)

Designer A will likely prioritize: fog **raise** to `0.048`, wall **shader** `×1.18` + edge AO, props scale **`1.20`** at z **`4.2–4.8`**, shaft **`0.14`**, emissive **`0.68`**, mullion **3×2**, dais ring, ambient **`0.092`**.

Designer B **intentionally differs** on these numeric axes:

| Parameter | Designer A (likely) | **Designer B v2** | Rationale |
|-----------|---------------------|-------------------|-----------|
| Idle fog effective density | `0.048` (×1.0) | **`0.030`** (base `0.038` × **0.78**) | v1 proved fog-before-geometry = grey homogenization |
| Shaft opacity | `0.14–0.16` | **`0.18`** | v1 @ 0.14 = faint columns, not god-ray proxy |
| Hero prop scale | `1.20` | **`1.28`** | Frustum + contrast; bigger beats farther for silhouette |
| Hero prop Z row | `4.2–4.8` | **`3.8–4.6`** | Pull 0.4 m closer than A; camera ticket deferred |
| Wall material path | Shader albedo lift | **`MeshStandardMaterial`** roughness **0.89** | Unlit shader wasted v1 photons |
| Floor slab size | `7.0` | **`8.5`** | Aggressive moiré kill vs A's moderate bump |
| Window emissive idle | `0.68` | **`0.64`** | Lights-first; emissive secondary |
| Spill directional (new) | `0.24` | **`0.30`** | Floor/wall gradient over pane self-glow |

---

## Per-region score targets

| Region / MANIFEST row | v1 post (B) | **v2 target** | Gate |
|-----------------------|-------------|---------------|------|
| **Windows** | 2.5 | **3.5** | top-band median ≥ **0.22**; window_left ROI ≥ **0.24** |
| **Fog / haze** | 2.0 | **3.0** | back-wall gradient ≥ **0.05** L→C; void-black ≤ **0.28** |
| **Walls / beams** | 1.5 | **3.0** | ≥ **2** beam edges; back_wall darkRatio ≤ **0.12** |
| **Props FG** | 1.0 | **3.5** | ≥ **4** silhouettes bottom 35%; corner Δlum ≥ **0.08** |
| **Floor** | 1.5 | **3.5** | no checker at 1440×900; floor_mid **0.12–0.18** |
| composition (weighted) | 2.5 | **3.5** | volume + props readable |
| color (weighted) | 2.5 | **3.5** | wood/stone dominates; cool window identity |
| geometry | 3.0 | **3.0** | hold — dais lip optional P1 |
| vfx / dom | 4.0 / 4.5 | **4.0 / 4.5** | no regression |
| **Weighted step-01** | **2.7** | **3.5** | screenshot gate, not JSON alone |

---

## Region tuning card

### 1. Windows

**Goal:** Practical light story — spill on back wall + floor, not self-lit UI panels.

| Parameter | v1 shipped | **Designer B v2** | File |
|-----------|------------|-------------------|------|
| Directional per window (idle tick) | `0.78` | **`0.80`** | `WorkshopLighting.ts` |
| Point intensity / range | `0.45` / `14` | **`0.52`** / **`18`** | `WorkshopLighting.ts` |
| Spill `DirectionalLight` (new) | — | **`0.30`**, pos `(0, 2.8, -5.5)`, color `WINDOW_LIGHT` | `WorkshopLighting.ts` |
| Emissive idle base | `0.58` | **`0.64`** | `WorkshopShell.ts` tick |
| Pane initial `emissiveIntensity` | `0.58` | **`0.64`** | `workshopMaterials.ts` |
| Pane `opacity` | `0.88` | **`0.92`** | `workshopMaterials.ts` |
| Shaft opacity | `0.14` | **`0.18`** | `WorkshopShell.ts` |
| Shaft Z offset | `BACK_WALL_Z + 2.2` | **`BACK_WALL_Z + 1.4`** | `WorkshopShell.ts` |
| Shaft height factor | `ROOM_HEIGHT × 0.62` | **`ROOM_HEIGHT × 0.78`** | `WorkshopShell.ts` |
| Mullion grid | 1×1 cross | **hold** (A owns 3×2 — defer to P1 if A lands) | — |

**Acceptance:** window_left ROI mean ≥ **0.24** (ref band ~0.24–0.29); visible cool tint on back wall within 1.5 m of each pane.

---

### 2. Fog / haze

**Goal:** Depth falloff via lit geometry + shafts — not grey wash.

| Parameter | v1 shipped | **Designer B v2** | File |
|-----------|------------|-------------------|------|
| `FOG_BASE_DENSITY` | `0.044` | **`0.038`** (down, not up) | `stageConstants.ts` |
| Idle density multiplier | `× 0.85` → `0.037` | **`× 0.78`** → **`0.030`** | `Stage.ts` tick |
| Idle fog color lerp → `WINDOW_LIGHT` | `0.30` | **`0.42`** | `Stage.ts` tick |
| Idle `scene.background` lerp | `0.12` | **`0.18`** | `Stage.ts` tick |
| `FOG_WORKSHOP` | `#1a2230` | **`#1c2838`** | `palette.ts` |
| Shaft–fog coupling | none | multiply shaft opacity by **`1.0 + fogDensity × 6`** in tick | `WorkshopShell.ts` |

**Sequence:** land §1 window lights + §3 lit walls → evaluate fog; only raise base to **`0.040`** if back wall still flat.

**Acceptance:** back_wall_center luminance gradient left→center ≥ **0.05**; void-black ratio ≤ **0.28** (stricter than PR21 0.35).

---

### 3. Walls / beams

**Goal:** Separable architecture — back wall plane + beam edges in haze.

| Parameter | v1 shipped | **Designer B v2** | File |
|-----------|------------|-------------------|------|
| `WORKSHOP_WOOD` | `#2c241c` | **`#3a3028`** | `palette.ts` |
| Wall material | unlit `ShaderMaterial` | **`MeshStandardMaterial`**, roughness **0.89**, metalness **0.03** | `workshopMaterials.ts` |
| Back wall Y center | `ROOM_HEIGHT/2 - 1.2` | **`ROOM_HEIGHT/2 - 0.8`** | `WorkshopShell.ts` |
| Beam cross-section | `0.32 × 0.24` | **`0.40 × 0.30`** | `WorkshopShell.ts` |
| Beam Y | `ROOM_HEIGHT - 1.35` | **`ROOM_HEIGHT - 1.15`** | `WorkshopShell.ts` |
| Beam emissive edge | none | **`#2a2218` @ intensity `0.04`** on top face only | `WorkshopShell.ts` |
| Vertical posts (new) | none | 2 boxes **`0.30 × 0.30 × 4.0`** at **x=±6.6, z=-2.0** | `WorkshopShell.ts` |
| `AmbientLight` | `0.095` | **`0.088`** (trade to window budget) | `Stage.ts` |
| `fill` intensity / Y | `0.42` / `1.4` | **`0.46`** / **`1.9`** | `Stage.ts` |

**Acceptance:** ceiling ROI median ≥ **0.10**; ≥ **2** beam edges detectable in webgl capture; back_wall darkRatio ≤ **0.12**.

---

### 4. Props foreground

**Goal:** ≥4 distinct silhouettes; Victorian lab scale without crowding coil.

| Parameter | v1 shipped | **Designer B v2** | File |
|-----------|------------|-------------------|------|
| Nearest hero row Z | `4.8–5.2` | **`3.8–4.6`** | `WorkshopProps.ts` |
| Nearest hero \|x\| | `3.2–3.6` | **`3.4–4.4`** | `WorkshopProps.ts` |
| Hero scale (4 nearest) | `0.75–1.2` | **`1.22–1.28`** | `WorkshopProps.ts` |
| Crate albedo | `#4a3a2c` | **`#524030`** | `WorkshopProps.ts` |
| Crate emissive catch | none | **`#1e1812` @ `0.08`** | `WorkshopProps.ts` |
| Paper tilt (hero crates) | flat | **4** papers, rotX **`0.32`**, emissive **`0.04`** | `WorkshopProps.ts` |
| Rope count | `1` | **`3`** | `WorkshopProps.ts` |
| Prop rim `PointLight` | none | **`#d8c8a8` intensity `0.22`**, range **`5.5`**, pos **`(-3.2, 1.6, 4.2)`** | `WorkshopProps.ts` or `Stage.ts` |

**Hero layout patch (full tier):**

```
{ x: -3.4, z: 3.9, scale: 1.28, rotY: 0.35 }
{ x:  3.6, z: 4.1, scale: 1.24, rotY: -0.45 }
{ x: -4.2, z: 4.5, scale: 1.22, rotY: 0.65 }
{ x:  4.0, z: 4.6, scale: 1.26, rotY: -0.30 }
```

**Acceptance:** `prop-silhouette-count-min` ≥ **4** in bottom 35%; if still 0 after P0, file camera #6 at **Z 7.65** (out of scope here).

---

### 5. Floor integration

**Goal:** Continuous stone/wood; zero checker read; dais edge visible.

| Parameter | v1 shipped | **Designer B v2** | File |
|-----------|------------|-------------------|------|
| Wood tone multiplier | `× 0.54` | **`× 0.62`** | `workshopMaterials.ts` |
| Stone tone multiplier | `× 0.52` | **`× 0.58`** | `workshopMaterials.ts` |
| `slabSize` | `5.5` | **`8.5`** | `workshopMaterials.ts` |
| Fine grain amp (grainFine coeff) | `0.016` | **`0.008`** | `workshopMaterials.ts` |
| Med grain amp | `0.011` | **`0.006`** | `workshopMaterials.ts` |
| Speckle amp | `0.018` | **`0.010`** | `workshopMaterials.ts` |
| Vignette strength | `0.20` | **`0.14`** | `workshopMaterials.ts` |
| Platform edge AO peak | `0.22` | **`0.36`** over **`0.24`** width | `workshopMaterials.ts` |
| `GRID_IDLE_DISCARD_EPS` | `0.008` | **`0.004`** | `stageConstants.ts` |
| Ground ring idle max | ~`0.04` | **`0.015`** | `Stage.ts` ground ring shader |
| Workshop floor `renderOrder` | `1` | **`0`** | `WorkshopFloor.ts` |

**Acceptance:** MANIFEST *"wood/stone floor dominates over neon grid at idle"* — no checker/moiré at 1440×900 webgl; peripheral floor luminance **0.12–0.18**.

---

## P0 / P1 priorities

| Priority | Module | Change | Why |
|----------|--------|--------|-----|
| **P0** | `workshopMaterials.ts` | Floor de-grid: slab **8.5**, grain halved, AO lip **0.36** | v1 #1 blocker — checker beats stone in capture |
| **P0** | `workshopMaterials.ts`, `WorkshopShell.ts` | **`MeshStandardMaterial`** walls + beam emissive edge | v1 shader lift insufficient; wasted window photons |
| **P0** | `WorkshopProps.ts` | Hero row z **3.8–4.6**, scale **1.22–1.28**, rim light **0.22** | Zero silhouettes at idle |
| **P0** | `WorkshopShell.ts`, `WorkshopLighting.ts` | Shaft **0.18**, spill dir **0.30**, emissive **0.64** | Spill story missing in v1 capture |
| **P1** | `stageConstants.ts`, `Stage.ts` | Fog inversion: base **0.038**, idle **0.030**, lerp **0.42** | After P0 lights; depth without grey crush |
| **P1** | `WorkshopShell.ts` | Vertical posts, beam resize/Y, back wall Y | Beam silhouette reinforcement |
| **P1** | `WorkshopFloor.ts` | `renderOrder` **0**, optional riser lip mesh | Layering + dais read |
| **P2** | `WorkshopShell.ts` | Mullion 3×2 (if A spec not merged) | Pane identity — not B's P0 |
| **P2** | `Camera.ts` (#6) | Idle Z **7.65** FOV **38** | Last resort if props still miss |

---

## Top 5 changes (ranked)

| Rank | Change | Numeric headline | vs Designer A |
|------|--------|------------------|---------------|
| **1** | **Lit wall material swap** | `MeshStandardMaterial` r**0.89**; wood **`#3a3028`**; beam emissive **`0.04`** | **Disagree** — A keeps shader `×1.18` path |
| **2** | **Floor de-grid pass** | slab **`8.5`**, fine grain **`0.008`**, wood **`×0.62`** | **Disagree** — A targets slab **`7.0`**, grain **`0.022`** |
| **3** | **Props forward + scale** | z **`3.8–4.6`**, scale **`1.28`**, rim **`0.22`** | **Disagree** — A z **`4.2–4.8`**, scale **`1.20`** |
| **4** | **Shaft + spill system** | opacity **`0.18`**, spill dir **`0.30`**, shaft Z **`+1.4`** | **Disagree** — A shaft **`0.14`**, spill **`0.24`** |
| **5** | **Fog inversion (post-lights)** | idle density **`0.030`**, lerp **`0.42`**, base **`0.038`** | **Disagree** — A raises to **`0.048`** |

---

## Score projection

| Region | v1 post (B) | v2 post (est.) |
|--------|-------------|----------------|
| Windows | 2.5 | **3.5** |
| Fog/haze | 2.0 | **3.0** |
| Walls/beams | 1.5 | **3.0** |
| Props FG | 1.0 | **3.5** |
| Floor | 1.5 | **3.5** |
| **Weighted step-01** | **2.7** | **3.5** |

Rows still **partial** at 3.5: fog (no true volumetrics), walls (silhouette not brick texture), camera (VOID preset). **4.0+** needs volumetric ray post, workbench dressing, camera #6 — defer beyond v2.

---

## Designer B sign-off criteria

- [ ] Webgl `step-01`: back wall plane + ≥2 beam edges readable
- [ ] No checker/tile/moiré floor at idle 1440×900
- [ ] ≥4 foreground prop silhouettes in bottom 35%
- [ ] Window cool spill visible on back wall (not pane-only)
- [ ] Coil/torus read unchanged (no washout)
- [ ] Re-capture: `click00-step-01-webgl.png` in `workshop-env-v2/` folder
- [ ] Lite tier: proportional reductions (emissive **0.50**, fog idle **0.024**, 4 crates scale **1.05**)

---

## Verify

```bash
npm run dev -- -p 3025
# capture harness TBD — mirror workshop-env-v1/capture-step01.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01.mjs
```

Cite MANIFEST frame **`step-01`** in PR description. Screenshot gate overrides `pr21.json` PASS.
