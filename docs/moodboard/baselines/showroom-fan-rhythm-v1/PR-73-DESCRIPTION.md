<!-- Paste this entire file into PR #73 description (screenshot first). -->

![Project fan cards — CVI/OpenAlpha swap verification](https://raw.githubusercontent.com/Mathis-14/3D-perso/cursor/agents-pullr-log-a3fc/docs/moodboard/baselines/showroom-fan-rhythm-v1/captures/project-fan-cards.png)

## Context

- **Fan cards:** Anthropic and OpenAlpha (both light) were adjacent in the project fan — CVI and OpenAlpha **card positions** swapped in `projectsData.ts` only (n°03/n°04 labels unchanged; case-study scroll untouched).
- **Playables:** Anthropic × Voodoo end screens should retry in-place, not open store links.
- **Agents:** document `/pullr` in `AGENTS.md`.

## Implementation

- **`projectsData.ts`:** CVI (`p4`) before OpenAlpha (`p3`) in fan array.
- **Playables (`p2`):** TRY AGAIN reboots Castle Clashers / Epic Plane Evolution; download banner removed from embed.
- **`AGENTS.md`:** pullr workflow subsection.
- **`capture-project-fan.mjs`** + capture in `captures/project-fan-cards.png`.

## Checks / QA

- `npm run typecheck` — PASS
- [ ] Owner: confirm fan layout in screenshot above
- [ ] `#project-p2` → Castle Clashers → TRY AGAIN → fresh match
- [ ] Epic Plane Evolution → TRY AGAIN → full reload
- [ ] No store redirects from portfolio playables
