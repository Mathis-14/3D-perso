# coil-realism-v1 — Implementation PLAN

**Branch:** `fix/coil-realism-v1`  
**Master plan:** `docs/moodboard/research/coil-realism-v1/MASTER-PLAN.md`  
**Single PR:** all 6 implementation phases + v5 army

## Commits (this PR)

1. `fix: coil-albedo-v1` — albedo/roughness loader, railing decouple, generator
2. `fix: coil-maps-1k-v1` — 1024 hero normal+AO
3. `fix: coil-pedestal-maps-v1` — pedestal wood/iron maps
4. `fix: coil-torus-clearcoat-v1` — clearcoat + anisotropy tuning (in loader apply)
5. `fix: coil-side-pipe-v1` — copper pipe/valve materials
6. `fix: coil-column-read-v1` — remove arc strips, darken insulation
7. `docs: coil-realism-v1 baseline + AGENTS`

## Gates

| Metric | Bar |
|--------|-----|
| torusLum (coilTorus) | 0.314–0.361 (80–92/255) |
| torusContrast | ≥ 0.045 |
| bandPeaks | ≥ 4 |
| copperColumn | ≥ 0.22 |
| railingOrangeRatio | ≤ 0.08 |
