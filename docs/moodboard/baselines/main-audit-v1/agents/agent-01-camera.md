## Feature: Camera (signal Z-lerp + detonation anchors)
**Score (1-5):** 2
**MANIFEST steps:** step-01 (intro idle), step-02 (signal arcs), step-03 (reveal railing), step-04 (explosion smoke), step-05 (overload peak)
**Screenshots cited:**
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click00-step-01-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click03-step-02-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click06-step-03-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-click11-step-04-webgl.png`
- `docs/moodboard/baselines/main-audit-v1/captures/head-post-hotfix/capture-head-post-hotfix-desktop-sinceDet-2p50-step-05-webgl.png`
**vs ref (docs/moodboard/v1/):**
- Ref step-01: low-angle workshop framing, torus crown ~55–63% from top, volumetric window glow, shallow DoF — capture shows centered void grid, eye-level `(0,1.0,7.2)`, no workshop volume.
- Ref step-02: camera dolly-in with coil ~50–54% height at click 3 — capture click03 shows coil mid-frame with weak environmental read; Z push toward 6.4 is present but composition still reads “test stage.”
- Ref step-03: click-6 anchor `(0,1.05,6.40)` FOV 37 — code uses continuous signal/explosion lerp, not discrete click anchors; click06/09 captures lack railing-forward composition of ref.
- Ref step-04/05: kickback Z≈6.85 + detonation pullback + overload hold `(0,1.03,6.90)` — code has `breachKick`, `detonationPullback` (+0.25Z/0.3s), `overloadSettle` (+0.1Z); overload capture is so bloom-blown that coil framing is unreadable vs ref’s readable storm silhouette.
**Code files:** `src/three/core/Camera.ts`, `src/three/core/Loop.ts` (signal/explosion/bright scroll derivation)
**Fix complexity:** M
**Recommendation:** fix
**Notes:**
- PR15 workshop preset reverted: only `VOID_PRESET` remains (`baseZ 7.2`, `y 1.0`, FOV 36–42). MANIFEST workshop path `(0,1.15,8.50) FOV 42` is unimplemented.
- Signal-based Z lerp (`7.20→6.40` via `smoothBand(manualCharge, 0.02, 0.48)`) is wired and matches the reverted architecture; scroll is no longer the driver.
- `mobileZBias +0.55` on portrait ≤430px pushes camera back, fighting MANIFEST coil-height gates on mobile.
- Bright-handoff orbit `x→-0.35` and look-at lerp exist but are untestable in steps 01–05 captures.
- FOV ramps via `signal*1 + overload*2 + bright*2` — overload peak adds +2° but portrait adds another +2°, overshooting step-05 FOV 38→40 band on mobile.
- Parallax/pointer offsets are subtle; they do not compensate for missing workshop scale cues.
