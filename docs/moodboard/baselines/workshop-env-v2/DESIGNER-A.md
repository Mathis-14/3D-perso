# Designer A — Workshop Environment v2 Tuning Card

**Baseline:** `workshop-env-v2` (inherits `workshop-env-v1` @ composite **2.5 / 5**)  
**Frame:** `step-01`  
**Ref:** `docs/moodboard/baselines/workshop-env-v1/ref-step-01-intro-idle.jpg`  
**Canonical ref:** `docs/moodboard/v1/step-01-intro-idle.jpg`  
**Camera preset:** Void idle `(0, 1.15, 7.2)` FOV 42 — **unchanged this pass** (camera smoke deferred)  
**Score target:** **3.5 / 5** composite (from v1 post **2.5**; Fidelity A **3.0**, Designer A recheck **2.5**)  
**Sources:** `workshop-env-v1/REPORT.md`, `DESIGNER-A-RECHECK.md`, `FIDELITY-A.md`, `workshopMaterials.ts`, `WorkshopProps.ts`, `WorkshopShell.ts`, `Stage.ts`, `WorkshopLighting.ts`

---

## Executive summary

v1 landed the **window identity** and **fog direction** (+0.5 composite) but missed the three ship blockers: **checker/moiré floor**, **invisible foreground props**, and **void-black walls/beams**. v2 is a **targeted numeric pass** on those gaps — no camera move, no volumetric god-rays, no workbench geometry.

| Region | v1 post | v2 target | Est. lift |
|--------|--------:|----------:|----------:|
| Windows | 3.0 | 3.5 | +0.5 |
| Fog / haze | 2.5 | 3.2 | +0.7 |
| Walls / beams | 2.0 | 3.0 | +1.0 |
| Props FG | 2.0 | 3.3 | +1.3 |
| Floor | 2.5 | 3.5 | +1.0 |
| **Composite** | **2.5** | **3.5** | **+1.0** |

**Coil guardrail:** torus band lum ≈ 39–64 must stay ≥ 35; no window/fill budget that washes coil crown.

---

## v1 disposition (KEEP / FIX / REVERT)

| Region | KEEP (do not regress) | FIX (v2 scope) | REVERT |
|--------|----------------------|----------------|--------|
| **Windows** | Directional **0.78**, point **0.45**, shaft opacity **0.14**, cool pane identity | Emissive **0.68**, 3×2 mullions, size **4.2×3.4**, shaft **z +1.6** / height **×0.72**, point **0.55 / range 20** | — |
| **Fog** | Idle bg lerp **0.12**, fog color lerp **0.30**, `FOG_WORKSHOP` **#1a2230** | Base **0.048**, idle multiplier **×1.0** (drop **×0.85**), lerp **0.32**, shaft×fog coupling | — |
| **Walls / beams** | Ambient **0.095**, `environmentIntensity` **0.62** | Fill **0.48** @ **y 2.1**, wood shader lift + edge AO, beam **Y 9.15**, section **0.42×0.32** | — |
| **Props** | Albedo **#4a3a2c**, `envMapIntensity` **0.35**, inward layout direction | Hero row **z 4.2–5.4**, scale **≥1.2**, emissive rim, prop `PointLight`, paper emissive **0.03**, 3 hero meshes | — |
| **Floor** | Albedo lift (*0.54/*0.52), vignette **0.20**, `gridMix 0` | `slabSize 7.0`, grain down, dais `RingGeometry`, edge AO **0.35** | — |

**Nothing to REVERT** — v1 changes are directionally correct; magnitude and missing P1 items block ship.

---

## Priority order

| Priority | Region | Change cluster | Ship gate unlocked |
|----------|--------|----------------|-------------------|
| **P0** | Floor | Kill checker/moiré + dais ring geometry | MANIFEST `color` row |
| **P0** | Props | Hero pull-in + rim light + paper glint | MANIFEST `≥2 peripheral crates` |
| **P1** | Walls / beams | Shader lift + fill bump + beam silhouette | MANIFEST `≥1 ceiling beam` |
| **P1** | Windows | Emissive **0.68** + mullion grid + shaft reposition | Window spill PARTIAL → PASS |
| **P1** | Fog | Density ceiling + shaft×fog coupling | Atmospheric depth PARTIAL → PASS |

**Defer (v3 / 4.0+):** volumetric god-rays, workbenches, multi-rope ceiling, brick texture, workshop camera Z **7.6–8.5**.

---

## Region tuning card

### 1. Windows

**Ref:** Tall grimy 6-pane industrial windows; cool blue wash; spill on back wall + floor.

| Parameter | File | v1 landed | **v2 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| Pane emissive idle base | `WorkshopShell.ts` `tickWindowIntensity` | `0.58` | **`0.68`** | Ref window band lum **74** vs capture **35** (~50% gap) |
| Pane material `emissiveIntensity` | `workshopMaterials.ts` | `0.58` | **`0.68`** | Match tick base |
| Emissive scroll boost coeff | `WorkshopShell.ts` | `0.55` | **`0.35`** | Idle must land without scroll |
| Pane `opacity` | `workshopMaterials.ts` | `0.88` | **`0.92`** | Frosted grimy glass |
| Window `DirectionalLight` intensity | `WorkshopLighting.ts` | `0.78` | **`0.82`** | Back-wall center lum **18–48** vs ref **57** |
| Window `PointLight` intensity / range | same | `0.45` / `14` | **`0.55` / `20`** | Floor spill within 3 m of center |
| Light shaft `opacity` | `WorkshopShell.ts` | `0.14` | **`0.16`** | Slight bump; primary fix is Z + fog coupling |
| Shaft depth `z` offset | same | `BACK_WALL_Z + 2.2` | **`BACK_WALL_Z + 1.6`** | Bring cones into room volume |
| Shaft height factor | same | `ROOM_HEIGHT * 0.62` | **`ROOM_HEIGHT * 0.72`** | Taller proxy to camera |
| Mullion layout | `WorkshopShell.ts` | 1×1 crosshair | **3×2 grid** (6 panes) | Bar width **`0.06`**, spacing **`width/3`** |
| `WINDOW_WIDTH` × `WINDOW_HEIGHT` | `stageConstants.ts` | `3.6` × `2.4` | **`4.2` × `3.4`** | Ref tall industrial proportion |

**Acceptance cue:** Window ROI lum ≥ **48** (from **35**); back-wall spill within 2 m of each window ≥ **8%** `WINDOW_LIGHT` tint vs void.

**Expected lift:** **3.0 → 3.5** (+0.5) — composition row spill; not full ref lum **74** without camera.

---

### 2. Fog / haze

**Ref:** Thick blue-cyan particulate; depth falloff; shafts survive atmosphere.

| Parameter | File | v1 landed | **v2 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| `FOG_BASE_DENSITY` | `stageConstants.ts` | `0.044` | **`0.048`** | Designer A bar; visible at z≈7.2 |
| Idle density multiplier | `Stage.ts` tick | `fogBaseDensity * 0.85` → **0.037** | **`fogBaseDensity * 1.0`** → **0.048** | Stop crushing idle haze |
| Idle fog color lerp → `WINDOW_LIGHT` | `Stage.ts` | `0.30` | **`0.32`** | Match v1 Designer A card |
| Idle `scene.background` lerp | `Stage.ts` | `0.12` | **`0.12`** (KEEP) | Already landed |
| `FOG_WORKSHOP` | `palette.ts` | `#1a2230` | **`#1a2230`** (KEEP) | Already landed |
| Shaft × fog coupling | `WorkshopShell.ts` tick | none | **`shaftOpacity * (1.0 + fogDensity * 8)`** | Shafts survive fog stack at idle |
| Lite `FOG_BASE_DENSITY_LITE` | `stageConstants.ts` | `0.036` | **`0.040`** | Proportional to full lift |

**Acceptance cue:** Back wall at `BACK_WALL_Z` visibly softer than coil; side crate at z≈5.0 shows ≥ **15%** luminance falloff vs z≈4.5.

**Expected lift:** **2.5 → 3.2** (+0.7) — “thick haze” read still proxy-only; 4.0+ needs volumetrics.

---

### 3. Walls / beams

**Ref:** Stone/brick mass; readable beam edges; perimeter posts in silhouette.

| Parameter | File | v1 landed | **v2 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| Wall shader albedo lift | `workshopMaterials.ts` | `grain * 1.18` only | **`uWoodColor * 1.18 + vec3(0.04, 0.035, 0.03)`** | Back-wall center lum **18** — swallowed |
| Wall grain amplitude | same | `0.03` | **`0.022`** | Reduce wall moiré (checker on back wall in capture) |
| Wall grain frequency | same | `sin(x*14)*sin(y*11)` | **`sin(x*9)*sin(y*7)`** | Lower freq = less screen-space beat |
| Vertical edge AO | same fragment | none | **`0.08 * smoothstep(0, 0.4, abs(fract(vWorldPos.x*0.5)-0.5))`** | Post/beam separation |
| Material response | same | unlit `ShaderMaterial` | **`MeshStandardMaterial` roughness `0.92`** OR keep shader + add rim term | Beams need light response |
| Beam `beamY` | `WorkshopShell.ts` | `ROOM_HEIGHT - 1.35` → **8.65** | **`ROOM_HEIGHT - 0.85` → **9.15** | Currently fog-eaten (beam ROI lum **16**) |
| Beam cross-section | same | `0.32 × 0.24` | **`0.42 × 0.32`** | Silhouette vs void |
| Beam emissive edge | same | none | **`#2a2418` @ intensity `0.04`** on top face only | Ceiling edge read without flattening |
| Periphery `AmbientLight` | `Stage.ts` | `0.095` | **`0.095`** (KEEP) | Already at Designer A bar |
| `fill` intensity | `Stage.ts` | `0.42` | **`0.48`** | Wood warmth under cool key |
| `fill` position `y` | same | `1.4` | **`2.1`** | Ceiling-skylight bounce proxy |
| `rim` intensity | same | `0.62` | **`0.58`** | Trade 0.04 to window budget |

**Acceptance cue:** Ceiling beam ROI lum ≥ **28**; back wall top edge discernible above coil crown.

**Expected lift:** **2.0 → 3.0** (+1.0) — silhouette only; no brick texture.

---

### 4. Props (foreground)

**Ref:** Dense crates, papers, rope in lower third; matte weathered wood.

| Parameter | File | v1 landed | **v2 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| Hero crate `z` range | `WorkshopProps.ts` | `4.8`–`5.2` (6 entries) | **`4.2`–`5.4`** | Enter frustum at void camera Z≈7.2 |
| Hero crate `|x|` range | same | `3.2`–`4.0` | **`3.0`–`4.8`** | Lower-left/right periphery |
| Hero crate `scale` minimum | same | `0.75`–`1.2` | **`1.2`–`1.35`** (hero row) | Silhouette above floor noise |
| Crate albedo | same | `#4a3a2c` | **`#4a3a2c`** (KEEP) | Already landed |
| Crate `emissive` | same | `0` | **`#1a1410` @ intensity `0.06`** | Window catch on edges |
| Crate `envMapIntensity` | same | `0.35` | **`0.42`** | Slight specular separation |
| Paper `emissive` | same | `0` | **`0.03`** on `#e8e4dc` | Ref aged parchment glint |
| Paper placement | same | 8 on far crates | **6 on hero crates** (indices 0–5) | Visible at idle |
| Hero non-instanced meshes | same | `0` | **`3`** (open lid, tilted stack, floor rope coil) | Silhouette variety |
| Prop rim `PointLight` | `Stage.ts` or props | none | **`#d4c4a8` intensity `0.18` range `6` at `(-3.5, 1.8, 4.8)`** | Foreground separation |
| Mirror rim (right) | same | — | **`(3.5, 1.8, 4.8)` intensity `0.14`** | Asymmetric spill OK |

**Hero row layout patch (full tier):**

```
{ x: -3.6, z: 4.4, scale: 1.25, rotY: 0.4 }
{ x:  3.8, z: 4.6, scale: 1.20, rotY: -0.5 }
{ x: -4.8, z: 5.0, scale: 1.15, rotY: 0.7 }
{ x:  4.6, z: 5.2, scale: 1.22, rotY: -0.3 }
{ x: -3.2, z: 4.2, scale: 1.30, rotY: 0.55 }
{ x:  3.2, z: 4.2, scale: 1.28, rotY: -0.65 }
```

**Acceptance cue:** DOM-off webgl: ≥ **2** crate silhouettes in bottom **35%**; ≥ **1** paper glint; lower-left/right ROI lum **29 → 38+** with shape peaks.

**Expected lift:** **2.0 → 3.3** (+1.3) — biggest single gate unlock if P0.

---

### 5. Floor integration

**Ref:** Continuous dark stone/wood; raised two-step dais; window spill; **no grid/checker**.

| Parameter | File | v1 landed | **v2 target** | Rationale |
|-----------|------|-----------|---------------|-----------|
| Wood tone multiplier | `workshopMaterials.ts` | `* 0.54` | **`* 0.58`** | Brighter idle read |
| Stone tone multiplier | same | `* 0.52` | **`* 0.54`** | MANIFEST: wood/stone dominates |
| `slabSize` | same | `5.5` | **`7.0`** | Kill tile/moiré beat (primary P0) |
| `grainFine` amp × freq | same | `0.016 @ 18/14` | **`0.008 @ 12/9`** | High-freq moiré source |
| `grainMed` amp | same | `0.011` | **`0.007`** | — |
| `speckle` scale | same | `hash(floor(xz * 48))` | **`hash(floor(xz * 28))`** | Reduce screen-space sparkle grid |
| Total grain budget | same | ~`0.034` | **`0.018`** | Distance-stable surface |
| `vignette` strength | same | `0.20` | **`0.18`** | Periphery floor must read |
| Platform edge AO band | same | `0.22` / `0.35` width | **`0.35` / `0.28` width** | Visible dais lip |
| `PLATFORM_CLEAR_RADIUS` | `stageConstants.ts` | `1.35` | **`1.42`** | Match pedestal silhouette |
| Dais geometry | `WorkshopFloor.ts` | Plane only | **`RingGeometry` inner `1.35` outer `1.62` height `0.06` y `+0.03`** | Ref two-step platform |
| Floor window spill tint | floor shader | none | **`+ vec3(0.012, 0.018, 0.028) * windowSpillMask`** | Cool bounce near center |
| Grid at idle | `groundVisualPolicy.ts` | `gridMix: 0` ✓ | **No change** | Neon grid not culprit |

**Acceptance cue:** No checker/tile pattern at 1440×900 webgl; floor rgb mid-tone ≥ **`28,26,24`** at `(x,z)=(2,3)`; platform ring visible as value step.

**Expected lift:** **2.5 → 3.5** (+1.0) — unblocks MANIFEST `color` if moiré eliminated.

---

## Implementation map

| Priority | Module | Touch |
|----------|--------|-------|
| **P0** | `workshopMaterials.ts`, `WorkshopFloor.ts` | Floor slab/grain/speckle + dais ring |
| **P0** | `WorkshopProps.ts`, `Stage.ts` | Hero layout + rim lights + paper emissive |
| **P1** | `workshopMaterials.ts`, `WorkshopShell.ts` | Wall shader + beams + mullions |
| **P1** | `WorkshopShell.ts`, `WorkshopLighting.ts` | Window emissive/shaft/point |
| **P1** | `Stage.ts`, `stageConstants.ts` | Fog density + idle multiplier |

**Verify:** `npm run typecheck`; capture `step-01` desktop 1440×900 webgl + full; probe `canvas-clip.png` region luminance vs v1 `probe.json`.

---

## Top 5 changes (ranked)

| Rank | Numeric change | Region | Impact | Effort |
|------|----------------|--------|--------|--------|
| **1** | **`slabSize` `5.5` → `7.0`**, grain budget **`0.034` → `0.018`**, speckle freq **`48` → `28`** | Floor | Unblocks `color` row; kills #1 recheck gap | S |
| **2** | Hero crates **`z 4.2–5.4`**, scale **`≥1.2`**, prop rim **`PointLight 0.18`**, paper emissive **`0.03`** | Props | Unblocks `≥2 peripheral crates` gate | M |
| **3** | Window emissive idle **`0.58` → `0.68`**, point **`0.45/14` → `0.55/20`**, shaft **`z +1.6`**, height **`×0.72`** | Windows | Closes spill lum gap (~50% of ref) | S |
| **4** | Fill **`0.42` → `0.48`** @ **`y 2.1`**, beam **`Y 9.15`**, section **`0.42×0.32`**, wall shader **`×1.18 + offset`** | Walls | Beam silhouette + back-wall read | M |
| **5** | Fog base **`0.044` → `0.048`**, idle multiplier **`×0.85` → `×1.0`**, shaft×fog **`×(1 + density×8)`** | Fog | Atmospheric depth + shaft survival | S |

---

## Score projection

| Region | v1 post | v2 est. | Δ |
|--------|--------:|--------:|--:|
| Windows | 3.0 | 3.5 | +0.5 |
| Fog / haze | 2.5 | 3.2 | +0.7 |
| Walls / beams | 2.0 | 3.0 | +1.0 |
| Props FG | 2.0 | 3.3 | +1.3 |
| Floor | 2.5 | 3.5 | +1.0 |
| **step-01 composite** | **2.5** | **3.5** | **+1.0** |

Rows still **partial** at 3.5: camera (void Z keeps torus high), geometry (dais lip only), walls (silhouette not brick). **4.0+** needs workbenches, multi-rope ceiling, volumetric rays — defer.

---

## Designer A sign-off criteria

- [ ] Webgl `step-01`: back wall + window glow readable (back-wall lum ≥ **35**)
- [ ] No checker/tile floor or back-wall moiré at idle
- [ ] ≥ 2 foreground crate silhouettes in bottom 35%
- [ ] Cool haze visible between camera and back wall
- [ ] Coil/torus read unchanged (lum ≥ **35**, no washout)
- [ ] Lite tier: proportional reductions (emissive **`0.48`**, fog **`0.040`**, 4 crates, no hero meshes)

---

## Capture artifacts (v2)

| File | Role |
|------|------|
| `capture-step01-webgl.png` | DOM-off ship gate |
| `capture-step01-full.png` | DOM-on context |
| `canvas-clip.png` | Region luminance probes |
| `probe.json` | vs v1 baseline table |

Regenerate from v1 harness pattern after implementation.
