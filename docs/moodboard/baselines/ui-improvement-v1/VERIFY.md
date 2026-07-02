# ui-improvement-v1 — Verifier

**Verdict:** SHIP (code)

| Check | Result | Notes |
|-------|--------|-------|
| `npm run typecheck` | **PASS** | |
| Boot gate dispatches `hero:assets-ready` | **PASS** | `createHeroExperience.ts` |
| `__hero*Ready` set on failure paths | **PASS** | HDR/coil/workshop finally blocks |
| 8s boot timeout fail-open | **PASS** | `HERO_ASSETS_BOOT_TIMEOUT_MS` |
| Floor `slabSize` 8×8 | **PASS** | `workshopMaterials.ts` |
| Coil mesh untouched | **PASS** | |
| `bloomConstants.ts` untouched | **PASS** | |
| Hold uses pointer events | **PASS** | `ImmersiveLanding.tsx` |
| Global Space/Enter | **PASS** | document `keydown` |
| OpenAlpha accent canvas | **PASS** | lazy IntersectionObserver |
| `data-showroom-theme` on 4 sections | **PASS** | |

**Owner UI gate:** required for merge (step-01 side-by-side + trackpad hold pass).
