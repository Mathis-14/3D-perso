# GAP-ANALYSIS — workshop-surround-v1

**Agent:** GAP-ANALYST  
**Inputs:** DESCRIBE-01..06, DESIGN-01..06, current WebGL (`src/three/scenes/environment/*.ts`), `workshop-env-v3/REPORT.md`

**Baseline context:** `workshop-env-v3` closed the step-01 **props gate** (frustum repositioning, silhouette probe `propPeaks.total ≥ 2`, composite **3.5–3.7**). That pass fixed *visibility*, not *fidelity*. Remaining gaps below are measured against `new_gen/generated-image-*.jpg` and MANIFEST step acceptance — not against v2 off-frustum failure.

---

## P0 — Screenshot / step-01 blockers

| Gap | new_gen | Current code | Priority |
|-----|---------|--------------|----------|
| **Flat proxy cubes vs slatted wood crates** | Weathered oak/pine crates with visible plank grain, iron banding, chipped edges; stacked 1–2 high with varied silhouettes (DESCRIBE-01 §Props) | All clutter is `BoxGeometry(0.6, 0.5, 0.6)` — 12× `InstancedMesh` + 6× individual proxy `Mesh` in `WorkshopProps.ts`. Proxy material uses `flatShading: true`, `#8a7058` — reads as tan game cubes, not slatted wood. v3 only repositioned boxes in-frustum. | **P0** |
| **Emissive blue windows vs frosted glass** | Grimy, frosted, dust-coated glass — soft cool-blue luminous rectangle behind transmission; roughness 0.15–0.30; no sharp exterior (DESCRIBE-01 §Windows, `#5a7088` behind frost) | `createWindowEmissiveMaterial()` in `workshopMaterials.ts`: `MeshPhysicalMaterial` with `emissive: WINDOW_LIGHT` (`#9eb8d4`), `emissiveIntensity: 0.66`, opaque emissive panes. Reads as flat blue light panels, not frosted glass. `tickWindowIntensity` boosts emissive with `signal` — opposite of subordinate window read at later phases. | **P0** |
| **Clutter density / catalog coverage** | High perimeter crate stacks; medium-high paper drifts; 2–4 rope coils; workbenches (1–2); brass horn/funnel; pulley/hoist; plumb bob; pipe scatter; stool (DESCRIBE-01 §Props catalog) | **12 crates + 6 proxies + 3 paper sheets + 1 rope coil** only (`WorkshopProps.ts`). No benches, brass props, ceiling hardware, pipe sections, or floor debris scatter. Perimeter reads sparse vs reference — proxy band stands in for benches but is same box geometry. Papers limited to 3 flat boxes on crate tops. | **P0** |
| **Wall material read (brick/stone vs wood planes)** | Aged dark brick or stone — matte, irregular, cold `#1a1c22–#2d3038` (DESCRIBE-01 §Architecture) | `createWoodWallMaterial()` `#3a3028` on flat `PlaneGeometry` back + side walls (`WorkshopShell.ts`). No mortar breakup, no stone/brick normal variation. | **P0** |

---

## P1 — MANIFEST step-01 env

| Ticket | Gap | Module |
|--------|-----|--------|
| ENV-01 | Window placement: DESCRIBE side-wall tall windows (left/right bays); implementation mounts apertures on **back wall** at x ±4.2 (`WorkshopShell.ts` `addFramedWindow`). Enclosure read OK at distance; composition mismatch vs reference framing. | `WorkshopShell.ts` |
| ENV-02 | Platform dais tier: DESCRIBE shallow stone/wood tiers with worn lip and cool rim; floor shader has `platformMask` + `edgeAo` but no explicit tier geometry or lip mesh. | `workshopMaterials.ts` / `WorkshopFloor.ts` |
| ENV-03 | God-ray shafts are static `MeshBasicMaterial` planes (`opacity ~0.17`), not volumetric particulate with soft falloff. Acceptable proxy -0.3 vs reference haze shafts. | `WorkshopShell.ts` |
| ENV-04 | Ceiling structure: joists/cross-beams implied by 4 beam boxes + fog; no ceiling mesh — upper volume less legible than reference. | `WorkshopShell.ts` |
| ENV-05 | Brass / warm accent glints: DESCRIBE tarnished brass on crate tops and benches; no brass geometry — mullion `metalness: 0.65` is only specular stand-in. | `WorkshopProps.ts` (new prop pass) |
| ENV-06 | Paper clutter: DESCRIBE medium-high floor drifts and bench scatter; **3** instanced paper boxes only, all on crate tops — no floor drifts. | `WorkshopProps.ts` |
| ENV-07 | Rope density: DESCRIBE 2–4 visible coils (floor + wall hooks); **1** floor `TubeGeometry` coil, no wall hooks. | `WorkshopProps.ts` |
| ENV-08 | Idle fog/depth: v3 holds fog ×0.85 + background lerp — **PASS** per REPORT. Monitor after prop geometry swap (silhouette probe regression risk). | `Stage.ts` |

---

## P2 — Phase-specific (step-02/03 env)

| Frame | Env-only gap | Module |
|-------|--------------|--------|
| **step-02 signal** | **Window/platform balance inverted:** code brightens window emissive `0.66 + signal × 0.55`; DESCRIBE requires windows **30–40% dimmer** than platform cool pool. | `WorkshopShell.ts` `tickWindowIntensity`, `WorkshopLighting.ts` |
| **step-02 signal** | **No env-owned floor cool pool:** `computeGroundVisualState` ignores `scroll.signal`; `breathe` PointLight overload-gated only. DESCRIBE localized `#303848` pool on platform surround unmet. | `workshopMaterials.ts` (`uSignal` uniform), `Stage.ts`, `groundVisualPolicy.ts` |
| **step-02 signal** | Prop warm rim fades correctly (`propRimFade`) but without platform spill, central key under-reads vs reference. | `WorkshopLighting.ts` |
| **step-03 reveal** | **Platform radial cool fill:** DESCRIBE hot center `#8aa8c8` on dais; no `uReveal` / radial tint in floor shader — pool depends on coil spill (out of env scope). | `workshopMaterials.ts`, `Stage.ts` |
| **step-03 reveal** | **Long sharp prop shadows:** DESCRIBE radial shadows from crates/rope/bench legs; no `castShadow` / shadow maps on props. | `WorkshopProps.ts`, `WorkshopLighting.ts` |
| **step-03 reveal** | Window emissive at signal peak ~**1.0** risks overpowering center discharge; inherited step-02 GAP. | `WorkshopShell.ts` |
| **step-03 reveal** | Missing midground read props: workbench tool walls, brass horns, hanging sphere — proxy crates + mullion specular only. | `WorkshopProps.ts` |
| **step-04 explosion** | **Fog ignores `scroll.explosion`:** soft shadow diffusion partially unmet at env-fog layer; depth collapse relies on `OverloadSmoke` meshes only. | `Stage.ts` |
| **step-04 explosion** | **Smoke onset delay:** `SMOKE_RAMP_START = 0.75s` — MANIFEST early detonation frames 0–0.75s may show little smoke. | `OverloadSmoke.ts` / `detonationTiming.ts` (coil-invoked, env acceptance) |
| **step-04 explosion** | Window legibility through smoke: pane emissive vs smoke alpha ordering may need tuning at `BACK_WALL_Z`. | `WorkshopShell.ts`, `OverloadSmoke.ts` |

---

## P3 — Plan-only (steps 04–06)

| Frame | Gap | Deferred reason |
|-------|-----|-----------------|
| **step-04 detonation** | Smoke retint toward ice-white peak (`#c8d8e8–#e8f0ff`); current layers `#4a6080–#a8cce8` blue-gray. | Coil-coupled — `OverloadSmoke.ts` |
| **step-04 detonation** | Orange floor strike pools (`#ff9a40`, 2+ at `FLOOR_SURFACE_Y`); `StrikeEventBuffer` exists but rate depends on bolt batch. | Coil-coupled — `StrikeEventBuffer.ts`, strike channel |
| **step-05 overload** | Window suppress to near-black (`#0e1218–#1a2030`) at smoke peak; shaft opacity → 0.04–0.06. | **DESIGN-05 ENV delta** — not yet in `WorkshopShell.ts` |
| **step-05 overload** | Fog density ramp `FOG_BASE_DENSITY + overloadVisual × 0.018` during overload band. | **DESIGN-05 ENV delta** — `Stage.ts` |
| **step-05 overload** | `breathe` cool floor wash `#b8e8ff→#e4f2ff` at overload peak. | Coil-coupled — `Stage.ts` + `groundVisualPolicy.ts` |
| **step-05 overload** | Suspended spark particulate in smoke volume. | Coil-coupled — `OverloadLightning.ts` |
| **step-06 papers chaos** | **64 flying papers** toroidal orbit (`ElectrostaticPapers.ts`); spawn threshold code `0.42` vs MANIFEST `0.6`. | Coil-coupled — not `Workshop*` |
| **step-06 papers chaos** | Window spill **restore** vs step-05 suppress (`#283038–#3a4550`, emissive 0.28–0.42). | **DESIGN-06 ENV delta** — `WorkshopShell.ts` |
| **step-06 papers chaos** | Mist slightly less opaque than step-05 peak; beam readability through paper vortex. | Coil-coupled — `OverloadSmoke.ts` fade coordination |
| **step-06 papers chaos** | Lite tier: 0 dynamic papers — static clutter only; acceptable per DESIGN-06. | Tier policy |

---

## Rank summary

| Priority | Count | Ship impact |
|----------|-------|-------------|
| **P0** | 4 | Blocks step-01 screenshot fidelity vs `new_gen/generated-image-1.jpg` despite v3 props-gate PASS |
| **P1** | 8 | step-01 MANIFEST env polish; can ship incrementally after P0 prop/window pass |
| **P2** | 10 | step-02/03/04 env response; signal floor pool + window balance are highest within band |
| **P3** | 10 | steps 04–06 coil-coupled or DESIGN plan-only; defer until P0/P1 surround lands |

**Recommended implementation order:** P0 crate geometry + window frost material → P0 clutter catalog expansion → P0 wall stone/brick → P1 platform tier → P2 `uSignal` floor pool + window balance cap → P3 overload window suppress/restore (DESIGN-05/06 env deltas on coil track).

---

## Coil boundary check

- Files that must NOT change: `src/three/scenes/coil/**`, `TeslaCoil.ts`
- Env modules in scope: `WorkshopShell.ts`, `WorkshopProps.ts`, `WorkshopFloor.ts`, `WorkshopLighting.ts`, `workshopMaterials.ts`, `createWorkshopEnvironment.ts`, `stageConstants.ts`
- Coil-coupled but env-acceptance-relevant (read-only for surround PR): `OverloadSmoke.ts`, `StrikeEventBuffer.ts`, `ElectrostaticPapers.ts`, `Stage.ts` fog/breathe ticks, `groundVisualPolicy.ts`

---

## Evidence anchors

| Source | Key finding |
|--------|-------------|
| `workshop-env-v3/REPORT.md` | Props gate **PASS** (silhouettes, probe ≥2); composite **3.5–3.7**; geometry still flat `#8a7058` boxes |
| `WorkshopProps.ts` L25–27, L86–95 | All props `BoxGeometry`; proxy `flatShading: true` |
| `workshopMaterials.ts` L44–53 | Window = emissive pane, not transmission frost |
| `WorkshopShell.ts` L127–128, L161–171 | Back-wall windows; emissive boosts with `signal` |
| DESCRIBE-01 | Slatted crates, frosted glass, high clutter density — primary P0 targets |
| DESIGN-01 §Risks | Missing catalog props acknowledged; proxy stand-ins interim |
