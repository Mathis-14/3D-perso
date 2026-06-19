# DESIGN-02 — Signal glow surround

**Agent:** DESIGNER-02  
**Input:** [DESCRIBE-02](./DESCRIBE-02-signal-glow.md)  
**MANIFEST:** `step-02` — `signal`  
**Scope:** ENV ONLY — no coil geometry, copper bands, torus, or railing mesh changes.

## Three.js module mapping

| DESCRIBE region | Target module | Strategy |
|-----------------|---------------|----------|
| Shell structure (unchanged) | `WorkshopShell.ts` | Same wall/beam/window meshes as step-01. Signal phase modulates pane emissive + shaft opacity via `scroll.signal` — no geometry delta. |
| Window relative dimming | `WorkshopShell.ts` + `WorkshopLighting.ts` | `windowBoost = max(signal, manualCharge × 0.6)` raises window emissive/point lights — **opposite** of DESCRIBE “windows 30–40% dimmer vs platform pool”. Env-only fix: cap `windowBoost` contribution or add inverse rim on panes when `signal > 0.05` (GAP — see Risks). Platform pool itself is coil-adjacent bounce (out of scope). |
| Floor pool + platform rim | `workshopMaterials.ts` + `Stage.ts` | Floor shader has no `uSignal` uniform today — cool pool read at signal comes from scene lights + coil spill (coil out of scope). `breathe` `PointLight` (`ACCENT_ARC`) stays **0** until overload (`groundVisualPolicy`). Grid/ring remain off (`gridMix = 0`). |
| Prop edge highlights | `WorkshopProps.ts` + `WorkshopLighting.ts` | Existing PBR materials respond to brighter window/key fill. `propRimFade` suppresses warm practicals as `signal` rises — shifts prop read toward cool window/specular edge (matches DESCRIBE crate/brass rim). |
| Mid-ground legibility | `WorkshopLighting.ts` | Window directionals gain `signal × 0.22`; point lights `signal × 0.12`. Left proxy band (x −3.2–4.4, z 1.4–2.2) gets more directional energy. |
| Atmosphere / contrast | `Stage.ts` | `isIdle` false when `signal ≥ 0.05`: fog density ramps `FOG_BASE_DENSITY + signal × FOG_SIGNAL_RAMP` (0.03); background lerps toward `SCENE_BG`; fog color shifts away from idle window tint. |
| Camera push (env framing) | `Camera.ts` (read-only) | Signal lerps Z **7.20 → 6.40** — increases central third key; no env code change, but acceptance screenshots must use signal scroll position. |

## Prop catalog (implementation)

Same instances as step-01 — signal phase is lighting/material-response only, no new meshes.

| ID | Signal-phase behavior | Driven by |
|----|----------------------|-----------|
| `crate-inst-*` | Facing planes pick up cool specular + window boost | `mat-crate-wood` envMapIntensity 0.42 + window directionals |
| `crate-proxy-*` | Left bay (x < 0) more legible — warm rim fades, cool fill dominates | `propRimFade`, window lights |
| `paper-inst-*` | Top faces lift slightly from increased window point intensity | emissive base 0.04 + scene fill |
| `rope-floor-0` | Fiber loops catch rim on sun-facing curve segments | standard roughness 0.95 |
| `window-emissive-*` | Brighter panes — may overpower DESCRIBE relative-dim target | `tickWindowIntensity`: `0.66 + signal × 0.55` |
| `shaft-godray-*` | Opacity cap rises with fog density | `min(0.18, 0.17 × (1 + fogDensity × 6))` |

**No new prop IDs** for signal. DESCRIBE brass funnel / bench tools remain unmodeled — specular ping on `mat-proxy-crate` + `mullion-stone` is the current stand-in.

## Material table

| Material key | Idle base | Signal-phase response | Change type |
|--------------|-----------|----------------------|-------------|
| `wood-wall` | `#3a3028` | Near-platform faces: cool bounce from brighter window lights | indirect — no uniform |
| `beam-wood` | `#44382e` | Underside rim from central key + window boost | indirect |
| `window-emissive` | emissiveIntensity **0.66** | **0.66 + signal × 0.55** (× flicker) | `WorkshopShell.tickWindowIntensity` |
| `shaft-godray` | opacity **~0.157** | up to **0.18** cap | fog-coupled in shell tick |
| `mat-crate-wood` | `#5a4838` | highlights toward `#4a5a68` family per DESCRIBE | env + light only |
| `mat-proxy-crate` | `#8a7058` | stronger facing-plane read (left bench zone) | `propRimFade` reduces warm wash |
| `mat-paper` | `#e8e4dc` | lit top sheets `#d0c8a0` read via increased fill | light only |
| `mat-rope` | `#4a3c2e` | rim on exposed tube segments | light only |
| `floor-shader` | stone `#12141a`–`#252830` | DESCRIBE pool zone `#303848` — **not yet authored** | GAP: no `uSignal` tint in shader |
| `mullion-stone` | metalness 0.65 | localized hot spots under signal | specular response |

**Phase tint target:** atmospheric fringe `#7ec4ff` — align via `ACCENT_ARC` `#5a88b8` on any future floor-pool light; today signal env fringe is window/fog driven, not violet/orange.

## Lighting deltas (this frame)

| Light | Idle | Signal (`scroll.signal → 1`) |
|-------|------|------------------------------|
| `window-dir-left/right` | **0.88** | **0.88 + signal × 0.22** (× flicker × liteScale) |
| `window-point-left/right` | **0.52** | **0.52 + signal × 0.12** |
| `prop-rim-left/right` | **0.38 / 0.32** | **`base × max(0, 1 − signal/0.15)`** → **0** by signal 0.15 |
| `prop-fill` | **0.18** | **0.18 × propRimFade** → **0** by signal 0.15 |
| `window-emissive` | **0.66** | **0.66 + signal × 0.55** |
| `stage-rim` | **0.58** | unchanged (scroll-driven coil lights separate) |
| `stage-fill` | **0.48** | unchanged |
| `breathe` | **0** | **0** (still overload-gated — not signal) |
| `scene.fog.density` | **0.039** (×0.85) | **0.046 + signal × 0.03** |
| `scene.fog.color` | `SCENE_BG → WINDOW_LIGHT @ 0.30` | `SCENE_BG → FOG_WORKSHOP @ 0.55` |
| `scene.background` | `FOG_WORKSHOP → WINDOW_LIGHT @ 0.12` | lerps toward `SCENE_BG` as signal rises |
| `backdrop-arc` | hidden (`arcSignal ≤ 0.35`) | may edge visible at high signal — env fringe only, not bolt wash |

**Relative balance (DESCRIBE):** platform cool pool should dominate window rectangles. Current env code **brightens** windows with signal — document as known GAP; env-only remediation options: (a) clamp emissive boost above signal 0.2, (b) add floor `uSignal` cool tint in shader, (c) separate platform spill `PointLight` in `Stage.ts` tied to `scroll.signal` (not coil mesh).

## Lite tier (`width < 800`)

- **Props kept / dropped:** same as step-01 lite — 4 crates, 2 proxies.
- **Signal deltas:** `liteScale = 0.65` on all `WorkshopLighting` intensities; single window + shaft; `window-emissive` base **0.38** (not 0.66). Reduced-motion lite may hold fog at `fogBaseDensity × 0.85` even when not idle.
- **Map tier:** `RoomEnvironment` only — brass/specular pings weaker; accept lower prop rim contrast.

## Risks

- **Performance:** Signal ramp is uniform/light-only — no extra draw calls. Fog density increase slightly raises fill cost; monitor mobile lite.
- **Frustum (VOID Z=7.2 FOV 36):** Camera push to Z **6.40** at full signal widens peripheral prop visibility — verify rear crates z 7.0 do not flatten depth cue. Perimeter silhouettes must stay sub-threshold vs central pool.
- **Window/platform balance GAP:** Code brightens windows with `signal`; DESCRIBE requires windows **dimmer** than platform pool. Requires env-only tuning (shell cap or floor spill light) — not coil edits.
- **Floor pool GAP:** No signal uniform on floor shader — central cool tile read depends on coil spill + stage lights. Add `uSignal` lerp in `createFloorMaterial` fragment shader for env-owned pool.
- **breathe mismatch:** `computeGroundVisualState` ignores `scroll.signal` — platform glow at step-02 may under-read until floor shader or stage spill light is added.

## Out of scope (coil)

Arc geometry, coil emissive, copper heat, torus spill mesh — coil track. This design describes env module response to `scroll.signal` only; coil-driven platform luminance is referenced for acceptance context but not modified here.
