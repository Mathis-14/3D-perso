# workshop-realism-v3 — PLAN

**Branch:** `fix/workshop-realism-v3`  
**Brief:** [`RESEARCH-BRIEF-V3.md`](../../research/workshop-realism-v3/RESEARCH-BRIEF-V3.md)  
**Frame:** MANIFEST `step-01`

## Problem

PR #51 + owner feedback: crates still stripe-like; platform/midground void around coil vs `generated-image-1.jpg`.

## Commits

1. `crate-realism-v3` — buildCrateModule, materials, map bind split
2. `props-layout-v3` — WorkshopProps heroes, clutter, garnish
3. `surround-platform-v3` — WorkshopFloor dais, floor shader, shell shafts, lighting
4. `docs: workshop-realism-v3 baseline` — probes, REPORT, AGENTS

## Do not touch

`TeslaCoil.ts`, `coil/*` mesh, `Camera.ts`, `bloomConstants.ts`

## Gates

| Metric | Target |
|--------|--------|
| `propPeaks.total` | ≥ 2 |
| crate σ | ≥ 0.035 |
| platform lip Δ | ≥ 0.12 |
| Coil diff | 0 |
