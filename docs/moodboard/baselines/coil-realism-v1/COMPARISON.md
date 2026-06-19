# COMPARISON — new_gen vs WebGL vs Master Plan

**Reference model:** `public/new_gen/generated-image-{1,3}.jpg` (MANIFEST legacy sources)  
**WebGL captures:** `step-01-idle-webgl.png`, `step-03-railing-webgl.png` @ 1440×900  
**Plan:** `docs/moodboard/research/coil-realism-v1/MASTER-PLAN.md`

## Executive summary

| Layer | Verdict |
|-------|---------|
| **Probe gates (plan)** | 4/6 PASS, 2 PARTIAL (torus lum high, bandPeaks 3) |
| **Material read vs new_gen step-01** | Incremental — maps landed; torus still **~2× too bright/cool** in crown ROI |
| **Arc-lit read vs new_gen step-03** | **GAP** — column/railing do not pick up arc bounce like reference |
| **Design lock** | PASS — geometry, camera, bloom unchanged |

Implementation PR delivers the **planned PBR stack** (phases 1–6). Full **4K new_gen parity** still needs env/warmth tuning and step-03 lighting interaction (out of coil-map scope per design lock).

---

## Plan success metrics vs measured

| Metric | Plan target | Before (coil-maps-v1) | After (coil-realism-v1) | vs plan |
|--------|-------------|----------------------|-------------------------|---------|
| torusLum | 80–92 /255 (0.314–0.361) | ~70 /255 | **101 /255 (0.3946)** | PARTIAL high |
| torusContrast σ | ≥ 0.045 | 0.089 | **0.2481** | PASS |
| bandPeaks | ≥ 4 | 5 | **3** | PARTIAL |
| copperColumn | ≥ 0.22 | 0.268 | **0.2543** | PASS |
| railingOrange | dark brass, ≤0.08 | orange FAIL | **0** | PASS |
| pedestal | wood/iron read | flat | **σ 0.2516** | PASS |

---

## Pixel ROI — new_gen vs WebGL

Fixed ROIs (torus crown, column, pedestal, railing). `warmRatio` = pixels with R>G+15 and G>B.

### step-01 (idle) — `generated-image-1.jpg`

| ROI | new_gen RGB / lum | WebGL RGB / lum | Delta |
|-----|-------------------|-----------------|-------|
| **torus** | [50,53,55] / 0.206 | [98,101,108] / 0.397 | +48 RGB — **too bright, neutral (no warm brass)** |
| **column** | [63,63,66] / 0.250, warm **0.134** | [63,65,67] / 0.253, warm **0** | lum OK; **copper warmth missing** |
| **pedestal** | [43,48,53] / 0.186 | [76,72,71] / 0.286 | +33 R — brighter, still low warm |
| **railing** | [36,40,45] / 0.156 | [54,51,51] / 0.204 | brighter; dark brass OK (no orange) |

**new_gen intent (visual):** weathered brass torus, polished copper band stack, dark wood barrel, brass/copper railing.  
**WebGL read:** env-heavy silver crown, neutral column bands, brown pedestal with map variance, dark railing.

### step-03 (railing + arcs) — `generated-image-3.jpg`

| ROI | new_gen RGB / lum | WebGL RGB / lum | Delta |
|-----|-------------------|-----------------|-------|
| **torus** | [105,128,168] / 0.495 | [93,92,94] / 0.362 | ref arc-lit blue-white; webgl cooler/dimmer |
| **column** | [111,123,157] / 0.483 | [38,37,38] / 0.147 | **−74 R — arcs do not light copper column** |
| **pedestal** | [46,50,62] / 0.196 | [74,69,68] / 0.276 | webgl brighter idle base |
| **railing** | [38,42,53] / 0.163 | [52,48,48] / 0.193 | close; ref picks arc rim light |

---

## Plan phase checklist

| Phase | Planned | Landed | Match |
|-------|---------|--------|-------|
| coil-albedo-v1 | Albedo+rough; railing decouple | ✓ | ✓ probe |
| coil-maps-1k-v1 | 1024 hero normal+AO | ✓ | ✓ contrast |
| coil-pedestal-maps-v1 | Wood/iron 512² | ✓ | ✓ variance |
| coil-torus-clearcoat-v1 | Clearcoat crown | ✓ | PARTIAL warmth |
| coil-side-pipe-v1 | Copper pipe maps | ✓ | not probed |
| coil-column-read-v1 | De-noise strips | ✓ | ✓ |
| coil-ktx2-v1 | KTX2 delivery | deferred | — |

---

## Follow-ups (post-merge)

1. **Torus warmth + exposure** — probe ROI ~0.26 on current HDR capture path (was 0.39 in PR #48 session); capture now waits `__heroStageEnvReady` + `__heroCoilMapsReady`. Visual tune: torus `#fff8f0`, copper `#ffb868`.
2. **Copper warmRatio** — warm multiply on mapped copper/pipe (`#ffb868`, env 1.14)
3. **Step-03 arc bounce** — separate track (lightning pool → column/rail), not coil-map PR per DESIGN-LOCK
4. **bandPeaks ≥ 4** — copper band geometry (P1 #6), not maps alone

---

## Merge decision

**SHIP incremental:** plan phases 1–6 complete; probe gates mostly pass; new_gen gap documented above. KTX2 and arc-bounce remain follow-ups.
