# REPO-PLACEMENT — frustum-aware layout

**Sources:** [`probe-frustum-crates.mjs`](../../workshop-realism-v3/probe-frustum-crates.mjs); VOID camera `(0, 1.0, 7.2)` FOV 36.

## Adopt

- **NDC gate |x| ≤ 0.98, |y| ≤ 0.98** @ canonical viewports before ship.
- **Forward push (+z)** increases screen-space separation from coil without widening |x| — primary owner lock.
- **Aspect lerp** — hold `xNarrow`/`xWide`; only z band moves for v4.

## Reject

- Manual NDC tuning without probe — always run `probe-frustum-crates.mjs` after coord edits.

## Framing v4 numeric recommendation

| Hero | z (was → v4) |
|------|----------------|
| H0 | 1.52 → **2.12** |
| H1 | 1.58 → **2.18** |
| H2 | 1.48 → **2.08** |
| H3 | 1.55 → **2.15** |
| H4 | 1.62 → **2.22** |

Lite phone z **0.85 → 1.35**; tablet **0.80 → 1.30**.

Probe pre-check (hypothesis): PASS @ 1440×900, 2560×1080, 375×812 with above values.
