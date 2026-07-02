# ui-improvement-v1 — Planner

**Branch:** `feat/ui-improvement`  
**MANIFEST frames:** step-01 (boot + floor), step-02–04 (charge UX), step-07 unchanged  
**Feedback source:** owner UI review (French)

## Programs shipped

| PR | Slug | Scope |
|----|------|-------|
| 1 | `hero-boot-gate-v1` | `hero:assets-ready` + boot scrim + canvas fade-in |
| 2 | `floor-seamless-v1` | Floor shader slab/UV retune |
| 3 | `charge-hold-v1` | Pointer hold + global Space/Enter + copy |
| 4 | `showroom-theme-polish-v1` | Theme tokens, section fades, OpenAlpha accent |

## Deferred

- HDRI visible skybox / hdr-ibl-v2 (owner intent ambiguous)
- Sketchfab glTF coil (coil no-touch; reference-only)

## Gates

- No triple asset pop on cold load (boot curtain)
- step-01 floor macro tiling reduced
- Hold full charge ~2–3s; keyboard works without Tab focus
- Post-landing theme rhythm preserved
