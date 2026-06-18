# hdr-pmrem-v1 — Authored HDR PMREM IBL

**Branch:** `fix/hdr-pmrem-v1`  
**Base:** `main` post P0 (PR22 floor, bloom Profile C, workshop-env-v3)  
**Backlog:** master-audit-v1 P1 **#4** — HDR PMREM env map (replace procedural `RoomEnvironment`)  
**Research:** `docs/moodboard/research/cinematic-three-v1.md` §PMREM / §3 IBL  
**MANIFEST frames:** `step-01` (idle metal read), `step-03` (reveal arcs)  
**Score target:** Metal IBL readability **4/5** on coil torus + column; no global washout regression

---

## Problem summary

P0 closed floor moiré, bloom whiteout, and workshop volume. Metals still read from a **procedural `RoomEnvironment`** PMREM — neutral gray room, no authored window spill or warm practical bounce. Audit agents scored materials **2–3/5**: torus/brass lacks cinematic specular separation; void-adjacent metals pick up no directional story.

Current IBL block in `Stage.ts` (lines 73–81):

```ts
const pmrem = new PMREMGenerator(renderer)
const roomEnvironment = new RoomEnvironment()
const envTexture = pmrem.fromScene(roomEnvironment, 0.04).texture
scene.environment = envTexture
scene.environmentIntensity = 0.65
```

**Goal:** Replace full-tier IBL with a **CC0 1k equirect HDR** → runtime PMREM (`fromEquirectangular`), retune intensities so copper/torus/props/walls gain readable specular without lifting mid-tones into bloom knee.

---

## CC0 HDR asset

| Field | Value |
|-------|-------|
| **Repo path** | `public/env/workshop-studio-1k.hdr` |
| **Resolution** | **1k** equirectangular (PMREM output **256³** cube — per Three.js docs) |
| **License** | **CC0** only — cite slug + URL in `public/env/README.md` (one line) |
| **Mood** | Workshop/studio: **cool window spill** (upper hemisphere) + **warm floor/practical bounce** (lower); avoid outdoor sky dominance |
| **Primary candidate** | [Poly Haven — `brown_photostudio_02`](https://polyhaven.com/a/brown_photostudio_02) (`brown_photostudio_02_1k.hdr`) |
| **Alternates (owner pick)** | `photo_studio_01_1k`, `studio_small_09_1k`, `empty_warehouse_01_1k` — all CC0 @ Poly Haven |
| **Reject** | Outdoor sun HDRIs, saturated sunset, >4k source (VRAM/LCP), non-CC0 HDRI Labs archives |

**Download vendoring:**

```bash
# Example — verify CC0 on polyhaven.com before commit
curl -L -o public/env/workshop-studio-1k.hdr \
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/brown_photostudio_02_1k.hdr'
```

**Load pattern** (research doc §3):

```ts
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'

rgbeLoader.load('/env/workshop-studio-1k.hdr', (hdr) => {
  hdr.mapping = EquirectangularReflectionMapping
  const env = pmrem.fromEquirectangular(hdr).texture
  scene.environment = env
  hdr.dispose()
  pmrem.dispose()
})
```

- Do **not** set `scene.background` to env — keep `FOG_WORKSHOP` + fog (current).
- `renderer.toneMapping = NoToneMapping` — ACES stays in composer (no double tone map).
- PMREM runs **once at boot** — never per frame.

---

## Module split — `createStageEnvironment.ts`

**Why:** `Stage.ts` is **373 lines** (near 400-line split rule); IBL + async HDR load is a distinct lifecycle concern per `src/three/AGENTS.md`.

| Path | Role |
|------|------|
| **`src/three/scenes/environment/createStageEnvironment.ts`** | **NEW** — tier-aware IBL factory + dispose |
| `src/three/scenes/Stage.ts` | Remove IBL block; call factory; assign `scene.environment` |
| `src/three/createHeroExperience.ts` | Wire async HDR init if sync boot unacceptable (see Lifecycle) |

### Factory contract

```ts
export interface StageEnvironment {
  texture: Texture
  /** scene.environmentIntensity baseline for this tier */
  intensity: number
  dispose(): void
}

export function createStageEnvironment(
  renderer: WebGLRenderer,
  tier: SceneTier
): StageEnvironment | Promise<StageEnvironment>
```

| Export | Behavior |
|--------|----------|
| **Full tier** | `RGBELoader` → `PMREMGenerator.fromEquirectangular` → `CubeUVReflectionMapping` texture |
| **Lite tier** | **RoomEnvironment fallback** (see Lite policy) — sync, zero network |
| **dispose** | `texture.dispose()`; null `scene.environment` from caller |

Structured events: `stage_env_build_start` / `stage_env_build_complete` with `duration_ms`, `tier`, `source: 'hdr' | 'room'`.

### Lifecycle note

HDR load is async. Preferred path:

1. **Full:** `createHeroExperience` awaits env before first frame **or** shows RoomEnvironment placeholder ≤1 frame then swaps (must dispose placeholder).
2. **Lite:** sync RoomEnvironment — no loader.

Do **not** hold RAF/tick open across load; time-box with abort on dispose (Strict Mode remount).

---

## Numeric tuning targets

Authored HDR is **brighter** than gray `RoomEnvironment`. Lower global `environmentIntensity`; optionally add per-material `envMapIntensity` on non-metals to prevent cool spill wash.

### Global scene

| Parameter | Current (RoomEnv) | **hdr-pmrem-v1 full** | **lite (RoomEnv fallback)** |
|-----------|-------------------|------------------------|-----------------------------|
| `scene.environmentIntensity` | **0.65** | **0.50–0.54** (start **0.52**) | **0.58–0.62** (start **0.60**) |
| PMREM input | `fromScene(RoomEnvironment, 0.04)` | `fromEquirectangular(1k HDR)` | `fromScene(RoomEnvironment, 0.04)` |
| PMREM cube output | 256³ | **256³** | **256³** |

**Phase lerp (optional stretch — idle only in v1):** hold flat **0.52** at idle; do **not** raise env intensity on `scroll.overload` (bloom interaction risk). Defer phase lerp to follow-up if needed.

### Copper / coil metals (`teslaCoilMaterials.ts`)

`MeshPhysicalMaterial` — no `envMapIntensity` set today (implicit **1.0**). Tune only if global **0.52** under-reads.

| Material | metalness | roughness | **envMapIntensity target** | Notes |
|----------|-----------|-----------|------------------------------|-------|
| `torus` | 1.0 | 0.38 | **1.0** (hold) → **0.88** if torus lum > **95** | Brass/copper crown read |
| `copper` | 1.0 | 0.26 | **1.0** (hold) | Winding specular |
| `steel` / `platform` | 1.0 | 0.48 | **0.90** | Dark steel, not mirror |
| `cageSteel` / railing | 1.0 | 0.58 | **0.85** | step-03 arc snap targets |
| `finial` | 1.0 | 0.28 | **0.80** | Cap highlight discipline |

**Do not** add emissive to metals for IBL compensation (PR23 policy).

### Props (`WorkshopProps.ts`)

| Material | Current `envMapIntensity` | **v1 target** |
|----------|---------------------------|---------------|
| Instanced crate | **0.48** | **0.40–0.44** (start **0.42**) |
| Paper | **0.38** | **0.32–0.36** (start **0.34**) |
| Proxy crate (`flatShading`) | **0.55** | **0.44–0.48** (start **0.46**) |

### Walls / shell (`workshopMaterials.ts`)

| Material | Current | **v1 target** |
|----------|---------|---------------|
| Wood wall `MeshStandardMaterial` | **0.42** | **0.34–0.38** (start **0.36**) |
| Beam / mullion | **0.42** | **0.34–0.38** (start **0.36**) |

### Hold unchanged (this PR)

| Parameter | Value | Source |
|-----------|-------|--------|
| Ambient | **0.088** | workshop-env-v3 |
| Fill | **0.48** @ `(-2.6, 2.0, 2.8)` | workshop-env-v3 |
| Rim | **0.58** | workshop-env-v3 |
| Fog idle × multiplier | **× 0.85** | workshop-env-v3 |
| Bloom Profile C | threshold **2.15**, base **0.85**, ramp **1.05** | `bloomConstants.ts` |

---

## Lite tier policy

| Option | Verdict |
|--------|---------|
| **A — RoomEnvironment fallback (recommended v1)** | Sync boot, **~0 KB** download, proven mobile path. Intensity **0.60**. |
| B — Same 1k HDR, lower intensity | Adds async load + decode on `<800px` — poor LCP on mobile |
| C — 512 equirect HDR | Second asset to maintain; defer |

**v1 ship:** Option **A**. Document in `src/three/AGENTS.md` IBL tier table.

---

## Files to change (strict scope)

| Path | Change |
|------|--------|
| `public/env/workshop-studio-1k.hdr` | **ADD** — CC0 asset |
| `public/env/README.md` | **ADD** — slug, URL, license one-liner |
| `src/three/scenes/environment/createStageEnvironment.ts` | **ADD** — HDR + RoomEnv paths, dispose |
| `src/three/scenes/Stage.ts` | **EDIT** — remove IBL block; import factory |
| `src/three/createHeroExperience.ts` | **EDIT** — async env init + cleanup (if needed) |
| `src/three/scenes/environment/workshopMaterials.ts` | **EDIT** — wall/beam `envMapIntensity` |
| `src/three/scenes/environment/WorkshopProps.ts` | **EDIT** — prop `envMapIntensity` |
| `src/three/scenes/coil/teslaCoilMaterials.ts` | **EDIT** — optional metal `envMapIntensity` (only if capture fails) |
| `src/three/AGENTS.md` | **EDIT** — IBL tier + intensity constants |

**Do not touch:** `Camera.ts`, `Composer.ts`, `bloomConstants.ts`, coil geometry modules, floor shader, `WorkshopShell.ts`, `WorkshopLighting.ts` fog tick.

---

## Acceptance criteria

Verify **desktop full tier**, port **3025**, VOID camera for step-01. Artifacts in `docs/moodboard/baselines/hdr-pmrem-v1/`.

### Primary gates — step-01 coil torus metal read

| Gate | Bar |
|------|-----|
| **Torus specular read** | Brass/copper **banding + highlight** visible on webgl capture — not flat gray (`MANIFEST step-01 geometry`) |
| **Torus luminance probe** | Center-torus ROI lum **80–92** (8-bit); floor **≥ 35** (no washout guard from workshop-env-v3) |
| **Cool identity** | Dormant cool blue workshop; no violet overload (`MANIFEST step-01 color`) |
| **Workshop volume** | Hold workshop-env-v3 passes — window lum **≥ 52**, beams **≥ 48**, `propPeaks.total ≥ 2` |
| **No global washout** | Upper-third + coil mid-tones do not bloom; idle bloom knee unchanged |

### Primary gates — step-03 charge arcs

| Gate | Bar |
|------|-----|
| **Arc legibility** | `__arcQA.charge(6)` — **5–7** arc slots visible; downward trunks torus → railing (`MANIFEST step-03 vfx`) |
| **Arc vs metal contrast** | Arc cores **BOLT_EDGE** `#7ec4ff` readable against copper/railing specular — not swallowed by env highlight |
| **Railing metal** | Low safety rail specular catch from env — geometry silhouette unchanged |
| **No env washout** | Coil + column mid-tones stay below bloom knee at click 6–7; no milky column halo |

### Regression smoke (document, not retune bloom)

| Gate | Bar |
|------|-----|
| `step-05` column-white-ratio | **≤ 0.40** at sinceDet≈2.5s — **smoke only**; bloom constants **OUT OF SCOPE** |
| Lite tier @ 390×844 | RoomEnv fallback boots; no HDR fetch; fps stable |
| `npm run typecheck` | PASS |

### Ship artifacts

| Artifact | Required |
|----------|----------|
| `REPORT.md` | Dual fidelity summary |
| `click00-step-01-{full,webgl}.png` | Idle |
| `click06-step-03-webgl.png` | Reveal arcs |
| `probe-metal.json` | Torus + column ROI lum |
| `ref-step-01-intro-idle.jpg`, `ref-step-03-reveal-railing.jpg` | Copied from moodboard |

---

## Capture harness (copy from workshop-env-v3)

Copy structure from `docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs` and extend with pr9 step-03 clicks.

### `capture.mjs`

```bash
npm run dev -- -p 3025
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/hdr-pmrem-v1/capture.mjs
```

| Step | Action | Output |
|------|--------|--------|
| 1 | `goto` + wait `__arcQA` + DOM hide CSS | — |
| 2 | `reset()`, wait **2500 ms** | — |
| 3 | Viewport **1440×900** | — |
| 4 | Screenshot idle | `click00-step-01-full.png`, `click00-step-01-webgl.png` |
| 5 | `charge(6)`, wait **2000 ms** | `click06-step-03-webgl.png` |
| 6 | Copy refs | `ref-step-01-*.jpg`, `ref-step-03-*.jpg` |

### `probe-metal.mjs`

Adapt `workshop-env-v3/probe-bands.mjs` — add ROIs:

| ROI | Region | Pass bar |
|-----|--------|----------|
| `coilTorus` | Torus crown center | lum **80–92** |
| `copperColumn` | Mid column winding | lum **45–70** |
| `upperThird` | Back wall | darkRatio **≥ 0.05** (no washout) |
| `propPeaks.total` | Lower thirds | **≥ 2** (hold v3) |

---

## Out of scope

| Item | Reason |
|------|--------|
| **Copper band geometry** | PR24 separate ticket |
| **Baked normals / AO** | P1 #5 — material maps, not IBL |
| **Bloom / composer changes** | P0 closed Profile C; env must not force bloom retune |
| **FastHDR KTX2 pre-baked PMREM** | P1 follow-up (complexity M) |
| **RectAreaLight windows** | Separate S-tier PR |
| **Phase lerp `environmentIntensity` on overload** | Defer — interacts with bloom |
| **`scene.background` HDRI** | Breaks fog/atmosphere contract |

---

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| HDR too warm — fights cool `#1a2230` identity | Medium | Pick studio HDRI with neutral-cool fill; lower intensity to **0.50** |
| Torus specular blows to white | Medium | Drop `environmentIntensity` to **0.48** or torus `envMapIntensity` **0.88** |
| Async load flash / Strict Mode double fetch | Medium | Dispose placeholder; abort loader on cleanup |
| Arc contrast drops vs bright railing | Low | Hold bloom; verify step-03 webgl |
| Lite/full visual divergence | Low | Document tier policy; RoomEnv fallback acceptable |
| LCP regression on full tier | Low | 1k HDR ~**1–2 MB**; single asset; PMREM once |

---

## Implementation order

1. **Vendor CC0 HDR** → `public/env/workshop-studio-1k.hdr` + README.
2. **`createStageEnvironment.ts`** — full HDR path + lite RoomEnv + dispose.
3. **Stage.ts** — wire factory; remove inline PMREM.
4. **`createHeroExperience.ts`** — async init if required.
5. **Global intensity** — `scene.environmentIntensity` **0.52** full / **0.60** lite.
6. **Per-material retune** — walls **0.36**, props **0.42/0.34/0.46**; metals only if probe fails.
7. **Capture + probe** — step-01 + step-03; `probe-metal.json`.
8. **AGENTS.md** — IBL constants; **REPORT.md** for ship gate.

---

## Key numbers (quick reference)

| # | Constant | Value |
|---|----------|-------|
| 1 | HDR path | `public/env/workshop-studio-1k.hdr` |
| 2 | HDR resolution | **1k** equirect → PMREM **256³** |
| 3 | Full `environmentIntensity` | **0.52** (range 0.50–0.54) |
| 4 | Lite `environmentIntensity` | **0.60** (RoomEnv fallback) |
| 5 | Wall/beam `envMapIntensity` | **0.36** (from 0.42) |
| 6 | Crate / paper / proxy env | **0.42 / 0.34 / 0.46** |
| 7 | Torus lum gate (step-01) | **80–92** |
| 8 | Torus lum washout floor | **≥ 35** |
| 9 | step-03 arc slots | **5–7** @ click 6 |
| 10 | Capture viewport | **1440×900**, port **3025** |
| 11 | Idle wait / click wait | **2500 ms / 2000 ms** |
| 12 | Lite tier breakpoint | **800 px** width |

---

## References

- `docs/moodboard/baselines/main-audit-v1/SYNTHESIS.md` — P1 #4 backlog
- `docs/moodboard/research/cinematic-three-v1.md` — §PMREM, §3 IBL, tier table
- `docs/moodboard/baselines/workshop-env-v3/PLAN.md` — intensity holds + capture pattern
- `docs/moodboard/baselines/workshop-env-v3/capture-step01.mjs` — harness template
- `docs/moodboard/baselines/pr9-fidelity-a/capture.mjs` — step-03 click sequence
- `src/three/scenes/Stage.ts` — current IBL block
- `src/three/AGENTS.md` — workshop-env-v3 lighting constants
- [Poly Haven HDRIs](https://polyhaven.com/hdris) — CC0 source
- [Three.js PMREMGenerator](https://threejs.org/docs/pages/PMREMGenerator.html)
