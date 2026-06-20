# VERIFY — workshop-surround-v1

## Code gates

- [x] `npm run typecheck` passes
- [x] Zero files under `src/three/scenes/coil/` modified
- [x] Env changes limited to `environment/*`, `Stage.ts` fog hold, `createHeroExperience.ts` map gate

## Visual gates (automated)

Run after captures:

| Script | Pass |
|--------|------|
| `probe-bands.mjs` | `propPeaks.total ≥ 2` |
| `probe-clutter.mjs` | crate ROI σ ≥ 0.018 |

## Visual gates (manual)

- [ ] step-01 side-by-side vs `ref-step-01-intro-idle.jpg`
- [ ] step-03 platform pool spill vs `ref-step-03-reveal-railing.jpg`
- [ ] Lite tier 375×812 — props culled, no crash

## Verdict

**SHIP** pending owner UI check on captures.
