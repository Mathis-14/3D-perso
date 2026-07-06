# IMPLEMENTATION-SPEC — Mantra showroom v1

Design lock: [DESIGN-LOCK.md](./DESIGN-LOCK.md)

## A. Registry + data

- [ ] `projectsData.ts` — 5 entries, order per FAN-RHYTHM; Mantra `p3`; OpenAlpha `p4` n°04; CVI `p5` n°05
- [ ] `projectShowrooms.ts` — add `p5`, all five slugs
- [ ] `showroomThemes.ts` + `showroomThemes.css` — p3 Mantra dark violet; p4 OpenAlpha light (old p3); p5 CVI dark (old p4)
- [ ] `ImmersiveLanding.tsx` — `MantraCaseStudy` between Anthropic and OpenAlpha; update OA/CVI ids
- [ ] `ProjectScene.tsx` — p3 Mantra, p4 OpenAlpha, p5 CVI
- [ ] `OpenAlphaCaseStudy.tsx` — slug `p4`, theme `p4`, id `project-p4`
- [ ] `CviCaseStudy.tsx` — slug `p5`, theme `p5`, id `project-p5`
- [ ] **No redirects** (see 00-SITUATION)

## B. Mantra module

- [ ] `src/components/projects/mantra/mantraContent.ts`
- [ ] `src/components/projects/mantra/MantraCaseStudy.tsx`
- [ ] `src/components/projects/mantra/MantraShowcase.tsx`
- [ ] `src/components/projects/mantra/MantraCaseStudy.module.css`

## C. Assets

- [ ] `scripts/sync-mantra-assets.mjs`
- [ ] Run sync → `public/projects/mantra/screens/*.png`, `cards/card-hero.png`, `manifest.json`

## D. Docs

- [ ] `src/components/AGENTS.md` — 5 showrooms
- [ ] `docs/moodboard/baselines/mantra-project-v1/PLAN.md` — link to research

## E. Verify

- [ ] `npm run typecheck`
- [ ] Grep: no OpenAlpha `slug === 'p3'`; no CVI `slug === 'p4'`
- [ ] Browser: fan n=5, scroll anchors, YouTube CTA
