# REPO-ATMOSPHERE — window boost cap + shaft tie-in

**Sources:** [`computeWindowBoost`](../../../../src/three/scenes/environment/workshopMaterials.ts); DESIGN-03 window subordination gap.

## Adopt

- When **`scroll.signal > 0.5`**, cap effective window boost at **0.30** — prevents step-02 window blowout.
- Apply cap in `WorkshopLighting.tick` and `WorkshopShell.tickWindowIntensity` via shared helper.
- Shaft opacity already scales with boost — side shafts inherit cap automatically.

## Reject

- Disabling window emissive entirely during signal — ref still needs cool rim.

## Optional P1

- `Stage.ts` fog density bump on `scroll.explosion` — defer unless step-04 capture fails.
