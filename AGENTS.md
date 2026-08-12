# AGENTS.md — 3D Portfolio

Instructions for AI agents working in this repo. Area-specific rules live in
`src/app/AGENTS.md`, `src/components/AGENTS.md`, and `src/three/AGENTS.md` —
read the one covering the code you touch. This file does not repeat them.

## Normative + Living

This file is normative: the current implementation may violate some rules, so
move the codebase toward them and never imitate an existing violation. It is
also living — when you learn something durable (an architecture decision,
constraint, incident, or convention), record it in the closest `AGENTS.md` in
the same change. State a one-line **Why** before any hard-won rule.

## Attribution

Why: commit and PR attribution must reflect the owner's authorship only, not
agents or tools polluting git history and the GitHub UI.

- Never add `Co-authored-by:` (any casing) or tool-attribution lines
  (`Made-with`, `Generated-by`, …) to commit messages, PR bodies, squash
  descriptions, or amended commits.
- Strip such trailers before pushing if a tool injected them.

## What This Project Is

A personal portfolio with two goals, in order: signal to AI/product builders,
and showcase the owner's 2D/3D UI craft — the site is itself the artifact.

Creative direction is **visual wow first**: immersive lab, cinematic 3D
gateway, high-impact transitions. The top anti-pattern is generic
blank/template portfolio UI. Maximum spectacle is welcome when the tradeoffs
are verified and disclosed. No fixed palette — visual direction stays open.

Target experience: project cards scroll into project-by-project case-study
sections with a pinned interactive Three.js showroom stage.
`/projects/[slug]` routes remain as secondary deep links.

## Stack and Repo Map

Next.js 15 App Router, React 19, TypeScript strict
(`noUncheckedIndexedAccess`), vanilla Three.js 0.170 + `postprocessing`,
Tailwind CSS v4 via PostCSS, and CSS modules for page-specific layering and
animation. No external component library.

- `src/app/(home)/page.tsx` — home route; renders `ImmersiveLanding`.
- `src/app/projects/[slug]/page.tsx` — statically generated project routes.
- `src/components/ImmersiveLanding.tsx` — owns React interaction/timeline
  state; dispatches and listens to `hero:*` browser events.
- `src/components/LandingShowrooms.tsx` and `projects/{slug}/` — case-study
  sections; registry in `projects/projectShowrooms.ts`.
- `src/components/projects/projectsData.ts` — pure project data, importable
  from Server and Client Components.
- `src/components/HeroCanvas.tsx` — dynamic import of the Three hero client.
- `src/components/ui/` — local primitives (Radix Slot, cva, clsx,
  tailwind-merge).
- `src/three/createHeroExperience.ts` — wires renderer, camera, composer,
  resize, loop, pointer state, and stage; returns a cleanup function.
- `src/three/core/Loop.ts` — bridges React and Three via `hero:*` events.
- `scripts/sync-*-assets.mjs` — refresh showroom assets from upstream repos.

## Before Coding

1. Has this already been built? Grep first.
2. Does an `AGENTS.md` already encode the answer?
3. Is this the right layer for the change?
4. Will this create a monolith?
5. Is the test value real? A unit test that mocks everything it touches is
   noise.

A 20-second clarification beats a 2-hour wrong implementation.

## Architecture Discipline

`src/app routes/metadata -> src/components interaction + project data -> src/three renderer/stage/VFX -> browser DOM/WebGL`

- Stop rule: WebGL lifecycle, browser event orchestration, and mutable
  Three.js state never belong in `src/app`. If you want to put them there,
  stop and rethink the layer before writing code.
- Preserve the vanilla Three.js architecture. No react-three-fiber or other
  wrapper unless a plan explicitly justifies the change.
- Monolith tripwire: split a module past roughly 400 lines, or any function
  juggling unrelated concerns, into a focused sibling module.
- Domain decisions live in typed project data or interaction/state modules —
  never in CSS, shaders, or route metadata. Domain errors are raised in
  business logic and translated to `notFound`, a redirect, or an HTTP response
  exactly once, at the `src/app` boundary.
- There is no runtime DB, LLM, or third-party API call today. Any future
  external call must be explicitly time-boxed and bounded, and must never hold
  a transaction, session, or mutable render state open across the call.

## Workflow

- **Question first** on major or ambiguous work: visual direction,
  copy/positioning, architecture, project facts, and 3D/showroom changes.
  Propose, get agreement, then implement. Invoke `iterate-q` when the ask is
  ambiguous or assumptions are unverified.
- **Implement directly** for simple fixes: a typo, a type error, a one-line
  guard.
- Anything touching scroll layout, screenshots, or WebGL framing gets a
  written plan before code — do not go single-agent straight to
  implementation. The detailed multi-agent pipeline for those programs is
  local-only in `docs/moodboard/PROCESS.md` (untracked; ask the owner if it is
  absent).
- New dependencies require explicit owner approval. The scroll/animation stack
  is an open decision — settle it with tradeoff planning, not by default.
- Subagents investigate, propose, and may implement one focused scope. They
  never run git side effects. Each returns a findings table, a recommendation,
  BLOCK items needing an owner decision, and the exact commands awaiting
  approval. One coherent worker per edit surface.

### Skills

Invoke what matches, and only what exists in this environment: `iterate-q`
(ambiguous direction or assumptions), `pullr` (opening or updating a PR),
`quality-coder` (TypeScript/React quality), `frontend-perf` (jank, INP, slow
scroll), `review-bugbot` and `review-security` (pre-handoff review of
non-trivial diffs). Do not invent skill names.

### Owner approval required — never run silently

- `git checkout -b`, `commit`, `push`, `merge`, `rebase`, `reset`,
  `stash pop/drop`, `worktree add/remove`, branch delete, force push
- Deleting or overwriting tracked files
- `npm install` or any new dependency
- Opening or merging a pull request

Fine without asking: `git status`, `log`, `diff`, `fetch`, `worktree list`,
reading files, grep, `npm run typecheck`, and drafting untracked local notes.

Dev server and Playwright captures: propose the command first, then run it
after the owner agrees or while continuing an already-approved verify phase.

### Visual acceptance

- Hero visual work is judged on **realism versus the reference frames**, not
  on probe JSON: `docs/moodboard/MANIFEST.json` plus
  `docs/moodboard/v1/step-0N-*.jpg`. Cite the affected frame IDs (`step-01` …
  `step-07`) in the PR description, and bump the `MANIFEST.json` `version`
  semver when frames or acceptance criteria change. `step-07` is a placeholder
  until owner art lands.
- Why: a code-only PASS once shipped without screenshots and the owner could
  not verify visual quality. Rule: screenshots are the ship gate for hero and
  showroom PRs. Capture at least **1440×900** and **390×844**, interact
  through the relevant transitions, and report what passed, failed, or remains
  a risk.
- **Verify, don't block.** Test the tradeoffs of ambitious visuals; never
  silently strip spectacle to simplify QA.
- If automated probes pass but the owner's side-by-side against the reference
  fails, **the owner wins** — iterate on layout and lighting, not on probes.
- Owner UI sign-off is mandatory before merging any hero or showroom visual
  PR, and a PR that lowers a reference-frame score against the current `main`
  baseline gets reverted rather than iterated in place.
- Capture and probe scripts are local-only, live under
  `docs/moodboard/baselines/{slug}/` (untracked), and connect to an
  already-running dev server through `FIDELITY_URL` — they never start or stop
  a server.
- WIP regeneration under `public/new_gen/` is gitignored — never cite it as
  the acceptance spec.

### Sources and claims

- Check root `sources.md` (untracked, may be absent) before project or copy
  work. Treat it as read-only unless asked. If it is absent, say so before
  making any claim that needs sourcing.
- Rankings, awards, metrics, and technical-impact claims need evidence or
  explicit owner confirmation. Drafting ideas is fine; never ship an unverified
  claim as factual copy.
- Propose copy and positioning changes before editing. Edit external docs
  (profile README, project READMEs) only when explicitly asked.
- Inspiration: ask before exploratory browsing, and use references to extract
  principles and quality bars, never to copy. When proposing original
  visual/product ideas, give three options — each with concept, interaction
  model, build path, and risks — plus a ranked recommendation.

## Commands and Verification

- `npm run dev` — dev server.
- `npm run typecheck` — `tsc --noEmit`. This is the main gate; it passes today.
- `npm run build` — works, but needs network access. Why: the build fetches
  `next/font` Google font assets.
- `npm run lint` — **known issue, not a gate**. Why: `next lint` is deprecated
  and incompatible with the installed ESLint option shape. Migrating to the
  ESLint CLI is a separate planned task; do not fix it as a drive-by.
- No test runner exists.

### Dev server policy

Why: agents repeatedly killed the owner's long-running `npm run dev` (often on
port **3004**) when wrapping up QA or background tasks — very disruptive.

- Never run `kill`, `pkill`, `killall`, `lsof … | xargs kill`, or similar
  cleanup against `next dev` processes or ports **3004** (owner default),
  **3000** (Next default), **3025** (capture harness), or **3003** (hero QA)
  unless the owner explicitly asked to stop the server in this session.
- Prefer an already-running server: check the terminals and `localhost:<port>`
  before starting your own, then point captures and browser QA at it with
  `FIDELITY_URL=http://localhost:<port>`.
- If you started a dev server for QA, leave it running when you finish, and do
  not tear down the background shell hosting it.

## Testing

No automated test runner exists today. Do not invent broad test
infrastructure as a drive-by — propose an agreed setup instead of pretending
coverage exists. Do add focused tests when a change introduces meaningful
logic.

Think before testing. For the unit under change, answer: what is its contract;
what are the edge cases (empty, single item, duplicate, missing slug, reduced
motion, mobile/lite tier, malformed project data); what are the failure modes
(WebGL context failure, missing DOM event, invalid route slug, unavailable
asset); what invariant must always hold; and what would catch the bug a future
refactor is likely to introduce. If you cannot answer these, you do not
understand the code well enough to change it.

Coverage is by value, not percentage: high-value paths get a happy path plus
one test per edge case and per failure mode, and thin passthroughs get none.
Keep a mutation-test mindset — if flipping `>` to `>=` or deleting a guard
still passes, the test is weak. Mechanics once a runner exists:
Arrange/Act/Assert, test names describing behavior, one behavior per test,
mocks only at boundaries (network, time, browser APIs) and never the unit under
test, and assertions on observable outcomes rather than internal calls.

## Logging

Use structured events with stable `snake_case` names. For durable
instrumentation, pair a DEBUG/start event with an INFO/completion event
carrying identifiers and `duration_ms`, so a hung step is visible as a start
without its matching completion. Aggregate counts instead of logging inside
row-, frame-, particle-, or bolt-level loops, and never log secrets, tokens, or
raw user content. Temporary `console.info('[hero] …')` diagnostics are fine
during investigation, but remove them or promote them to named structured
events before shipping.

## Git

- Conventional Commit titles: `feat:`, `fix:`, `style(scope):`, `chore:`.
- Small commits, each focused on one concern.
- No co-author or tool-attribution trailers — see **Attribution** above.
- Branch `<type>/<slug>`, e.g. `fix/charge-lightning-retune`. Cloud agents may
  use `cursor/<slug>-a3fc` when the environment requires it; align the PR title
  and body either way.
- `.gitignore` covers `.agents/*`, `sources.md`, plan scratch files, and
  local moodboard workshop dirs — shared agent instructions live in these
  tracked `AGENTS.md` files.

### Pull requests

Invoke the **`pullr`** skill when opening or updating a pull request.

- Title `<type>: <summary>`, with the type matching the branch prefix and no
  scope in the title (e.g. `fix: retune charge-phase lightning`).
- Body: exactly three sections — `## Context`, `## Implementation`,
  `## Checks / QA`.
- Checks / QA lists only commands actually run, and states explicitly what was
  not tested.
- Get owner confirmation before `git push` and before creating or updating the
  PR via `gh`, unless the session already approved that step.
- Update an existing PR with `gh pr edit` — never open a duplicate.
