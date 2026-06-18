# Designer A — Workshop Environment Idle Tuning Card

**Baseline:** `workshop-env-v1`  
**Frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Camera preset:** Workshop idle — `(0, 1.15, 8.50)` FOV 42  
**Score target:** **3.5 / 5** (from current ~2.0 aggregate; partial pass on composition + color)  
**Sources:** agent-07 (shell), agent-08 (lighting), agent-09 (fog), agent-10 (props), agent-11 (floor), MANIFEST `step-01` acceptance rows

---

## Ref read (step-01)

Victorian industrial lab: coil on a raised circular stone dais, cool crepuscular window practicals and overhead spill through thick blue-cyan haze. Perimeter is readable — grimy multi-pane windows, dark timber/stone walls, ceiling beams, dense foreground clutter (crates, rope, aged papers). Floor is a continuous dark worn stone/wood surface, not a grid. Workshop volume must be legible at idle without arcs or overload VFX.

**MANIFEST gates for 3.5:**

| Row | 3.5 bar |
|-----|---------|
| composition | Back wall silhouette + at least one window glow spill visible; coil centered |
| color | Cool blue identity; wood/stone floor beats void black; no checker read |
| geometry | Platform @ `FLOOR_Y=-0.85`; torus read preserved |
| vfx / dom | Unchanged — idle grid/breathe off; copy legible |

---

## Current vs target (code baseline)

| Region | Current (audit) | 3.5 target read |
|--------|-----------------|-----------------|
| Windows | Flat grey panes, crosshair mullions, no spill | Grimy cool panes, soft glow on back wall + floor |
| Fog/haze | Uniform black void; `FogExp2` invisible | Perceptible cool haze; back wall recedes; shafts visible |
| Walls/beams | Planes swallowed by darkness; beams invisible | Back wall + 1–2 beam edges readable in haze |
| Props FG | 12 crates exist but out of frame / crushed | 2–4 crates + papers in lower periphery |
| Floor | Dark procedural surface; weak dais; no window bounce | Continuous stone/wood; raised platform lip visible |

---

## Region tuning card

### 1. Windows

**Ref:** Tall grimy multi-pane industrial windows; soft cool-blue fill; no hard shadows; weathered dark frames.

| Parameter | File | Current | **Designer A target** | Rationale |
|-----------|------|---------|----------------------|-----------|
| Window emissive idle base | `WorkshopShell.ts` `tickWindowIntensity` | `0.42` (full) | **`0.68`** | Ref panes are a primary light source, not grey quads |
| Emissive scroll boost coeff | same | `0.55` | **`0.35`** | Idle must land without scroll; cap peak ~`0.95` |
| Pane material initial `emissiveIntensity` | `workshopMaterials.ts` | `0.48` | **`0.68`** | Match tick base |
| Pane `opacity` | same | `0.88` | **`0.94`** | Frosted/grimy glass read |
| Light shaft `opacity` | `WorkshopShell.ts` | `0.04` | **`0.14`** | Below threshold today; ref god-ray proxy minimum |
| Shaft depth `z` offset | same | `BACK_WALL_Z + 2.8` | **`BACK_WALL_Z + 1.6`** | Bring spill into room volume |
| Shaft height factor | same | `ROOM_HEIGHT * 0.55` | **`ROOM_HEIGHT * 0.72`** | Taller cones to camera |
| Window `DirectionalLight` intensity | `WorkshopLighting.ts` | `0.52` | **`0.82`** | Wall/floor spill for volume read |
| Window `PointLight` intensity / range | same | `0.35` / `14` | **`0.55` / `20`** | Localize glow on frame + near floor |
| Mullion layout | `WorkshopShell.ts` | Single cross (1×1) | **3×2 grid** (6 panes) | Match ref multi-pane; bar width `0.06`, spacing `width/3` |
| `WINDOW_WIDTH` × `WINDOW_HEIGHT` | `stageConstants.ts` | `3.6` × `2.4` | **`4.2` × `3.4`** | Taller grimy industrial proportion |

**Acceptance cue:** At idle webgl capture, cool tint visible on back wall within 2 m of each window; floor within 3 m of center shows `WINDOW_LIGHT` tint ≥ 8% vs void black.

---

### 2. Fog / haze

**Ref:** Thick desaturated blue-cyan haze; depth falloff; light shafts visible at center; periphery props fade.

| Parameter | File | Current | **Designer A target** | Rationale |
|-----------|------|---------|----------------------|-----------|
| `FOG_BASE_DENSITY` | `stageConstants.ts` | `0.038` | **`0.048`** | Idle haze must be visible at z≈8.5 |
| Idle density multiplier | `Stage.ts` tick | `fogBaseDensity * 0.85` → `0.0323` | **`fogBaseDensity * 1.0`** → `0.048` | Stop crushing idle atmosphere |
| Idle fog color lerp → `WINDOW_LIGHT` | `Stage.ts` | `0.15` | **`0.32`** | Cool cyan haze per ref |
| Idle `scene.background` | `Stage.ts` | `FOG_WORKSHOP` static | **Lerp `FOG_WORKSHOP` → `WINDOW_LIGHT` at `0.12`** | Avoid uniform black void |
| `FOG_WORKSHOP` token | `palette.ts` | `#141820` | **`#1a2230`** (idle only) | Slightly lifted floor/wall separation |
| Shaft + fog coupling | `WorkshopShell.ts` | Decoupled | **Multiply shaft opacity by `1.0 + fogDensity * 8`** in tick | Shafts survive fog stack |

**Acceptance cue:** Back wall at `BACK_WALL_Z` visibly softer than coil silhouette; side crate at z≈5.0 shows ≥ 15% luminance falloff vs z≈4.5.

**Out of scope for v1:** True volumetric god-rays (post pass or cone stack). Proxy shafts + `FogExp2` must carry step-01 to 3.5.

---

### 3. Walls / beams

**Ref:** Rough stone/brick, low spec; dark vertical posts; edge highlights only; deep shadow masses.

| Parameter | File | Current | **Designer A target** | Rationale |
|-----------|------|---------|----------------------|-----------|
| `WORKSHOP_WOOD` albedo lift (shader) | `workshopMaterials.ts` | `uWoodColor` raw | **`uWoodColor * 1.18 + vec3(0.04, 0.035, 0.03)`** | Walls readable under window spill |
| Grain amplitude | same | `0.03` | **`0.045`** | Texture without game-dev stripe |
| Vertical edge AO | same fragment | none | **`0.08 * smoothstep(0, 0.4, abs(fract(vWorldPos.x*0.5)-0.5))`** on back wall | Post/beam separation |
| Back wall `y` center | `WorkshopShell.ts` | `ROOM_HEIGHT/2 - 1.2` → `3.8` | **`ROOM_HEIGHT/2 - 0.6` → `4.4`** | Align with window center `WINDOW_Y=3.2` |
| Beam `beamY` | same | `ROOM_HEIGHT - 1.35` → `8.65` | **`ROOM_HEIGHT - 0.85` → `9.15`** | Beams currently fog-eaten |
| Beam cross-section | same | `0.32 × 0.24` | **`0.42 × 0.32`** | Silhouette vs void |
| Periphery `AmbientLight` | `Stage.ts` | `0.065` | **`0.092`** | Minimum wall read |
| `fill` (warm bounce) intensity | `Stage.ts` | `0.34` | **`0.48`** | Wood warmth under cool key |
| `fill` position `y` | same | `1.4` | **`2.1`** | Ceiling-skylight bounce proxy |
| `rim` intensity (coil-safe) | same | `0.62` | **`0.58`** | Trade 0.04 to window budget; net periphery +0.06 |

**Acceptance cue:** Webgl capture: back wall top edge and at least one ceiling beam edge discernible above coil crown; not full brick detail — silhouette only.

---

### 4. Props (foreground)

**Ref:** Dense clutter framing coil — crates, coiled rope, aged papers in lower third; matte weathered wood.

| Parameter | File | Current | **Designer A target** | Rationale |
|-----------|------|---------|----------------------|-----------|
| Nearest crate `z` (hero row) | `WorkshopProps.ts` `FULL_CRATE_LAYOUT` | `4.6`–`7.0` | **`4.2`–`5.4`** (pull 6 entries inward) | Enter frustum at workshop camera |
| Nearest crate `|x|` (hero row) | same | `2.4`–`6.2` | **`3.0`– `4.8`** | Lower-left/right periphery |
| Crate albedo | same | `#362a20` | **`#4a3c30`** | Above void black |
| Crate `emissive` | same | `0` | **`#1a1410` @ intensity `0.06`** | Window catch on edges |
| Hero crate count (non-instanced) | same | `0` | **`3`** (open lid, tilted stack, rope coil) | Silhouette variety |
| Paper instances visible at idle | same | `8` (on far crates) | **`6` on hero crates** + **`emissive 0.03`** `#e8e4dc` | Ref aged parchment catch light |
| Rope curves | same | `1` small tube | **`3`** tubes (floor coil + 1 hanging) | Ref density minimum |
| Prop-specific rim | `Stage.ts` or props | none | **Add `PointLight` `#d4c4a8` intensity `0.18` range `6` at `(-3.5, 1.8, 4.8)`** | Foreground separation |

**Layout patch (hero row, full tier):**

```
{ x: -3.6, z: 4.4, scale: 1.1, rotY: 0.4 }
{ x:  3.8, z: 4.6, scale: 1.0, rotY: -0.5 }
{ x: -4.8, z: 5.0, scale: 0.95, rotY: 0.7 }
{ x:  4.6, z: 5.2, scale: 1.05, rotY: -0.3 }
```

**Acceptance cue:** DOM-off webgl: ≥ 2 crate silhouettes visible in bottom 35% of frame; ≥ 1 paper glint.

---

### 5. Floor integration

**Ref:** Continuous dark stone/wood; raised two-step circular dais; debris at platform edge; window spill on floor.

| Parameter | File | Current | **Designer A target** | Rationale |
|-----------|------|---------|----------------------|-----------|
| Wood tone multiplier | `workshopMaterials.ts` floor shader | `* 0.48` | **`* 0.58`** | Brighter idle read |
| Stone tone multiplier | same | `* 0.44` | **`* 0.54`** | MANIFEST: wood/stone dominates |
| `slabSize` | same | `5.5` | **`7.0`** | Kill any residual tile moiré |
| `grain` total amp | same | ~`0.034` | **`0.022`** | Less high-freq at distance |
| `vignette` strength | same | `0.28` | **`0.18`** | Periphery floor must read |
| Platform edge AO band | same | `0.22` over `0.35` width | **`0.35` over `0.28` width** | Visible dais lip |
| `PLATFORM_CLEAR_RADIUS` | `stageConstants.ts` | `1.35` | **`1.42`** | Match pedestal silhouette |
| Dais geometry | `WorkshopFloor.ts` | Plane only | **Add `RingGeometry` riser: inner `1.35` outer `1.62` height `0.06` y `+0.03`** | Ref two-step platform |
| Floor `roughness` (lite fallback) | `workshopMaterials.ts` | `0.88` | **`0.82`** | Slight window specular |
| Grid at idle | `groundVisualPolicy.ts` | `gridMix: 0` ✓ | **No change** | Keep; verify `GRID_IDLE_DISCARD_EPS` |

**Acceptance cue:** Floor rgb mid-tone ≥ `28,26,24` at `(x,z)=(2,3)` in webgl capture; platform ring visible as value step; no checker/tile pattern at 1440×900.

---

## Implementation map

| Priority | Module | Touch |
|----------|--------|-------|
| P0 | `WorkshopLighting.ts`, `WorkshopShell.ts`, `Stage.ts` | Window intensity + fog idle |
| P0 | `workshopMaterials.ts`, `WorkshopFloor.ts` | Floor albedo + dais ring |
| P1 | `WorkshopProps.ts` | Hero layout + materials |
| P1 | `WorkshopShell.ts`, `workshopMaterials.ts` | Mullion grid + wall lift |
| P2 | `palette.ts` | Idle-only `FOG_WORKSHOP` lift |

**Verify:** `npm run typecheck`; capture harness `step-01` desktop + webgl @ 1440×900; compare to `docs/moodboard/v1/step-01-intro-idle.jpg`.

---

## Top 5 changes (ranked)

| Rank | Change | Impact | Effort |
|------|--------|--------|--------|
| **1** | **Window lighting budget:** directional `0.52→0.82`, point `0.35→0.55`, emissive idle `0.42→0.68`, shaft opacity `0.04→0.14` | Unlocks composition + color rows; single biggest idle failure | M |
| **2** | **Idle fog lift:** density `0.0323→0.048`, fog color lerp `0.15→0.32`, background tint | Depth + volume read; pairs with window spill | S |
| **3** | **Floor material + dais ring:** albedo `+20%`, slab `7.0`, ring geometry `1.35–1.62` | Fixes MANIFEST "wood/stone dominates"; kills checker read | M |
| **4** | **Foreground prop pull-in:** hero crates to `z 4.2–5.4`, albedo lift, 3 silhouettes | Establishes lab scale in lower third | M |
| **5** | **Wall/beam periphery exposure:** ambient `0.065→0.092`, fill `0.34→0.48`, beam Y/lowering, wood shader `×1.18` | Back wall + beam silhouette without flattening coil drama | S |

---

## Score projection

| Region | Pre | Post (est.) |
|--------|-----|-------------|
| Windows | 2.0 | 3.5 |
| Fog/haze | 2.0 | 3.5 |
| Walls/beams | 2.0 | 3.0 |
| Props FG | 2.0 | 3.5 |
| Floor | 2.0 | 3.5 |
| **step-01 composite** | **~2.0** | **~3.5** |

Rows still **partial** at 3.5: camera (unchanged), geometry (dais lip only, no full Victorian dressing), walls (silhouette not brick texture). **4.0+** needs workbenches, multi-rope ceiling dressing, and volumetric ray post — defer to `workshop-env-v2`.

---

## Designer A sign-off criteria

- [ ] Webgl `step-01`: back wall + window glow readable
- [ ] No checker/tile floor at idle
- [ ] ≥ 2 foreground crate silhouettes
- [ ] Cool haze visible between camera and back wall
- [ ] Coil/torus read unchanged (no washout)
- [ ] Lite tier: proportional reductions (emissive `0.48`, fog `0.040`, 4 crates)
