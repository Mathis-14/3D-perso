# Mantra showroom v1 — situation (Phase 0)

**Date:** 2026-07-06 · **Branch:** `main` · **Gate:** read-only inventory

## Repo state

- `main` synced with `origin/main` (PR #74 merged).
- Local dirty: `AGENTS.md` (canonical no co-author rule — separate docs commit).
- Fan layout: `computeFanTransforms(n)` + `--fan-group-tx` on `.fanList` (n=5 supported).

## Target renumber

| n° | Project | Old slug | New slug | Section ID |
|----|---------|----------|----------|------------|
| 01 | Distral | distral | distral | `#project-distral` |
| 02 | Anthropic | p2 | p2 | `#project-p2` |
| 03 | **Mantra** (new) | — | **p3** | `#project-p3` |
| 04 | OpenAlpha | p3 | **p4** | `#project-p4` |
| 05 | CVI | p4 | **p5** | `#project-p5` |

## p3/p4 reference inventory (must update)

| File | References |
|------|------------|
| `src/components/projects/projectsData.ts` | slugs, fan array order |
| `src/components/projects/projectShowrooms.ts` | `SHOWROOM_SLUGS`, `PROJECT_SECTION_IDS` |
| `src/components/projects/showroomThemes.ts` | theme ids |
| `src/components/projects/showroomThemes.css` | `data-showroom-theme` tokens |
| `src/components/ImmersiveLanding.tsx` | case-study mount order + ids |
| `src/app/projects/[slug]/ProjectScene.tsx` | slug switch |
| `src/components/projects/openalpha/OpenAlphaCaseStudy.tsx` | slug `p3` → `p4` |
| `src/components/projects/cvi/CviCaseStudy.tsx` | slug `p4` → `p5` |
| `src/components/AGENTS.md` | showroom registry |

## Fan n=5 probe (desktop)

- Side slots: `[0, +1, +2, -1, -2]` — balanced 2R+2L.
- Group offset: **+13.3px** desktop, **+10.7px** tablet (near centered).
- Outer wings at ±262px — verify clip at 768px in fidelity QA.

## Redirect conflict (documented)

Plan requested `/projects/p3`→`/projects/p4` and `/projects/p4`→`/projects/p5` for legacy bookmarks. **Incompatible** with Mantra owning `p3` and OpenAlpha owning `p4`. **Decision:** no path redirects; old deep links break (document in PR).

## Upstream

- Repo: `Mathis-14/mantra-raise-hackathon`
- Demo: https://www.youtube.com/watch?v=0yRIkQtd0lo
- Screenshots: `docs/screenshots/{landing,playtest-carousel,variants,ad-creatives,dashboard}.png`
