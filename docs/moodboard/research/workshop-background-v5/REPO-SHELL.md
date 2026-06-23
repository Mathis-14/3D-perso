# REPO-SHELL — side-wall windows + frosted glass

**Sources:** [`WorkshopShell.ts`](../../../../src/three/scenes/environment/WorkshopShell.ts); three.js `MeshPhysicalMaterial` transmission pattern.

## Adopt

- **`addSideWallWindow(side, z)`** — rotate framed panes ±90° on Y; place at `x = ±SIDE_WALL_X`, `z = SIDE_WINDOW_Z`.
- Reuse `createFrostedWindowMaterial()` + mullion/frame helpers; push materials into `windowMaterials[]` for boost tick.
- **Demote back-wall** full windows to narrow panes (`BACK_NARROW_*`) — side walls carry primary ref read.
- God-ray shafts from side windows: thin `PlaneGeometry` aligned with wall normal, opacity tied to `computeWindowBoost`.

## Reject

- HDRI exterior through glass — keep frosted emissive only.
- Duplicate full-size back + side windows — back panes stay subordinate.

## v5 anchors

| Constant | Value |
|----------|-------|
| `SIDE_WINDOW_Z` | −1.2 |
| `SIDE_WINDOW_WIDTH` | 3.2 |
| `BACK_NARROW_WINDOW_WIDTH` | 1.6 |
