# VERIFY — workshop-background-v5

**Date:** 2026-06-23

| Check | Result |
|-------|--------|
| `npm run typecheck` | PASS |
| `probe-frustum-crates.mjs` @ 1440×900 | PASS (max ndcX 0.972) |
| `probe-frustum-crates.mjs` @ 375×812 | PASS (max ndcX 0.962) |
| `probe-clutter.mjs` crate σ | PASS (L 0.133, R 0.072 ≥ 0.035) |
| `probe-platform.mjs` delta | PASS (0.233 ≥ 0.12) |
| Coil diff | 0 (no coil edits) |
| Scope | env shell/props/lighting only |

**Captures:** `screenshots/idle-desktop-1440x900-webgl.png`, `idle-mobile-375x812-webgl.png`, `signal-mid-charge-webgl.png` @ port 3003. Step-04 capture timed out on reload — retry optional.

**Owner UI gate:** OPEN — side-by-side vs `generated-image-1.jpg` step-01.
