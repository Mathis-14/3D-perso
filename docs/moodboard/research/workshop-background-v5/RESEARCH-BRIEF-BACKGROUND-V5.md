# RESEARCH-BRIEF-BACKGROUND-V5

**Program:** workshop-background-v5  
**Merged from:** REPO-SHELL … REPO-ATMOSPHERE + DESIGNER-01 … DESIGNER-10

## Locked implementation

### Shell (commit 3)

| Element | Spec |
|---------|------|
| Side windows | `addSideWallWindow('left'|'right', SIDE_WINDOW_Z)` @ `x = ±SIDE_WALL_X` |
| Back windows | Demoted to `BACK_NARROW_*` panes @ x ±4.2 |
| Ceiling garnish | Pulley + rope + plumb bob @ `CEILING_GARNISH_*` (full tier) |
| Shafts | Side-aligned god-ray planes tied to `computeWindowBoost` |

### Props + atmosphere (commit 4)

| Element | Spec |
|---------|------|
| `WorkshopBackgroundProps.ts` | Stool rear-left, 4 pipes, shelf stack, wall rope |
| Window cap | `effectiveWindowBoost` caps at 0.30 when `signal > 0.5` |
| Wire-in | `createWorkshopProps` adds background group (full tier) |

### Unchanged

- Hero crate layout (v4 z band 1.98–2.12)
- Coil / camera / bloom
- `buildCrateModule` geometry

## Gates

| Metric | Target |
|--------|--------|
| propPeaks.total | ≥ 2 |
| Frustum | PASS @ 1440×900 + 375×812 |
| coil diff | 0 |
| Owner UI | step-01 vs generated-image-1 |

## Dev QA

`PORT=3003 npm run dev` — `FIDELITY_URL=http://localhost:3003`

## PR scope

Single PR, 5 commits per baseline PLAN.
