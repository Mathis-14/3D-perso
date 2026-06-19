# coil-realism-v1 — Pipeline Report

**Branch:** `fix/coil-realism-v1`  
**Reference:** `public/new_gen/generated-image-{1,3}.jpg` (MANIFEST step-01/03)  
**Master plan:** `docs/moodboard/research/coil-realism-v1/MASTER-PLAN.md`  
**Pipeline:** v5 ARMY — single implementation PR (phases 1–6; KTX2 deferred)

## Verdict: **SHIP (incremental)**

**Full comparison:** [COMPARISON.md](./COMPARISON.md) — new_gen vs WebGL vs master-plan gates.

| Gate | Target | Result | Status |
|------|--------|--------|--------|
| coilTorus (torusLum) | 0.314–0.361 | **0.3946** (~101/255) | **PARTIAL** (slightly high vs cap 92) |
| torusContrast σ | ≥ 0.045 | **0.2481** | **PASS** |
| copperColumn | ≥ 0.22 | **0.2543** | **PASS** |
| bandPeaks | ≥ 4 | **3** | **PARTIAL** (geometry — maps alone) |
| railingOrangeRatio | ≤ 0.08 | **0** | **PASS** |
| pedestalWoodVariance | read | **0.2516** | **PASS** |

## Landed (phases 1–6)

1. **coil-albedo-v1** — albedo+roughness torus/copper/steel; dark brass railing decouple (`#4a3c30` / `cageSteel`)
2. **coil-maps-1k-v1** — 1024² hero normal+AO (torus, copper); 512² steel
3. **coil-pedestal-maps-v1** — wood/iron pedestal 512² full PBR set
4. **coil-torus-clearcoat-v1** — clearcoat 0.12, anisotropy 0.15, envMapIntensity 1.16
5. **coil-side-pipe-v1** — copper maps on pipe/valve via shared `copperMat` clone
6. **coil-column-read-v1** — arc strips removed; insulation `#060504`

**Deferred:** `coil-ktx2-v1` (needs owner dep approval for `public/basis/`)

## Color anchors (new_gen)

| Material | Hex / source |
|----------|----------------|
| Torus brass | `#917a58` — step-01 weathered crown |
| Copper bands | `#c88848` — step-01 polished column |
| Railing idle | `#4a3c30` dark brass (not orange copper clone) |
| Pedestal wood | `#2c241c` family — PR23 `WORKSHOP_WOOD` / step-01 base |
| Cage steel | neutral dark gray from generator |

## Regenerate

```bash
node scripts/generate-coil-surface-maps.mjs
FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/coil-realism-v1/capture.mjs
node docs/moodboard/baselines/coil-realism-v1/probe-coil.mjs
npm run typecheck
```

## Next

- Micro-tune torus env/albedo if owner wants strict 80–92/255 cap
- P1 band geometry (rivet extrusion) for bandPeaks ≥ 4
- Optional KTX2 delivery PR7
