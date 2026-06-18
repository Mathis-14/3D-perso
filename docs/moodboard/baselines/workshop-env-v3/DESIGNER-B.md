# Designer B — Workshop Env v3 Idle Tuning Card

**Date:** 2026-06-18  
**Designer:** B (independent)  
**Baseline:** `workshop-env-v2` post-ship (B recheck **3.1 / 5**)  
**Frame:** `step-01` (`docs/moodboard/v1/step-01-intro-idle.jpg`)  
**Capture baseline:** `docs/moodboard/baselines/workshop-env-v2/capture-step01-b-webgl.png`  
**Code:** `src/three/scenes/environment/WorkshopProps.ts`, `WorkshopLighting.ts`, `Stage.ts`, `workshopMaterials.ts`  
**Score target:** **3.5 / 5** weighted step-01 (from **3.1** post-v2)  
**Ship gate focus:** **props row PASS** — `propPeaks.total` ≥ **4**; ≥ **4** edge-separated silhouettes in bottom **35%**  
**Camera preset:** Hold `VOID_PRESET` `(0, 1.00, 7.20)` FOV **36**; camera #6 only if P0 props miss after re-capture

---

## v2 post-read (why v3 exists)

v2 proved the lighting-first thesis — lit walls, 3×2 mullions, window spill, and floor de-grid landed. **Props gate still FAIL** on every lens:

| Blocker | v2 evidence | v3 mandate |
|---------|-------------|------------|
| Zero prop peaks | `probe-bands.json` `propPeaks.total` **0** | Hard-edged hero meshes + forward pull + rim; not layout-only |
| Soft periphery masses | Corner Δlum **≥0.13** PASS but no shape | Scale + Z + contrast over luminance band compliance |
| Hero Z overshoot | Landed **4.4–4.8** vs B card **3.8–4.6** | Pull **0.6 m** closer than v2 landed |
| Hero scale undershoot | Landed **1.15–1.28** vs B **1.22–1.28** | Floor **1.40–1.42** on four nearest heroes |
| Rim insufficient | `0.22` @ `(±3.2, 1.6, 4.4)` | **0.34** asymmetric pair + prop-only fill |
| Fog homogenization | Idle **×0.92** → **0.042** vs B **×0.78** | Lower idle density after props land — recover depth for B bar |

Fidelity A composite **3.5** and PLAN code gates **SHIP** do **not** override B props FAIL. v3 is a **props-first** pass; windows/walls/floor are **HOLD** unless regression.

---

## vs Designer A (expected v3 divergences)

Designer A will likely prioritize: prop rim **`0.28+`**, hero scale **`≥1.35`** at z **`4.2–5.0`**, **`2–3`** non-instanced box proxies, fog idle **`×0.85`**, ship gate **`propPeaks ≥ 2`**, optional camera **`(0, 1.15, 7.6)`** FOV **38**.

Designer B **intentionally differs** on these numeric axes:

| Parameter | Designer A (expected v3) | **Designer B v3** | Rationale |
|-----------|--------------------------|-------------------|-----------|
| Hero prop Z row | `4.2–5.0` | **`3.4–3.9`** | v2 proved distance beats rim at VOID Z=7.2 |
| Hero prop scale (4 nearest) | `≥1.35` | **`1.40–1.42`** | Silhouette area > emissive catch at same Z |
| Prop rim `PointLight` intensity | `0.28` | **`0.34`** | Edge separation for peak scan; A's 0.28 still yielded peaks **0** |
| Prop rim range | `6.0` | **`4.2`** | Tighter falloff = harder prop/floor edge |
| Non-instanced hero meshes | `2–3` soft boxes | **`5`** hard `BoxGeometry`, `flatShading: true` | Peak detector needs edge discontinuities |
| Fog idle multiplier | `×0.85` → ~`0.039` | **`×0.78`** → ~`0.036` | B depth bar; run after props P0 |
| Ship gate prop peaks | `≥2` (A bar) | **`≥4`** (B bar) | PLAN "≥2 crates" is floor; B sign-off is strict |
| Ambient trade for prop contrast | hold `0.095` | **`0.088`** | Local prop read without coil washout |

---

## Per-region score targets

| Region / MANIFEST row | v2 post (B) | **v3 target** | Gate |
|-----------------------|-------------|---------------|------|
| **Props FG** | 2.5 | **3.5** | `propPeaks.total` ≥ **4**; silhouettes ≥ **4** bottom 35% |
| **Windows** | 3.5 | **3.5** | HOLD — no regression; window_left ≥ **0.24** |
| **Walls / beams** | 3.0 | **3.0** | HOLD — lit wall + beam Δ ≥ **0.25** |
| **Fog / haze** | 2.5 | **3.0** | idle **`×0.78`**; upper_third darkRatio ≥ **0.04** |
| **Floor** | 3.0 | **3.2** | HOLD + `slabSize **8.5**`, speckle **`0.010`** |
| composition (weighted) | 3.5 | **3.5** | props readable unlocks row |
| color (weighted) | 3.0 | **3.0** | HOLD |
| geometry / vfx / dom | 3.0 / 4.0 / 4.5 | **hold** | no regression |
| **Weighted step-01** | **3.1** | **3.5** | props gate is sole ship blocker |

---

## Region tuning card

### 1. Props foreground — **P0 sole focus**

**Goal:** ≥4 edge-separated silhouettes; `propPeaks.total` ≥ **4** at Y scan **648** (1440×900 webgl). v2 had contrast without shape — v3 optimizes **geometry + placement + rim**, not albedo alone.

| Parameter | v2 landed | **Designer B v3** | File |
|-----------|-----------|-------------------|------|
| Nearest hero row Z | `4.4–4.8` | **`3.4–3.9`** | `WorkshopProps.ts` |
| Nearest hero \|x\| | `3.4–4.2` | **`3.2–4.0`** | `WorkshopProps.ts` |
| Hero scale (4 nearest) | `1.18–1.28` | **`1.40–1.42`** | `WorkshopProps.ts` |
| Mid-row hero scale | `1.15–1.22` | **`1.28–1.32`** | `WorkshopProps.ts` |
| Crate albedo | `#5a4838` | **`#3e3228`** | `WorkshopProps.ts` |
| Crate `roughness` | `0.92` | **`0.98`** | `WorkshopProps.ts` |
| Crate `flatShading` | `false` | **`true`** on hero meshes only | `WorkshopProps.ts` |
| Crate emissive catch | `#1a1410` @ `0.08` | **`#0e0c0a` @ `0.12`** | `WorkshopProps.ts` |
| `envMapIntensity` | `0.48` | **`0.32`** | `WorkshopProps.ts` |
| Paper count (hero) | 6 scattered | **4** on indices 0–3, rotX **`0.38`**, emissive **`0.06`** | `WorkshopProps.ts` |
| Non-instanced hero boxes | `3` @ scale `1.15` | **`5`** @ scale **`1.38`**, hard normals | `WorkshopProps.ts` |
| Prop rim L intensity / range | `0.22` / `5.5` | **`0.34` / `4.2`** | `WorkshopLighting.ts` |
| Prop rim R intensity / range | `0.22` / `5.5` | **`0.26` / `4.8`** | `WorkshopLighting.ts` |
| Prop rim L position | `(-3.2, 1.6, 4.4)` | **`(-3.0, 1.45, 3.7)`** | `WorkshopLighting.ts` |
| Prop rim R position | `(3.2, 1.6, 4.4)` | **`(3.4, 1.55, 3.9)`** | `WorkshopLighting.ts` |
| Prop fill `DirectionalLight` (new) | — | **`0.18`**, pos **`(-2.0, 2.4, 5.5)`**, color `PRACTICAL_WARM` | `WorkshopLighting.ts` |
| `AmbientLight` (trade) | `0.095` | **`0.088`** | `Stage.ts` |

**Hero layout patch (full tier) — forward + large:**

```
{ x: -3.2, z: 3.6, scale: 1.42, rotY: 0.40 }   // index 0
{ x:  3.4, z: 3.7, scale: 1.40, rotY: -0.48 }  // index 1
{ x: -3.8, z: 3.9, scale: 1.41, rotY: 0.62 }  // index 8
{ x:  3.6, z: 3.8, scale: 1.42, rotY: -0.35 }  // index 9
{ x: -4.0, z: 4.1, scale: 1.30, rotY: 0.55 }  // index 10 — depth row
{ x:  4.2, z: 4.0, scale: 1.28, rotY: -0.50 }  // index 11
```

**Non-instanced hero mesh patch (replace v2 trio):**

```
{ x: -2.9, z: 3.5, rotY: 0.25, tiltX: 0.08, scale: 1.38 }
{ x:  3.1, z: 3.5, rotY: -0.30, tiltX: 0.06, scale: 1.40 }
{ x: -3.5, z: 3.8, rotY: 0.70, tiltX: 0.12, scale: 1.36 }
{ x:  3.7, z: 3.9, rotY: -0.55, tiltX: 0.10, scale: 1.38 }
{ x: -4.4, z: 4.2, rotY: 0.45, tiltX: 0.05, scale: 1.32 }
```

**Acceptance (hard gate):**

- `probe-bands.mjs` → `propPeaks.total` ≥ **4** (threshold **0.04** unchanged)
- Visual webgl: ≥ **4** countable box/paper silhouettes in bottom **35%**
- `lower_left_prop` / `lower_right_prop` ROI darkRatio ≥ **0.08** (v2 was ~**0.03**)
- Corner band Δlum ≥ **0.10** (hold v2 **0.13**)
- Coil/torus lum ≥ **35** — no washout from rim **0.34**

**Lite tier:** 4 hero crates scale **`1.22`**, rim **`0.24`**, **`3`** non-instanced boxes, prop fill **`0.12`**.

---

### 2. Fog / haze — **P1 after props**

**Goal:** Recover B depth bar without crushing new prop edges. Run only after §1 re-capture shows peaks ≥ **4**.

| Parameter | v2 landed | **Designer B v3** | File |
|-----------|-----------|-------------------|------|
| `FOG_BASE_DENSITY` | `0.046` | **`0.044`** (slight down) | `stageConstants.ts` |
| Idle density multiplier | `×0.92` → `0.042` | **`×0.78`** → **`0.034`** | `Stage.ts` |
| Idle fog color lerp → `WINDOW_LIGHT` | `0.30` | **`0.38`** | `Stage.ts` |
| Shaft×fog coupling coeff | `×6` | **`×5`** | `WorkshopShell.ts` |

**Acceptance:** `upper_third` darkRatio ≥ **0.04**; props silhouettes still ≥ **4** after fog trial.

---

### 3. Floor integration — **P1 polish**

**Goal:** Close B floor gap; do not steal props contrast.

| Parameter | v2 landed | **Designer B v3** | File |
|-----------|-----------|-------------------|------|
| `slabSize` | `8.0` | **`8.5`** | `workshopMaterials.ts` |
| Speckle amp | `0.012` | **`0.010`** | `workshopMaterials.ts` |
| Vignette strength | `0.18` | **`0.16`** | `workshopMaterials.ts` |

**Acceptance:** No checker at 1440×900; `floor_mid` **0.12–0.18**; peripheral prop ROIs not vignette-crushed.

---

### 4–5. Windows / walls — **HOLD (no v3 edits)**

v2 landed values are sufficient for B sign-off except props. **Do not regress:**

- Window emissive **0.66**, directionals **0.88**, point **0.52** / range **16**
- `MeshStandardMaterial` walls **`#3a3028`**, beam emissive **`0.10`**
- Shaft opacity **0.17**, 3×2 mullions

If props P0 requires ambient trade to **`0.088`**, compensate fill **`0.50`** (from **`0.48`**) — single **`+0.02`** bump only.

---

## P0 / P1 priorities

| Priority | Module | Change | Why |
|----------|--------|--------|-----|
| **P0** | `WorkshopProps.ts` | Hero Z **`3.4–3.9`**, scale **`1.40–1.42`**, `flatShading`, darker albedo | v2 #1 blocker — peaks **0** |
| **P0** | `WorkshopProps.ts` | **5** non-instanced hard boxes @ **`1.38`** | Edge discontinuities for peak scan |
| **P0** | `WorkshopLighting.ts` | Rim **`0.34`/`0.26`**, range **`4.2`/`4.8`**, prop fill **`0.18`** | Separation without camera |
| **P0** | verify | Re-capture + `probe-bands.mjs` — peaks ≥ **4** | Ship gate evidence |
| **P1** | `Stage.ts`, `stageConstants.ts` | Fog idle **`×0.78`**, base **`0.044`** | B depth bar after props pass |
| **P1** | `workshopMaterials.ts` | `slabSize **8.5**`, speckle **`0.010`** | Floor 3.0 → 3.2 |
| **P2** | `Camera.ts` (#6) | Idle Z **7.65** FOV **38** | Last resort if peaks still **<4** |

**Out of scope v3:** volumetric god-rays, workbenches, `RingGeometry` dais, brick texture, mullion changes.

---

## Top 5 changes (ranked)

| Rank | Change | Numeric headline | vs Designer A |
|------|--------|------------------|---------------|
| **1** | **Props forward + scale** | z **`3.4–3.9`**, scale **`1.42`**, `flatShading` | **Disagree** — A z **`4.2–5.0`**, scale **`1.35`** |
| **2** | **Hard hero mesh squad** | **5** boxes @ **`1.38`**, dark albedo **`#3e3228`** | **Disagree** — A **`2–3`** proxies, lighter albedo |
| **3** | **Asymmetric rim pair** | L **`0.34`** range **`4.2`**, R **`0.26`** range **`4.8`** | **Disagree** — A uniform **`0.28`** range **`6`** |
| **4** | **Prop fill directional** | **`0.18`** @ **`(-2.0, 2.4, 5.5)`** | **Disagree** — A relies on rim bump only |
| **5** | **Fog inversion (post-props)** | idle **`×0.78`** → **`0.034`** | **Disagree** — A **`×0.85`** → **`0.039`** |

---

## Score projection

| Region | v2 post (B) | v3 post (est.) |
|--------|-------------|----------------|
| Props FG | 2.5 | **3.5** |
| Windows | 3.5 | **3.5** |
| Walls/beams | 3.0 | **3.0** |
| Fog/haze | 2.5 | **3.0** |
| Floor | 3.0 | **3.2** |
| **Weighted step-01** | **3.1** | **3.5** |

Props row is the only large lift; other regions hold or minor bump. **4.0+** still needs volumetrics, workbench dressing, camera #6 — defer.

---

## Designer B sign-off criteria

- [ ] `propPeaks.total` ≥ **4** in `probe-bands.json`
- [ ] ≥ **4** foreground prop silhouettes in bottom **35%** (webgl)
- [ ] Window cool spill on back wall unchanged (no regression)
- [ ] Coil/torus read unchanged (lum ≥ **35**, no washout)
- [ ] No checker/tile/moiré floor at idle 1440×900
- [ ] Re-capture: `capture-step01-b-webgl.png` in `workshop-env-v3/` folder
- [ ] Lite tier: proportional reductions (scale **`1.22`**, rim **`0.24`**, 3 hero boxes)

---

## Verify

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/capture-step01-b.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v3/probe-b.mjs
node docs/moodboard/baselines/workshop-env-v3/probe-bands.mjs
```

**Ship gate:** `propPeaks.total` ≥ **4** AND visual count ≥ **4**. MANIFEST frame **`step-01`** in PR description. Screenshot gate overrides JSON PASS flags.
