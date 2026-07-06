# AGENTS.md — src/components

## Normative + Living

This file is normative. The current implementation may not satisfy every rule
yet; new work must move this area toward these practices, never imitate
existing code that violates them.

This is a living document. When an agent learns a durable component, copy,
design-system, or interaction convention, it updates this file.

Root `AGENTS.md` still applies here, including skills routing, testing,
logging, and git rules.

## Component Layer Discipline

`src/app routes -> src/components UI/state/project data -> src/three visual engine`

- Stop rule: if you feel the need to put Three.js renderer lifecycle, shader
  code, or WebGL resource disposal in a React component, stop and move it to
  `src/three`.
- Split modules past roughly 400 lines, or when one component owns unrelated
  concerns such as copy, scroll orchestration, project data, and low-level
  rendering.
- Keep project facts in structured data, not scattered through presentational
  JSX or CSS modules.

## UI Patterns

- Reuse the local primitives in `ui/` (Radix Slot + cva + clsx +
  tailwind-merge) and existing patterns where they fit, but do not force a
  fixed palette or invent hard design rules — visual direction stays open.
- Tailwind utilities for reusable UI and showcase composition; CSS modules for
  page-specific layering, animation, and complex stateful styles.
- React state drives many `data-*` attributes consumed by CSS modules
  (`ImmersiveLanding`, `ProjectCard`, …). Preserve these state contracts
  unless deliberately refactoring both sides.

Use `frontend-patterns`, `design-system`, and `browser-qa` when component work
matches those skills. Use `imagegen` only for bitmap assets; prefer CSS,
Three.js, or repo-native code for interface behavior and generated geometry.

**Dev server:** see root `AGENTS.md` → Dev server policy. Do not kill the
owner's `npm run dev` (port **3004** or any active dev port) when finishing UI
QA — reuse `FIDELITY_URL` against an already-running server.

## Copy and Positioning

- Major copy/positioning changes must be proposed before editing — the current
  wording is experimental but should not be changed casually.
- Project facts come from the owner and from `sources.md` / linked repos; see
  the root `AGENTS.md` sources rules.

## Hero Handoff Visual Acceptance

Why: DOM handoff must match WebGL flash timing and color from the moodboard spec.

- Spec: `docs/moodboard/MANIFEST.json` frame `step-07` (`bright→cta` phase).
- Primary flash: warm cream `#fffaf5` on `handoffCover` — paired with WebGL clear.
- Event order: `hero:flash-covering` → `hero:ui-cover-ready` →
  `hero:intro-killed-by-flash` → `hero:handoff-ready` (complete ~5.41s).
- Compare against `ProjectShowcase` fan legibility at t≈4.9s (subframe `7c`).
- Reduced motion: shortened handoff ~1.22s, same `#fffaf5`, no portal flash.

## Hero Boot + Charge (ui-improvement-v1)

- Boot: `hero:assets-ready` after HDR + coil + workshop maps settle (or 8s timeout).
  Canvas stays hidden until ready; charge overlay mounts after boot.
- Charge: click, pointer hold (~5.5 ticks/s), or global Space/Enter once assets ready.
- Post-landing themes: `data-showroom-theme` on case-study sections; tokens in
  `showroomThemes.ts`.

## Project Cards Direction

- Cards should evolve toward scrolling into structured case-study sections
  with a pinned 3D lab/showroom — not toward blank 2D sections.
- Card click should prefer native scroll/anchor behavior to the matching
  project section once that flow exists; `/projects/[slug]` stays as a deep
  link.
- Distral is the flagship/first-card anchor, but other projects matter too.
- **Project showrooms (v1):** all five cards dispatch `hero:project-focus`
  with `{ slug }` and scroll to their section inside `brightStage` — no route
  change on homepage. Registry: `projectShowrooms.ts` (`SHOWROOM_SLUGS`,
  `PROJECT_SECTION_IDS`). Each module under `src/components/projects/{slug}/`:
  - `distral` → `#project-distral` · `scripts/sync-distral-assets.mjs`
  - `p2` anthropic-voodoo → `#project-p2` · Castle Clashers + Epic Plane Evolution
    playable phone cards (music stripped via patch script) ·
    `scripts/sync-anthropic-voodoo-assets.mjs`
  - `p3` mantra → `#project-p3` · tabbed pipeline showcase (README screenshots) ·
    `scripts/sync-mantra-assets.mjs`
  - `p4` openalpha → `#project-p4` · tabbed product showcase (README screenshots) ·
    `scripts/sync-openalpha-assets.mjs`
  - `p5` cvi → `#project-p5` · `scripts/sync-cvi-assets.mjs`
  Each has `*CaseStudy`, `*Desktop`, `*Content.ts`, lazy `*AccentCanvas` →
  `src/three/scenes/{name}/create*AccentScene.ts`. `/projects/[slug]` reuses
  `variant="fullscreen"`. Showroom runtime assets tracked under `public/projects/*/`
  (screens, plots, playables) and `public/distral/scenes/` — refresh via sync scripts
  after upstream README changes. WIP candidates under `public/projects/` stay gitignored.
- Card posters: `posterStyle: 'distral'` (logo + CSS stripes),
  `'screenshot'` (full-bleed hero from `coverImage` + scrim), `'logo'`
  (white field + centered `coverImage` mark + dark overlay text),
  `'dual-logo'` (warm off-white field + `coverImage` / `coverImageSecondary`
  wordmarks with × separator + dark overlay text), `'cvi'`
  (viridis grid field + dark-keyed matplotlib surface PNG on `#0a0a0c`;
  neutral-pane keying via `scripts/reprocess-cvi-card-portrait.py` — saturation-aware
  replacement, not ffmpeg white colorkey; CVI `Image` uses `unoptimized` to avoid
  WebP fringing), or `'mantra'` (light grid field + CSS `mantra.` wordmark with
  `#2563eb` dot + dark overlay meta). Untracked WIP under `public/projects/` is gitignored; small
  marks/logos may remain tracked in repo.
- Visual asset policy is flexible: real assets, generated assets, or
  code-native Three.js/CSS/canvas visuals are all valid. When the choice
  materially affects the design, compare tradeoffs before implementing.
