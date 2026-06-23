# REPO-GEOMETRY — merged slat crates

**Sources:** three.js `BufferGeometryUtils.mergeGeometries`; [`buildCrateModule.ts`](../../../../src/three/scenes/environment/buildCrateModule.ts).

## Adopt

- **Merged slats + material groups** — wood / interior / iron indices; iron excluded from wood map bind (realism-v3 lock).
- **Vertical Z-face slats** — camera-facing planks at idle VOID; fixes stripe read.
- **Protrude + backing** — `SLAT_PROTRUDE` depth for silhouette σ ≥ 0.035.

## Reject

- CSG boolean cuts for this PR — layout pass only; geometry frozen unless designer scores ≤2/5 (all designers scored slats ≥3/5 vs ref-1).

## Framing v4 impact

No `buildCrateModule.ts` edits. Forward z push improves composition without remesh.
