# AGENTS.md — 3D Portfolio

Instructions for AI agents working in this repo. Nested `AGENTS.md` files in
`src/three/`, `src/components/`, and `src/app/` add area-specific rules.

## What This Project Is

Personal portfolio with two goals, in order:

1. Signal to AI/product builders (primary audience).
2. Showcase the owner's 2D/3D UI craft — this site is itself a skill-building
   artifact and a source of personal creative satisfaction.

Creative direction: **visual wow first**. Immersive lab, cinematic 3D gateway,
experimental polished UI, high-impact transitions. The top anti-pattern is
generic blank/template portfolio UI — the current flat sections after the card
fan are explicitly *not* the target. Maximum spectacle is welcome when
tradeoffs are verified and disclosed. No fixed palette is a hard rule; leave
room for inspiration and redesign.

Target experience direction: project cards scroll into project-by-project
case-study sections with a pinned, interactive Three.js lab/showroom stage.
`/projects/[slug]` routes remain as secondary deep links.

## Repo Map

- `src/app/page.tsx` — home, renders `ImmersiveLanding`.
- `src/components/ImmersiveLanding.tsx` — owns React interaction/timeline
  state; dispatches and listens to `hero:*` browser events.
- `src/components/HeroCanvas.tsx` — dynamically imports the Three hero client.
- `src/three/createHeroExperience.ts` — wires renderer, camera, composer,
  resize, loop, pointer state, stage; returns a cleanup function.
- `src/three/core/Loop.ts` — bridges React ↔ Three via `hero:*` events.
- `src/components/projects/projectsData.ts` — pure project data, importable
  from Server or Client Components.
- `src/app/projects/[slug]/page.tsx` — statically generated project routes.
- `src/components/ui/` — local primitives (Radix Slot, cva, clsx,
  tailwind-merge). No external component library.

Stack: Next.js 15 App Router, React 19, TypeScript strict
(`noUncheckedIndexedAccess`), vanilla Three.js 0.170 + `postprocessing`,
Tailwind CSS v4 via PostCSS, CSS modules for page-specific layering/animation.

## Workflow

- **Question first** for major or ambiguous work: visual direction,
  copy/positioning, architecture, project facts, and major 3D/showroom
  changes. Propose, get agreement, then implement.
- **Implement directly** for simple fixes.
- Major visual changes get a full plan/spec before implementation. Future
  showroom work uses spec + prototype phases.
- New dependencies require explicit approval. The scroll/animation stack is
  open — decide via tradeoff planning, not by default.
- Preserve the vanilla Three.js architecture unless a plan explicitly
  justifies another stack.

### Idea / inspiration process

- Browsing sources for copy or design *facts* is fine when relevant.
- Ask before exploratory inspiration browsing.
- Use inspiration sites to extract principles and quality bars, never to copy.
- When proposing original visual/product ideas: give 3 strong options, a
  ranked recommendation, and an explicit "search again" option. For each:
  concept, interaction model, build path, risks.

### Sources and claims

- Check root `sources.md` (gitignored, may be absent) before project/copy
  work. It is read-only by default; edit only when explicitly asked. If
  absent, say so and ask for it before making claims that need sourcing.
- Claims like rankings, awards, metrics, and technical impact require evidence
  or explicit owner confirmation. Drafting ideas is fine; never silently add
  unverified claims as factual copy.
- Propose positioning/copy changes before editing. Edit external docs (GitHub
  profile README, project READMEs) only when explicitly asked.

## Commands and Verification

- `npm run dev` — dev server.
- `npm run typecheck` — `tsc --noEmit`; passes; use as the main gate.
- `npm run build` — works, but needs network access for `next/font` Google
  fonts.
- `npm run lint` — **known issue, not a gate**: `next lint` is deprecated and
  incompatible with the installed ESLint option shape. Migration to the ESLint
  CLI is a separate planned task; do not fix it as a drive-by.
- No test runner exists.

Browser QA for UI/3D work: run `npm run dev`, check at least one desktop and
one mobile viewport, interact through the relevant transitions, and capture
screenshots or equivalent evidence. **Verify, don't block**: keep room for
ambitious visuals, test the tradeoffs, then report what passed, failed, or
remains a risk. Do not silently strip spectacle to simplify QA.

## Git

- Conventional Commits: `feat:`, `fix:`, `style(scope):`, `chore:`.
- `.gitignore` ignores `.agents/*`, `sources.md`, and plan scratch files —
  shared agent instructions live in these tracked `AGENTS.md` files.
