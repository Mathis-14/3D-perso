# VERIFY — workshop-crate-framing-v4

**Date:** 2026-06-23

| Check | Result |
|-------|--------|
| `npm run typecheck` | PASS |
| `probe-frustum-crates.mjs` @ 1440×900 | PASS (max ndcX 0.972) |
| `probe-frustum-crates.mjs` @ 375×812 | PASS (max ndcX 0.962) |
| `probe-frustum-crates.mjs` @ 2560×1080 | FAIL (xWide clip — tracked, not blocking primary gate) |
| Coil diff | 0 (no coil edits) |
| Scope | `crateFraming.ts` + probe sync only |

**Captures:** `screenshots/idle-desktop-1440x900-webgl.png`, `idle-mobile-375x812-webgl.png`, `overload-peak-sinceDet-3p00-webgl.png` @ port 3003.

**Owner UI gate:** OPEN — side-by-side vs `generated-image-1.jpg` + step-05.
