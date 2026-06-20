# VERIFY — workshop-props-v2

| Gate | Method | Result |
|------|--------|--------|
| Typecheck | `npm run typecheck` | **PASS** |
| Coil isolation | No edits to `TeslaCoil.ts`, `coil/*` mesh/maps | **PASS** |
| Maps gate | `__heroWorkshopMapsReady` in capture script | **PASS** |
| `propPeaks.total` | `probe-bands.mjs` | ≥ 2 (see `probe-bands.json`) |
| Crate σ | `probe-clutter.mjs` left/right | ≥ 0.035 target |
| Draw calls | `probe-drawcalls.mjs` | informational (PR3 gate ≤ 80) |

**Owner UI:** compare `click00-step-01-webgl.png` vs `public/new_gen/generated-image-1.jpg`.
