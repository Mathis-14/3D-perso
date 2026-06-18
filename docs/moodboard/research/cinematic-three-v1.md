# Cinematic Vanilla Three.js — Portfolio Hero Research (v1)

Research brief for pushing the workshop hero toward **4K-realism** while staying on **vanilla Three.js r170** and the existing **`postprocessing` EffectComposer** stack. Non-vanilla stacks (R3F, TSL/WebGPU-first rewrites, custom engines) are out of scope unless a future plan documents strong justification.

**Audience:** agents and owners planning moodboard-aligned visual PRs (`step-01` … `step-07`).

**Codebase anchors (2026-06):**

| Layer | Module | Notes |
|-------|--------|-------|
| Lifecycle | `src/three/createHeroExperience.ts` | Renderer → Stage → Composer → Loop |
| Renderer | `src/three/core/Renderer.ts` | `NoToneMapping`, `SRGBColorSpace`, DPR cap **1.8**, `antialias: false` |
| Post | `src/three/core/Composer.ts` | `HalfFloatType` composer; Bloom → ACES → SMAA → chroma/noise/vignette |
| IBL | `src/three/scenes/Stage.ts` | `PMREMGenerator` + `RoomEnvironment`, `environmentIntensity: 0.58` |
| Materials | `teslaCoilMaterials.ts`, `workshopMaterials.ts` | `MeshPhysicalMaterial` + procedural shaders; **no glTF loader yet** |
| Tiers | `detectSceneTier.ts`, `TeslaCoil.ts` | `full` / `lite` split at **800 px** viewport width |

---

## 1. Reference repos and sites

### Bruno Simon — craft over brute PBR

- **Live:** [bruno-simon.com](https://bruno-simon.com/)
- **Case studies:** [2019 portfolio (Medium)](https://medium.com/@bruno_simon/bruno-simon-portfolio-case-study-960402cc259b), [2024+ portfolio (Awwwards)](https://www.awwwards.com/brunos-portfolio-case-study.html)

**Patterns worth stealing (vanilla-compatible):**

| Technique | What it does | Relevance here |
|-----------|--------------|----------------|
| **Matcap / baked lighting illusions** | Fake GI and bounce without real light transport | Workshop already fakes bounce via palette + fog; extend with vertex-color AO or baked normal detail on props |
| **Fake shadows** | Decal planes under movers, not shadow maps | Aligns with hero VFX stack (no shadow maps today) |
| **Post vignette + directional flare** | Cheap cinematic framing | We already run vignette + bloom; flare can be a screen-space additive pass |
| **Instancing + palette UV** | One draw call per prop type, color from atlas | Future showroom props; matches AGENTS instancing direction |
| **Quality presets** | Mobile disables blur/DoF, lowers shadow res | Mirror with existing `full`/`lite` + future desktop `cinematic` tier |
| **KTX2 / Draco asset pipeline** | GPU-compressed textures, quantized meshes | Not wired yet; see §2 |

Bruno’s 2019 scene famously used **no real lights** — matcaps and shader tricks. The 2024 rebuild leans **TSL/WebGPU** when available. For this repo, treat Bruno as a **composition and optimization** reference, not a lighting model to copy literally (our metals need IBL).

### Active Theory — spectacle under budget

- **Tech essay:** [The Story of Technology Built at Active Theory](https://medium.com/active-theory/the-story-of-technology-built-at-active-theory-5d17ae0e3fb4)
- **Showcase:** [Active Theory portfolio (webgpu.com)](https://www.webgpu.com/showcase/active-theory-portfolio/)

**Patterns:**

| Technique | Notes |
|-----------|-------|
| **Custom Hydra engine (forked from Three math/renderer)** | They outgrew stock materials; we should **not** fork — stay vanilla |
| **Worker offloading** | Geometry prep, particles, physics off main thread | Future asset decode (KTX2/Draco) via workers + `LoadingManager` |
| **State-based functional scene graph** | Mirrors our `createStage` factory + `hero:*` events |
| **Draco + lazy video** | LCP ~1.3s on heavy sites | Validates KTX2/Draco for any imported showroom mesh |
| **Preset degradation** | Water blur/DoF off on mobile | Extend our `lite` tier with explicit post toggles |

Active Theory is a **bar for pacing, networking flourishes, and preset discipline** — not a dependency target.

### Three.js official examples (canonical vanilla)

| Example | URL | Lesson |
|---------|-----|--------|
| **Physical clearcoat** | [threejs.org/examples/#webgl_materials_physical_clearcoat](https://threejs.org/examples/?q=physical#webgl_materials_physical_clearcoat) · [source](https://github.com/mrdoob/three.js/blob/master/examples/webgl_materials_physical_clearcoat.html) | `MeshPhysicalMaterial.clearcoat` + `clearcoatRoughness` + normal maps; requires `scene.environment` |
| **HDR / equirectangular** | [webgl_materials_envmaps](https://threejs.org/examples/?q=envmap#webgl_materials_envmaps) | `RGBELoader` → `PMREMGenerator.fromEquirectangular` |
| **Room PMREM** | [RoomEnvironment docs](https://threejs.org/docs/pages/RoomEnvironment.html) | Current hero default — good bootstrap, not cinematic |
| **PMREMGenerator** | [docs](https://threejs.org/docs/pages/PMREMGenerator.html) | GGX VNDF prefilter; ideal input **1k equirect** → 256³ cube output |
| **TAA (stock composer)** | [webgl_postprocessing_taa](https://github.com/mrdoob/three.js/blob/master/examples/webgl_postprocessing_taa.html) | `TAARenderPass` — jitter + accumulate; conflicts with our `postprocessing` composer unless bridged |
| **Rect area light** | [webgl_lights_rectarealight](https://threejs.org/examples/?q=rect#webgl_lights_rectarealight) | Soft window panels; needs `RectAreaLightUniformsLib.init()` |

### PMREM environment maps — production paths

| Path | When to use | Links |
|------|-------------|-------|
| **Runtime `PMREMGenerator`** | Small scenes, prototyping, `RoomEnvironment` | [PMREMGenerator](https://threejs.org/docs/pages/PMREMGenerator.html) |
| **HDR → PMREM at load** | Authored studio/window HDRIs | [Environment maps guide (ramijames.com)](https://www.ramijames.com/learn-threejs/lighting/environment-maps) |
| **Pre-baked PMREM KTX2 (“FastHDR”)** | Production: skip runtime PMREM, faster LCP | [Needle FastHDR article](https://cloud.needle.tools/articles/fasthdr-environment-maps) · [FastHDR map library](https://polyhaven.com/hdris) (also [Poly Haven](https://polyhaven.com/hdris) for CC0 HDRIs) |

**FastHDR load pattern (vanilla):**

```js
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'

ktx2Loader.load('workshop_2k.pmrem.ktx2', (texture) => {
  texture.mapping = THREE.CubeUVReflectionMapping
  scene.environment = texture
  // scene.background = texture // optional — we use fog + solid bg today
})
```

### Postprocessing stack (`pmndrs/postprocessing`)

We already depend on [`postprocessing` v6](https://github.com/pmndrs/postprocessing) (not Three’s legacy `EffectComposer`). Reference:

- [Custom passes wiki](https://github.com/pmndrs/postprocessing/wiki/Custom-Passes)
- [LUT3DEffect](https://pmndrs.github.io/postprocessing/public/docs/class/src/effects/LUT3DEffect.js~LUT3DEffect.html)
- [TAA issue #574](https://github.com/pmndrs/postprocessing/issues/574) — **no native TAA yet**; velocity buffer still WIP

**Community tone-mapping reference:** [Tone Mapping Overview (three.js forum)](https://discourse.threejs.org/t/tone-mapping-overview/75204) — ACES for cinematic default; AgX/PBR Neutral for grading-first workflows.

---

## 2. PBR texture pipeline options

Hero geometry is **procedural** today (`BufferGeometry` + `MeshPhysicalMaterial` / custom `ShaderMaterial`). Two realistic paths toward 4K material fidelity:

### Option A — glTF 2.0 + KTX2 + Draco (recommended for imported assets)

**Pipeline:**

1. Author in Blender → export glTF 2.0 (`.glb`).
2. Validate: [gltf.report](https://gltf.report/) / `gltf-transform validate`.
3. Optimize CLI ([gltf-transform](https://gltf-transform.donmccurdy.com/cli.html)):

   ```bash
   gltf-transform optimize input.glb output.glb \
     --texture-compress ktx2 \
     --compress meshopt   # or draco — pick one per asset
   ```

4. Load in Three (new module — **not in repo yet**):

   ```ts
   import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
   import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
   import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'

   const ktx2 = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer)
   const gltf = new GLTFLoader()
     .setKTX2Loader(ktx2)
     .setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'))
   ```

**Compression cheat sheet** ([Khronos KTX artist guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)):

| Map type | Basis mode | Why |
|----------|------------|-----|
| Base color, ORM packed | **ETC1S** | Smallest download |
| Normal, clearcoat normal | **UASTC** | Preserves fine detail |
| HDR env (pre-PMREM) | **UASTC HDR** | FastHDR / CubeUV |

**Extensions:** `KHR_materials_clearcoat`, `KHR_texture_basisu`, `EXT_meshopt_compression` — map cleanly to `MeshPhysicalMaterial`.

**Pros:** Industry-standard, GPU memory stays compressed, artist-friendly iteration, showroom-scale assets.

**Cons:** New loaders + decoder static assets in `public/`; async load lifecycle must plug into `createHeroExperience` cleanup; hero is mostly procedural so migration is **per-asset**, not a big-bang.

### Option B — Blender baked normals + procedural PBR (recommended for hero coil/env)

Keep procedural meshes; bake **normal / AO / roughness** maps in Blender, ship as KTX2 PNG-alternatives:

1. High-poly sculpt → low-poly UV bake (normal, curvature, AO).
2. Author 2k–4k maps; compress to KTX2 UASTC (normals) + ETC1S (AO/roughness).
3. Assign to existing `MeshPhysicalMaterial` fields: `normalMap`, `aoMap`, `roughnessMap`, `clearcoatNormalMap`.

**Pros:** No glTF runtime for coil; preserves current factory pattern; highest ROI for copper banding / wood grain in moodboard refs.

**Cons:** Manual rebake on geometry changes; no single “export button” for the whole scene.

### Decision matrix

| Criterion | glTF + KTX2 | Blender baked + procedural |
|-----------|-------------|----------------------------|
| Coil / railing (parametric) | Poor fit | **Best fit** |
| Workshop props (chairs, shelves) | **Best fit** | Good |
| VRAM @ DPR 2 | Excellent (KTX2) | Good if 2k caps |
| Load time | Async + decode cost | Few textures, predictable |
| Clearcoat | Via `KHR_materials_clearcoat` | Via material maps |
| Repo change size | Medium (loaders) | Small (textures only) |

**Recommendation:** **Hybrid** — Option B for hero coil/floor/railing; Option A when showroom props arrive. Stay vanilla; no Babylon/PlayCanvas.

---

## 3. Lighting

### HDR image-based lighting (IBL)

**Current:** `RoomEnvironment` → PMREM → `scene.environment` at intensity `0.58`.

**Cinematic upgrade:**

1. Replace with authored **2k–4k HDR** matching workshop mood (cool window spill + warm practicals). Sources: [Poly Haven](https://polyhaven.com/hdris), [HDR Labs sIBL](https://www.hdrlabs.com/sibl/archive.html).
2. Prefer **pre-baked PMREM KTX2** on production builds ([FastHDR](https://cloud.needle.tools/articles/fasthdr-environment-maps)).
3. Tune `scene.environmentIntensity` (r163+) per phase — idle vs overload.
4. Keep `renderer.toneMapping = NoToneMapping`; ACES stays in composer (avoid double tone map).

```ts
// Load path (HDR)
rgbeLoader.load('workshop_2k.hdr', (hdr) => {
  const env = pmrem.fromEquirectangular(hdr).texture
  scene.environment = env
  hdr.dispose()
  pmrem.dispose()
})
```

### Rect area lights (window softboxes)

`RectAreaLight` gives **soft planar emission** ideal for workshop windows.

- Docs: [RectAreaLight](https://threejs.org/docs/pages/RectAreaLight.html)
- **Requires:** `RectAreaLightUniformsLib.init()` once per renderer
- **Works with:** `MeshStandardMaterial` / `MeshPhysicalMaterial` only (not our `ShaderMaterial` walls)
- **Cost:** High per light — budget **1–2** rects for hero, not per-window meshes
- **No shadows** — pair with baked AO or fake window glow (we already use emissive window panes + `PointLight`)

**Integration note:** `WorkshopLighting.ts` uses `DirectionalLight` + `PointLight`. Swapping center window to one `RectAreaLight` (lite: skip) would soften copper specular without adding shadow maps.

### Light probes

`LightProbe` stores **spherical harmonics (SH)** for cheap diffuse ambient on moving objects.

- Generator: `LightProbeGenerator.fromCubeTexture` / `fromCubeRenderTarget` ([examples](https://threejs.org/docs/#api/en/lights/LightProbe))
- **Use when:** dynamic props need stable ambient as they move; cheaper than extra ambient fills
- **Not a replacement** for specular IBL — keep `scene.environment` for metals

**Hero fit:** Low priority today (coil is static). Useful for **ElectrostaticPapers** and future debris if they look “floating” vs environment.

### Practical recipe (workshop hero)

| Role | Light | Tier |
|------|-------|------|
| Specular + reflections | HDR PMREM `scene.environment` | all |
| Window shape | 1× `RectAreaLight` OR emissive + dir (current) | full |
| Rim | `DirectionalLight` (`RIM_LIGHT`) | all |
| Warm fill | `DirectionalLight` (`PRACTICAL_WARM`) | all |
| Floor bounce | `PointLight` breathe (animated) | all |
| Diffuse anchor | `LightProbe` from env (optional) | full |

Avoid shadow-casting `SpotLight`/`PointLight` unless a plan budgets PCF cost — moodboard refs read from **contrast + IBL**, not crisp shadows.

---

## 4. Post-processing

### ACES tone mapping

**Current:** `ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })` in HDR pass, renderer at `NoToneMapping`.

**Tuning:**

- Exposure: effect’s `whitePoint` / renderer `toneMappingExposure` — **one knob only** (composer wins today)
- For moodboard warm idle (`step-01`): slightly lower exposure, lean on LUT (below) rather than crushing blacks in material
- Forum reference: [Tone Mapping Overview](https://discourse.threejs.org/t/tone-mapping-overview/75204) — AgX if we need a grading-first base later

### Bloom thresholds

**Current constants** (`bloomConstants.ts`):

| Param | Value | Purpose |
|-------|-------|---------|
| `BLOOM_LUMINANCE_THRESHOLD` | **1.5** | Knee above grid/steel; arcs/bolts still bloom |
| `BLOOM_LUMINANCE_SMOOTHING` | 0.12 | Tight knee for `step-05` column-white gate |
| `BLOOM_BASE_INTENSITY` | 0.9 | Idle |
| `BLOOM_OVERLOAD_RAMP` | +1.35 | Peak ~2.25 |

**Cinematic guidance:**

- Threshold in **luminance space** after HDR scene render — lower = more milky; higher = more selective
- Use `mipmapBlur: true` (already on) for stable wide glow
- Pair with **emissive discipline** (PR23 policy): only copper + bolts above knee
- Test against `docs/moodboard/gaps/pr18.json` gates when changing

### Anti-aliasing: SMAA vs TAA

| Technique | Status here | Tradeoff |
|-----------|-------------|----------|
| **SMAA** | `SmaaColorEffect` in own LDR pass | Cheap, good edges; no subpixel history |
| **MSAA** | Off (`antialias: false`) | Incompatible with post stack |
| **TAA (Three.js)** | Not integrated | Best stillness quality; ghosts on camera shake / lightning |
| **TAA (`postprocessing`)** | [Not implemented](https://github.com/pmndrs/postprocessing/issues/574) | Would need velocity buffer |

**Recommendation:** Keep **SMAA** for hero (camera moves, VFX flashes). Consider **render-scale 0.85–1.0 + SMAA** before TAA. If TAA is ever needed, bridge Three’s `TAARenderPass` **instead of** `RenderPass` — requires composer architecture spike (high cost).

### LUT color grading

`LUT3DEffect` ([docs](https://pmndrs.github.io/postprocessing/public/docs/class/src/effects/LUT3DEffect.js~LUT3DEffect.html)) applies a **3D LUT** after tone map for film look.

**Pass order (proposed):**

```
RenderPass → Bloom → ACES → LUT3D → SMAA → chroma/noise/vignette
```

- LUT: 16³ or 32³ `Data3DTexture`; export from DaVinci Resolve / Lightroom / [LUTs.com](https://www.luts.com/) (verify license)
- `tetrahedralInterpolation: true` for quality; cost negligible vs bloom
- Enables moodboard phases to share one ACES base + per-phase LUT weights (idle cool vs overload warm)

**Alternative:** CSS `filter` on canvas — avoid; breaks WebGL alpha handoff to DOM flash.

---

## 5. Performance tiers — DPR 2 desktop target

### Pixel budget math

| Display | CSS px | DPR | Raw framebuffer | @ DPR cap 1.8 (current) |
|---------|--------|-----|-----------------|-------------------------|
| 1080p | 1920×1080 | 2 | 3840×2160 | 3456×1944 |
| 1440p | 2560×1440 | 2 | 5120×2880 | 4608×2592 |
| **4K** | 3840×2160 | 2 | **7680×4320** | **6912×3888** |

At DPR 2 on a 4K panel, an uncapped renderer allocates **~33M pixels/frame** — untenable with `HalfFloat` composer + bloom. **DPR cap alone is insufficient** for 4K; add **render scale** tier.

### Proposed tiers

| Tier | Trigger | DPR cap | Render scale | Post | Env | VFX |
|------|---------|---------|--------------|------|-----|-----|
| **lite** | width < 800 | 1.25 | 0.75 | Bloom on; chroma reduced; SMAA | RoomEnv / low int | 50% counts |
| **full** | default desktop | 1.5 | 0.85 | Full stack | HDR PMREM 2k | Current |
| **cinematic** | `matchMedia(min-width: 2560)` + `prefers-reduced-motion: no` + optional `?quality=cinematic` | 2.0 | 1.0 | Full + LUT | HDR PMREM 4k / FastHDR | Full |

**Additional knobs:**

- `composer.setPixelRatio(scale * dprCap)` — [supported](https://github.com/pmndrs/postprocessing) via composer resize
- `renderer.setPixelRatio` matched to composer
- Cap **anisotropy** at 4 (8 only on cinematic)
- Texture max: **2k** full, **4k** cinematic for hero normal maps only
- `PMREMGenerator` only at boot — never per frame
- Target: **60 fps** full tier @ 1440p; **45–60 fps** cinematic @ 4K with headroom toggles

### Profiling checklist

- `renderer.info` — draw calls, textures, programs
- [stats-gl](https://github.com/RenaudRohlinger/stats-gl) or Chrome Performance — GPU bound vs CPU
- Moodboard capture script baselines under `docs/moodboard/baselines/`
- Watch `step-05-column-white-ratio-max` when raising bloom or env intensity

---

## 6. Integration cost table (this codebase)

Effort: **S** ≤ 1 PR, **M** 2–3 PRs, **L** multi-week / architectural.

| Technique | Visual ROI | Perf cost | Effort | Touch points | Blockers / notes |
|-----------|------------|-----------|--------|--------------|------------------|
| **HDR PMREM env** (replace `RoomEnvironment`) | ★★★★★ | Low GPU after load | **S** | `Stage.ts`, `public/textures/env/`, dispose | License + moodboard color match; test metal readability `step-01` |
| **FastHDR KTX2 env** | ★★★★☆ | Lowest runtime | **M** | `KTX2Loader`, `public/basis/`, `Stage.ts` | New decoder assets; new dep path only (still vanilla addons) |
| **Baked normal/AO maps** (coil/floor) | ★★★★★ | Medium VRAM | **M** | `teslaCoilMaterials.ts`, `workshopMaterials.ts` | Art pipeline; UVs on procedural geo |
| **glTF + KTX2 loaders** | ★★★☆☆ | Saves VRAM long-term | **M** | New `src/three/loaders/`, `createHeroExperience` | No glTF today; showroom-phase |
| **RectAreaLight windows** | ★★★☆☆ | High per light | **S** | `WorkshopLighting.ts`, init uniforms in `createRenderer` | ShaderMaterial walls won’t receive it |
| **LightProbe** | ★★☆☆☆ | Low | **S** | `Stage.ts`, paper modules | Marginal for static coil |
| **LUT3D grading** | ★★★★☆ | Low | **S** | `Composer.ts`, LUT asset | Pass order + moodboard phase blending |
| **ACES exposure tune** | ★★★☆☆ | None | **S** | `Composer.ts`, `bloomConstants.ts` | Regression `pr18` gates |
| **Bloom threshold refine** | ★★★☆☆ | None | **S** | `bloomConstants.ts`, `Loop.ts` overload ramp | Already Profile B — document before changing |
| **SMAA (current)** | ★★★☆☆ | Low | — | `Composer.ts` | Done; `SmaaColorEffect` strips depth attr |
| **TAA** | ★★☆☆☆ | Medium + ghosts | **L** | Composer rewrite | Conflicts with shake/VFX; no `postprocessing` TAA |
| **Cinematic DPR tier** | ★★☆☆☆ | Enables 4K | **M** | `Renderer.ts`, `Resize.ts`, `detectSceneTier.ts` | Needs QA matrix desktop 4K |
| **Clearcoat normal maps** | ★★★★☆ | Low | **M** | `teslaCoilMaterials.ts` | [clearcoat example](https://threejs.org/examples/?q=physical#webgl_materials_physical_clearcoat) |
| **Contact shadows / SSAO** | ★★★☆☆ | Medium | **M** | New `postprocessing` pass | `SAOEffect` — test on dark floor |
| **Depth of field** | ★★☆☆☆ | High | **M** | Composer | Bruno/AT disable on mobile; clashes with scroll readability |

### Composer pass graph (today)

```
RenderPass (HDR scene)
  └─ EffectPass: Bloom → ToneMapping(ACES)
       └─ EffectPass: SMAA
            └─ EffectPass: ChromaticAberration → Noise → Vignette
```

### Suggested near-term sequence (ROI-ordered)

1. Authored **HDR / FastHDR** environment + `environmentIntensity` phase lerp
2. **Baked normals** on copper/platform + clearcoat roughness tune
3. **LUT3D** + subtle ACES exposure for moodboard color science
4. **Cinematic tier** render-scale policy before chasing DPR 2 uncapped
5. Defer TAA, SSAO, DoF until baseline captures pass on 4K hardware

---

## Appendix — vanilla-only constraint

| Temptation | Verdict |
|------------|---------|
| react-three-fiber | **No** — breaks `src/three` layer discipline |
| Three.js TSL / WebGPU rewrite | **Defer** — r170 WebGL path is normative per `AGENTS.md` |
| Custom engine (Active Theory style) | **No** |
| `pmndrs/postprocessing` | **Yes** — already approved dep, stays vanilla-adjacent |
| Three addons loaders (RGBE, KTX2, GLTF) | **Yes** — official addons, not separate frameworks |
| Blender baking | **Yes** — offline art tool |

---

## References (link index)

- Bruno Simon: [site](https://bruno-simon.com/) · [2019 case study](https://medium.com/@bruno_simon/bruno-simon-portfolio-case-study-960402cc259b) · [2024 case study](https://www.awwwards.com/brunos-portfolio-case-study.html)
- Active Theory: [Hydra essay](https://medium.com/active-theory/the-story-of-technology-built-at-active-theory-5d17ae0e3fb4)
- Three.js: [MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) · [PMREMGenerator](https://threejs.org/docs/pages/PMREMGenerator.html) · [clearcoat example](https://threejs.org/examples/?q=physical#webgl_materials_physical_clearcoat) · [TAA example](https://github.com/mrdoob/three.js/blob/master/examples/webgl_postprocessing_taa.html)
- IBL: [ramijames environment maps](https://www.ramijames.com/learn-threejs/lighting/environment-maps) · [FastHDR / KTX2 PMREM](https://cloud.needle.tools/articles/fasthdr-environment-maps)
- Assets: [gltf-transform](https://gltf-transform.donmccurdy.com/) · [Khronos KTX guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md) · [Poly Haven HDRIs](https://polyhaven.com/hdris)
- Post: [postprocessing](https://github.com/pmndrs/postprocessing) · [LUT3DEffect](https://pmndrs.github.io/postprocessing/public/docs/class/src/effects/LUT3DEffect.js~LUT3DEffect.html) · [Tone mapping overview](https://discourse.threejs.org/t/tone-mapping-overview/75204)
- Performance: [Utsubo 100 Three.js tips (2026)](https://www.utsubo.com/blog/threejs-best-practices-100-tips)

---

*Version: 1.0.0 — 2026-06-18. Bump when acceptance criteria or tier policy changes.*
