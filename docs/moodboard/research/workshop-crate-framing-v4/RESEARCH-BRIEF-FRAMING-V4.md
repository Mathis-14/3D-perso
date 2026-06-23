# RESEARCH-BRIEF-FRAMING-V4

**Program:** workshop-crate-framing-v4  
**Merged from:** REPO-INSTANCING … REPO-PBR + DESIGNER-01 … DESIGNER-10

## Locked layout (v4)

### Full-tier z band (v4 shipped)

| ID | z (v4) | yOffset |
|----|--------|---------|
| H0–H4 | **1.98–2.12** (+0.5 forward) | H4 **0.38** |

Lite phone z **1.12**; tablet **1.18**. Bench: `{ x: h1.x - 0.9, z: h1.z + 0.35 }`.

### Unchanged

- `FULL_CRATE_LAYOUT` depth row (z ≥ 3.6)
- |x| narrow/wide anchors
- `buildCrateModule.ts` geometry
- Coil / camera / bloom

## Gates

| Metric | Target |
|--------|--------|
| Frustum | \|ndcX\|, \|ndcY\| ≤ 0.98 all canonical viewports |
| crate σ | ≥ 0.035 |
| platform Δ | ≥ 0.12 |
| propPeaks | ≥ 2 |
| coil diff | 0 |

## Dev QA

`PORT=3003 npm run dev` — `FIDELITY_URL=http://localhost:3003`

## PR scope

Single PR, 5 commits per baseline PLAN.
