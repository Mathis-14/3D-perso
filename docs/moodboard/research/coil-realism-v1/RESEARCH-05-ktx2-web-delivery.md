# RESEARCH-05 — KTX2 Web Delivery

**Lens:** R05 — UASTC vs ETC1S, transcoder path  
**Repo:** PNG-only today; no `KTX2Loader` wired  
**Design-lock:** yes (loader infra only)

## Findings

1. **VRAM:** PNG/JPEG decompress to full RGBA on GPU (1024² ≈ 4MB VRAM each). KTX2 stays GPU-compressed (~10× memory reduction). ([Utsubo Three.js tips](https://www.utsubo.com/blog/threejs-best-practices-100-tips))
2. **Mode split:** **UASTC** for normals/hero quality; **ETC1S** for albedo/AO/size. Rule: UASTC normals, ETC1S diffuse. ([Babylon KTX2 normals thread](https://forum.babylonjs.com/t/how-to-use-ktx2-basis-compressed-normals/16021))
3. **Three.js setup:** `KTX2Loader.setTranscoderPath('/basis/').detectSupport(renderer)` + attach to GLTFLoader or manual load. ([IGC pipeline](https://intelligentgraphicandcode.com/development/threejs-interfaces/asset-pipeline))
4. **CLI:** `gltf-transform uastc` / `ktx2 --compress uastc`; `toktx --encode uastc --assign_oetf linear` for normals. ([Basis Universal docs](https://binomialllc.github.io/basis_universal/))
5. **ROI for coil:** ~18 map files at 1024² — KTX2 valuable at **coil-ktx2-v1** (PR #7), not first PR. Single-scene 6–12 textures: PNG acceptable if total <500KB gzip.
6. **New dep path:** `public/basis/` transcoder wasm — needs owner approval per AGENTS.md.

## Recommended sequence

1. PNG/WebP 1024² albedo+roughness+normal+AO (coil-albedo-v1, coil-maps-1k-v1)
2. KTX2 UASTC normals + ETC1S albedo (coil-ktx2-v1)

## Risks

- Transcoder LCP cost on first visit.
- Lite tier may skip KTX2 decode — keep PNG fallback.

## Design-lock compliance

**Yes** — delivery format only.
