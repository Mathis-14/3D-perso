# AGENTS.md — 3D Portfolio

Instructions for AI agents working in this repo. Nested `AGENTS.md` files in
`src/three/`, `src/components/`, and `src/app/` add area-specific rules.

## Normative + Living

This file is normative. The current implementation may not satisfy every rule
yet; new work must move the codebase toward these practices, never imitate
existing code that violates them.

This is a living document. When an agent learns something durable — an
architecture decision, constraint, incident, convention, or verified workflow —
it updates the relevant `AGENTS.md` in the same change.

### Canonical principals

Why: commit and PR attribution must reflect the owner’s authorship only — not
agents, tools, or co-author trailers that pollute git history and GitHub UI.

- **Never add `Co-authored-by:`** (any casing) to commit messages, PR bodies,
  squash-merge descriptions, or amended commits. No tool-attribution lines
  (`Made-with`, `Generated-by`, etc.) either.
- Strip accidental co-author trailers before push if a tool injected them.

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

## Take a Step Back Before Coding

1. Has this already been built? Grep first.
2. Does an `AGENTS.md` already encode the answer?
3. Is this the right layer for the change?
4. Will this create a monolith?
5. Is the test value real? A unit test that mocks everything it touches is
   noise.

A 20-second clarification beats a 2-hour wrong implementation.

## Skills Routing

Invoke these skills when the task matches — do not skip for speed. Only skills
found in this environment are listed here.

- `iterate-q` — major or ambiguous visual direction, copy/positioning,
  architecture, project facts, or 3D/showroom changes.
- `frontend-patterns` and `coding-standards` — React, Next.js, TypeScript,
  state, component, or performance work.
- `design-system` — design token work, visual consistency audits,
  accessibility/design-system reviews, or generic-AI-UI checks.
- `browser-qa` — any UI or Three.js visual change before handoff.
- `e2e-testing` — when adding Playwright/browser journeys or formalizing
  interaction coverage.
- `tdd-workflow` — testable feature/bug/refactor work; if no runner exists,
  propose or add an agreed test setup instead of pretending coverage exists.
- `ai-regression-testing` — AI/LLM behavior, prompts, evals, or model-output
  regression work.
- `code-review` and `verification-loop` — pre-handoff review of non-trivial
  diffs and verification evidence.
- `security-review` — auth, secrets, user input, API routes, Server Actions,
  external calls, or sensitive data.
- `api-design` and `backend-patterns` — future API routes, Server Actions, or
  backend behavior.
- `documentation-lookup` — current framework/library API questions for
  Next.js, React, Three.js, Tailwind, or PostCSS.
- `openai-docs` — OpenAI product/API questions.
- `search-first` — introducing libraries, algorithms, or domain logic where
  an existing tool may be better than custom code.
- `imagegen` — generated bitmap assets, textures, sprites, mockups, or
  transparent cutouts. Do not use it for repo-native SVG/CSS/Three assets.
- `python-best-practices` — only if Python scripts are added later.

There is no `docs/adr` directory in this repo. Do not add ADR routing until an
ADR home exists and the workflow is agreed.

## Architecture Discipline

`src/app routes/metadata -> src/components interaction + project data -> src/three renderer/stage/VFX -> browser DOM/WebGL`

- Stop rule: if you feel the need to put WebGL lifecycle, browser event
  orchestration, or mutable Three.js state in `src/app`, stop and rethink the
  layer before writing code.
- Monolith tripwires: if a module passes roughly 400 lines, or a function
  juggles unrelated concerns, split it into a focused sibling module.
- Business/domain decisions live in typed project data or interaction/state
  modules, not in CSS, shaders, or route metadata. Future domain errors should
  be raised in business logic and translated to `notFound`, redirects, or HTTP
  responses exactly once at the `src/app` boundary.
- This app has no runtime DB, LLM, or third-party API calls today. Any future
  external call must be explicitly time-boxed and bounded so one slow
  dependency cannot hang a request. Never hold transactions, sessions, or
  mutable work open across an external call.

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

### Which pipeline when

| Work type | Pipeline | Owner UI gate |
|-----------|----------|---------------|
| Typo, type error, one-line guard | Phase 0 → implement → typecheck | Optional |
| Showroom / DOM case study (new project, layout, crops) | Research spec + **scaled v5 ARMY** | **Required** before merge |
| Hero / workshop / coil / env | Pre-army farm + **full v5 ARMY** + probes | **Required** + MANIFEST step |
| Multi-PR program (coil-realism, moodboard phases) | Parallel **git worktrees** + v5 ARMY **per PR** | Per-PR owner check |

Rule: if the task touches scroll layout, screenshots, or WebGL framing, **do not
single-agent straight to code** — run the matching pipeline below.

### Subagent workflow (hero / 3D visual)

Why: agents that jump straight to code on hero work have caused layout
regressions, stale worktrees, and merges without owner UI sign-off. Rule:
**plan and think before implementation**; subagents investigate and propose;
the owner approves consequential steps.

**Primary goal for workshop/hero work:** **realism vs reference** —
`public/new_gen/generated-image-1.jpg` and `docs/moodboard/MANIFEST.json`
step frames — not automated probe JSON alone.

#### Phases (do not skip)

| Phase | What | Output | Gate |
|-------|------|--------|------|
| **0 — Pause** | Read `AGENTS.md`, grep existing code, confirm repo state (`main`, dirty tree, stash) | One-paragraph situation summary | No code edits |
| **1 — Plan** | Root-cause analysis, options, risks; use `iterate-q` when ambiguous | Plan doc or audit in `docs/moodboard/research/` or `baselines/{pr}/PLAN.md` | **Owner agrees on direction** |
| **2 — Research** (major visual only) | Pre-army describe/gap/design briefs per region (crates, surround, coil policy) | `docs/moodboard/research/{topic}/` | Verify research before code |
| **3 — Propose** | Exact files, coordinates, commits outline; table before/after when layout changes | Proposal in chat or `AUDIT-*.md` | **Owner says go** before Phase 4 |
| **4 — Implement** | One focused PR scope; subagent may code on disk | Typecheck clean diff | No merge |
| **5 — Verify** | Captures + probes + owner side-by-side vs ref | `REPORT.md` + PNG artifacts | **Owner UI approval** for hero merge |
| **6 — Git** | Branch, commit, push, PR | Conventional commits | **Owner approves each consequential git command** |

#### Owner approval required (never run silently)

- `git checkout -b`, `commit`, `push`, `merge`, `rebase`, `reset`, `stash pop/drop`
- `git worktree add/remove`, branch delete, force push
- Deleting or overwriting tracked files; `npm install` / new dependencies
- Opening or merging a PR; editing `MANIFEST.json` acceptance criteria

#### OK without asking (read-only / low risk)

- `git status`, `git log`, `git fetch`, `git diff`, `git worktree list`
- Read files, grep, `npm run typecheck`
- Draft markdown in `docs/moodboard/research/` (no commit until approved)

Dev server and Playwright captures: **propose command first**; run after owner OK
or when continuing an already-approved verify phase. See **Dev server policy**
below — never stop the owner's running server when a task ends.

#### Subagent delegation rules

- Use background subagents for **multi-step investigation**, verification loops,
  and repo audits — not as an excuse to skip Phase 1 planning.
- Subagents **must not** branch, commit, push, remove worktrees, or merge without
  explicit owner approval in the session.
- Subagent returns: findings table, recommendation, **blocked items needing owner
  decision**, and exact commands awaiting approval.
- Parent synthesizes subagent output; does not restate full reports unless asked.
- One coherent worker per task (framing fix, repo audit, code review) — avoid
  parallel agents for the same edit surface.

#### Stop rules

- No hero visual PR without owner side-by-side vs ref capture.
- No layout change without VOID camera frustum check (1440×900 + mobile + one wide aspect).
- Coil no-touch: no edits under `src/three/scenes/coil/**` mesh unless plan explicitly allows.
- If automated probes pass but owner ref fails → **owner wins**; iterate layout/lighting, not probes alone.

#### Pre-army research farm (Phase 2 detail)

Run **before** v5 ARMY for major hero/env PRs. Outputs live in
`docs/moodboard/research/{topic}/`.

| Agent | Typical artifact | Role |
|-------|------------------|------|
| **DESCRIBE** (×N regions) | `DESCRIBE-*.md` | Ref ROI read vs `new_gen` / MANIFEST step |
| **DESIGN** | `DESIGN-*.md` | Implementation spec from describe inputs |
| **GAP** | `GAP-*.md` | P0 delta vs prior PR / WIP |
| **Aggregator** | `RESEARCH-BRIEF-*.md` | Merged ranked one-PR plan + numeric gates |
| **Research Verifier** | `RESEARCH-VERIFY.md` | Coil boundary, VOID hold, contradictions → **PASS → v5 ARMY Planner** |

Example: `docs/moodboard/research/workshop-realism-v3/`. Larger programs
(e.g. coil-realism-v1) add 10+10+2 research planners before implementation.

#### v5 ARMY (10 agents per implementation PR)

Canonical roster: `docs/moodboard/baselines/workshop-env-v3/REPORT.md`.
Artifacts under `docs/moodboard/baselines/{slug}/`:

| Step | Agent | Artifact |
|------|-------|----------|
| 1 | **Planner** | `PLAN.md` |
| 2–3 | **Designer A / B** | `DESIGNER-A.md`, `DESIGNER-B.md` |
| 4 | **Implementer** | `IMPLEMENTER.md` |
| 5–6 | **Verifier / Quality** | `VERIFY.md`, `QUALITY.md` |
| 7–8 | **Fidelity A / B** | `FIDELITY-A.md`, `FIDELITY-B.md` (webgl + DOM) |
| 9–10 | **Designer A/B recheck** | `DESIGNER-*-RECHECK.md` |
| — | **Pipeline report** | `REPORT.md` + `capture*.mjs` + `probe-*.mjs` |

Coil implementation PRs add **4 verify subagents** before commit: V-Code-A/B,
V-UI-A/B (see `baselines/coil-realism-v1/VERIFY.md`).

**Ordering:** pre-army farm → Aggregator → Research Verifier PASS → v5 ARMY
→ owner UI gate. Maps to parent Phases 2–5 above; Phase 6 git stays owner-gated.

#### Models, tools, and parent role

Why: inconsistent subagent models and parent-implement shortcuts caused skipped
verify steps and merges without captures.

| Role | Default model | Tools | Writes code? |
|------|---------------|-------|--------------|
| **Parent / coordinator** | session default | Task, synthesize, owner pings | **No** on major visual — orchestrates only |
| **Planner** | thinking Sonnet when root-cause is ambiguous; else Composer | read-only | No |
| **Designer A / B** | Composer 2.5 | read-only + browser for refs | No |
| **Implementer** | Composer 2.5 | full edit | **Yes** — one focused PR scope |
| **Verifier / Quality** | Composer 2.5 | shell + read | No |
| **Fidelity A / B** | Composer 2.5 | **browser-qa** / cursor-ide-browser | No — must attach PNG filenames |

- Launch subagents **in background** for investigation and verify loops; parent
  ends the turn and synthesizes when workers return — do not duplicate their work.
- **One coherent worker** per edit surface; parallel agents only for independent
  regions (DESCRIBE fan vs case study) or independent PR worktrees.
- Subagents return: findings table, recommendation, **BLOCK items**, capture paths,
  and git commands **awaiting owner approval** — never commit/push silently.

#### Parallel worktrees (multi-PR programs)

Why: moodboard/coil programs shipped 5+ PRs without constant rebases.

When PRs are file-disjoint (e.g. PR1 color vs PR4 env vs PR11 camera):

1. `git worktree add ../3D-perso-wt-{slug} -b feat/{slug}`
2. Run full v5 ARMY **inside each worktree**
3. Owner merges in dependency order; parent resolves conflicts — do not force-push
4. Remove worktree only after owner approves

Ping owner when: (a) UI ready for side-by-side check, (b) PR opened, (c) BLOCK
verdict needs a product decision.

#### Gap loop (scale-up rigor)

For hero PRs that still fail fidelity after v5 ARMY: log gap in
`docs/moodboard/gaps/{pr}.json`, restart at the mapped wave (research → plan →
implement), re-run **gate agent only**, mark `CLOSED` or spawn child gap. Do not
merge on `"PASS"` JSON alone — linked PNGs required (see **Moodboard & Visual
Acceptance**).

#### Verdict vocabulary

| Verdict | Meaning |
|---------|---------|
| **SHIP** | Code + visual gates pass; owner UI still required for hero/showroom merge |
| **CONDITIONAL SHIP** | Code fix verified; known visual follow-ups documented in `REPORT.md` |
| **PARTIAL** | Incremental win; numeric score or one viewport short of target |
| **BLOCK** | Do not merge; root cause in `REPORT.md` with next army wave |

### Subagent workflow (showroom / DOM case study)

Why: Mantra shipped with regressions (collapsed section, purple tokens, cropped
screenshots, fan clip) when agents skipped describe → fidelity passes.

**Primary goal:** match **sibling showrooms** (OpenAlpha, CVI, Distral) and
**upstream product screenshots** — not generic portfolio UI.

#### Research spec (before code)

Tracked under `docs/moodboard/research/{project}-showroom-v1/`:

| Artifact | Role |
|----------|------|
| `00-SITUATION.md` | Scroll order, slug renumber risks, anchor ids |
| `DESIGN-A.md` / `DESIGN-B.md` | Two independent layout/copy directions |
| `DESIGN-LOCK.md` | Owner-aligned tokens, tab order, CTA |
| `FAN-RHYTHM-n5.md` | Fan index, poster style, wing clip constraints |
| `IMPLEMENTATION-SPEC.md` | File checklist for implementer |
| `WEB-PLAN.md` | Acceptance rows per tab/viewport |

Example: `docs/moodboard/research/mantra-showroom-v1/`.

#### Scaled v5 ARMY (per visual fix PR)

Baselines under `docs/moodboard/baselines/{slug}/` (local captures gitignored).

| Step | Agent | Showroom focus |
|------|-------|----------------|
| 0 | **DESCRIBE** (× regions) | Fan card, case-study shell, tab screenshots, section gap — one agent per region |
| 1 | **GAP** | P0 vs sibling showroom / prior baseline |
| 2 | **Planner** | Root cause with file:line; ordered fix list |
| 3–4 | **Designer A / B** | CSS/DOM tuning cards vs OpenAlpha reference |
| 5 | **Implementer** | Code + asset scripts + `npm run typecheck` |
| 6–7 | **Verifier / Quality** | Slug grep, registry, AGENTS layer, scope |
| 8–9 | **Fidelity A / B** | Browser at **1440×900** (desktop) and **390×844** (mobile); all tabs |
| 10 | **Designer recheck** | Score /5 vs upstream screenshots |
| — | **REPORT.md** | Synthesis + `captures/*.png` filenames |

Run **separate baseline folders** per fix generation when iterating (`mantra-visual-v2`,
`mantra-gap-v3`, `mantra-screenshot-fit-v1`) — do not overwrite prior REPORT without
owner ack.

#### Showroom stop rules

- Compare against an existing showroom module before inventing layout patterns.
- Screenshot assets: **width/height in content metadata must match PNG files**
  (mismatch + `object-fit: cover` + `overflow: hidden` = clip bugs).
- Section spacing: prefer `min-height: min-content` / natural flow over fixed
  `min-height: 100vh` blocks that create black voids between projects.
- Renumbering slugs (`p3`→`p5`) requires grep across `projectsData`, showrooms,
  themes, `ImmersiveLanding`, and `/projects/[slug]` — no silent partial updates.
- Fan poster: dedicated portrait crop + project-specific poster CSS when landscape
  source ≠ card aspect ratio.

### How we ship (end-to-end checklist)

Use this sequence so the next coding agent can finish without re-deriving process:

1. **Read** root + area `AGENTS.md`; grep; confirm branch and dirty tree (Phase 0).
2. **Classify** work → pick pipeline table row above.
3. **Research / plan** → owner agrees (Phases 1–3).
4. **Army** → run DESCRIBE/pre-army (if major) then v5 roster; artifacts in
   `docs/moodboard/baselines/{slug}/` or `research/{topic}/`.
5. **Implement** → one PR scope; `npm run typecheck`; no co-author trailers.
6. **Verify** → Fidelity A+B PNGs; cite filenames in `REPORT.md`; invoke
   `browser-qa` skill when available.
7. **Owner UI** → ping for side-by-side; iterate new baseline folder if BLOCK.
8. **Git** → branch `<type>/<slug>`, conventional commit, `git push`, PR via
   **`pullr`** skill (`## Context`, `## Implementation`, `## Checks / QA`).
9. **Merge** → owner only; hero/showroom PRs never merge on code-only PASS.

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

## Testing Philosophy

No automated test runner exists today. Do not invent broad test infrastructure
as a drive-by, but do add or propose focused tests when a change introduces
meaningful logic.

Think before testing. For the unit under change, answer:

1. What is its contract?
2. What are the edge cases: empty, single item, duplicate, missing slug,
   reduced motion, mobile/lite tier, malformed project data?
3. What are the failure modes: timeout, WebGL/context failure, missing DOM
   event, invalid route slug, unavailable asset, malformed input?
4. What invariant must always hold?
5. What would catch the bug a future refactor is likely to introduce?

If you cannot answer these, you do not understand the code well enough to
change it.

Coverage is by value, not percentage. High-value paths get a happy path, one
test per edge case, and one per failure mode. Thin passthroughs get none. Use a
mutation-test mindset: if flipping `>` to `>=` or deleting a guard clause still
passes, the tests are weak.

Test mechanics, when a test runner exists: Arrange/Act/Assert with blank lines;
test names describe behavior, not functions; one behavior per test; mock at the
boundary (external APIs, time, network, browser APIs), never the unit under
test or internal helpers; assert observable outcomes, not internal calls.

There are no LLM calls today. If LLM behavior is added later, evals are a
separate explicitly marked test tier.

## Moodboard & Visual Acceptance

Why: hero visual PRs need a tracked spec-of-record, not gitignored WIP assets.

- Canonical targets: `docs/moodboard/MANIFEST.json` + `docs/moodboard/v*/step-*.jpg`.
- WIP regeneration only: `public/new_gen/` (gitignored). Do not cite it as spec.
- Visual PRs must list affected frame IDs (`step-01` … `step-07`) in the description.
- Bump `MANIFEST.json` `version` semver when frames or acceptance criteria change.
- Local capture exports: `docs/moodboard/baselines/` (gitignored; `.gitkeep` tracked).
- `step-07` is a placeholder until owner art lands (see `status` in MANIFEST).

## Commands and Verification

- `npm run dev` — dev server.
- `npm run typecheck` — `tsc --noEmit`; passes; use as the main gate.
- `npm run build` — works, but needs network access for `next/font` Google
  fonts. Why: the build fetches Google font assets.
- `npm run lint` — **known issue, not a gate**. Why: `next lint` is deprecated
  and incompatible with the installed ESLint option shape. Migration to the
  ESLint CLI is a separate planned task; do not fix it as a drive-by.
- No test runner exists.

Browser QA for UI/3D work: run `npm run dev`, check at least one desktop and
one mobile viewport, interact through the relevant transitions, and capture
screenshots or equivalent evidence. **Verify, don't block**: keep room for
ambitious visuals, test the tradeoffs, then report what passed, failed, or
remains a risk. Do not silently strip spectacle to simplify QA.

Why: Phase D shipped code-only gap PASS without Playwright artifacts; owner
could not verify visual quality. Rule: screenshots are the ship gate for hero
visual PRs.

Visual PR merge gates (main-audit-v1 onward):

1. No hero visual PR merges without `docs/moodboard/baselines/{pr}/REPORT.md`
   plus PNG artifacts (or `main-audit-v1/captures/` for audit runs).
2. Dual fidelity (A + B) must cite screenshot filenames and MANIFEST step —
   not JSON `"PASS"` flags alone.
3. Gap registry entries are insufficient for ship without linked capture files.
4. Owner UI check remains mandatory for hero changes.
5. Stop rule: if a PR lowers any MANIFEST step score vs baseline captures in
   `docs/moodboard/baselines/main-audit-v1/`, revert — do not iterate in place.

Capture harness: `docs/moodboard/baselines/main-audit-v1/capture.mjs` against
`FIDELITY_URL` (dev server port 3025). Capture scripts connect to an **already
running** server — they do not start or stop `npm run dev`.

### Dev server policy

Why: agents repeatedly killed the owner's long-running `npm run dev` (often on
port **3004**) when finishing QA or background tasks — very disruptive.

- **Do not kill or stop** `npm run dev`, `next dev`, or processes listening on
  ports **3004** (owner default), **3000** (Next default), **3025** (capture
  harness), or **3003** (hero QA convention) when a task completes.
- **Never run** `kill`, `pkill`, `killall`, `lsof … | xargs kill`, or similar
  port/process cleanup on those ports unless the owner explicitly asked to stop
  the server in this session.
- **Prefer an already-running server:** list Cursor terminals / check
  `localhost:<port>` before starting a new `npm run dev`. Reuse the owner's port
  via `FIDELITY_URL=http://localhost:<port>` for captures and browser QA.
- **If you started a dev server for QA:** leave it running when done unless the
  owner asked to stop it. Do not tear down background shells that host dev.
- **Repo scripts:** `capture*.mjs` only connect to `FIDELITY_URL` — they never
  stop dev. `run-checkpoints.mjs` may spawn ephemeral servers on **3025–3027**
  for git worktrees; by default it **leaves them running**. Set
  `KILL_SPAWNED_DEV=1` only when you explicitly want those spawned processes
  stopped after the audit run.

## Logging

Use structured events with stable `snake_case` event names. For durable
instrumentation, log DEBUG/start and INFO/completion pairs carrying identifiers
and `duration_ms`, so a hung step is visible as a start event without its
matching completion.

Aggregate counts instead of logging in row-level or frame-level loops. Never
log secrets, tokens, or raw user content. Temporary hero diagnostics such as
`console.info('[hero] ...')` are acceptable during investigation, but remove or
name them as structured events before shipping.

## Incident-Derived Rules

When adding a hard-won rule, state the one-line "Why" before the normative
rule. Example: "Why: `next lint` is currently incompatible with this ESLint
config. Rule: do not treat `npm run lint` as a gate until the planned migration
lands."

## Git

- Conventional Commit titles: `feat:`, `fix:`, `style(scope):`, `chore:`.
- Keep commits small and focused on one concern.
- **No co-author trailers** — see **Canonical principals** above; never
  `Co-authored-by:` or tool-attribution lines in commits.
- `.gitignore` ignores `.agents/*`, `sources.md`, and plan scratch files —
  shared agent instructions live in these tracked `AGENTS.md` files.

### Pull requests (`/pullr`)

Why: consistent branch names, titles, and review-oriented PR bodies across agents.

When opening or updating a pull request, invoke the **`pullr`** skill (`/pullr`).

- **Branch:** `<type>/<slug>` (e.g. `fix/charge-lightning-retune`, `feat/ui-polish`).
- **Title:** `<type>: <summary>` — type must match branch prefix; no scope in title
  (e.g. `fix: retune charge-phase lightning`).
- **Body:** exactly three sections — `## Context`, `## Implementation`, `## Checks / QA`.
- **Checks / QA:** list only commands actually run; say explicitly what was not tested.
- **Before side effects:** get owner confirmation before `git push` and before
  creating or updating the PR via `gh` (or equivalent), unless the session already
  approved that git step.
- **Existing PR:** update with `gh pr edit`, do not open a duplicate.

Cloud agents may still use `cursor/<slug>-a3fc` branches when the environment
requires it; align the PR title and body with `pullr` either way.
