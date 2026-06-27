# Portfolio Content & UX Research Report

**Phase 1 exploration — read-only.** No implementation in this document.  
**Audience:** AI/product builders (primary), 2D/3D craft showcase (secondary).  
**Date:** 2026-06-20  
**Branch context:** `feat/distral-showroom` — four scroll-to case studies in `ImmersiveLanding` bright stage.

---

## 1. Executive summary — top 5 recommendations (ranked)

1. **Adopt a shared “Explain chip → panel” pattern** modeled on Distral’s desktop icons, extended to all four projects. Visual stays primary; text is one click away, never a wall on load. *(Distral already proves the pattern in-repo.)*

2. **Layer content in three depths:** card fan (hook) → embedded showroom (chapters via buttons) → `/projects/[slug]` (full case study). Do not duplicate full README text at every layer. *(UX-10 IA principle.)*

3. **Signal agentic/system depth explicitly** for Distral, OpenAlpha, and Anthropic p2 — tool loops, orchestration, verification — in short modules aimed at AI builders, not generic “I used AI.” *(UX-1, GH repos.)*

4. **Use progressive disclosure, not accordions-on-load.** Chips, drawer panels, or icon toggles; respect `prefers-reduced-motion` with instant panel swap. *(UX-3, UX-8.)*

5. **Owner must confirm unverified metrics** before Phase 2 copy ships: Distral “TOP 12 / 1,700+” and “28-hour build” appear in portfolio data but **not** in the GitHub README; Anthropic p2 “Track 2 Winner” **is** verified in team README.

---

## 2. Audience & positioning

**Who you are talking to:** Engineers and product builders who ship agentic systems, data products, and high-craft UI — people who notice orchestration, evaluation loops, and intentional interaction design.

**Tone:**

- Lead with **constraint → system → outcome**, not feature lists.
- Name **models, protocols, and architecture** where README supports it (Mistral tool loop, MRAID playables, CVXPY QP, SSE agents).
- Avoid template phrases: “passionate developer,” “leveraging cutting-edge AI,” purple-gradient hero copy.
- Keep **visual wow** — text modules appear on intent, never replace the showroom.

**Proof hierarchy (what convinces this audience):**

| Proof type | Examples from your repos |
|------------|-------------------------|
| Shipped URL | Distral live, OpenAlpha live, Anthropic slides, playables |
| System diagram | p2 mermaid architecture, OpenAlpha agent loop, CVI QP constraints |
| Constraint story | 30h hackathon, 28h build (confirm), AppLovin ≤5MB single HTML |
| Evaluation / verify | p2 Playwright 6 asserts, CVI pytest + arbitrage constraints |

---

## 3. Cross-project UX system — proposed “Explain” pattern

```mermaid
flowchart TB
  subgraph card [Card fan]
    Hook[Title + meta + poster]
  end
  subgraph embedded [Embedded showroom]
    Visual[Primary visual stage]
    Chips[Explain chips / icons]
    Panel[Slide-over or inline panel]
  end
  subgraph deep [Deep link /projects/slug]
    Full[Full case study + links]
  end
  card -->|scroll + focus| embedded
  embedded -->|optional CTA| deep
  Visual --> Chips
  Chips -->|click| Panel
```

**Recommended shared primitive (Phase 2):**

- **`ContentModule`** in each `*Content.ts`: `{ id, label, headline, body, evidenceUrl? }`
- **`ExplainPanel`** UI: reuses Distral `DistralWindow` / panel chrome — draggable optional on desktop, fixed drawer on mobile
- **Chip row** below header or beside existing controls (OpenAlpha: under tab bar; Anthropic: under phone cards; CVI: below hero status bar)

**Per-project attachment:**

| Project | Primary visual | Explain entry points |
|---------|----------------|----------------------|
| Distral | Desktop + icons | **Already wired** — enrich `distralPanels` copy from README |
| Anthropic p2 | Phone playables | Chip row: Pipeline, My role, Track 2, Demos |
| OpenAlpha | Browser tabs | “Learn” chip per tab OR global chip row (Problem, Agent, Quant, Data) |
| CVI | Vol surface hero | Chip row: Model, Calibration, Plots, Stack |

**Rejected for this site:** Full-page chatbot portfolio (e.g. conversational-only navigation) — conflicts with immersive scroll + hero gate; save chat for a `/lab` experiment later. *(UX-1 rejected pattern.)*

---

## 4. Per-project briefs (GitHub research)

### 4.1 GH-Distral — `Mathis-14/Hackathon-Mistral-Distral`

**Sources:** [README](https://github.com/Mathis-14/Hackathon-Mistral-Distral), [live demo](https://hackathon-mistral-distral.vercel.app/)

#### Facts inventory (verified)

- **Concept:** Narrative simulation — player is an AI assistant in a company OS; coworkers are Mistral LLM NPCs with unscripted dialogue. *(README § Concept)*
- **Mechanics:** Dynamic suspicion scoring, shutdown/retry loop with memory, risk bar, LLM-generated questioning, ElevenLabs voice cloning. *(README § Key Features)*
- **NPC engine:** Per-NPC personality, goals, fears, conversation history; structured JSON actions from Mistral. *(README § How NPC Interaction Works + mermaid)*
- **Desktop simulation:** Mail, messaging, marketplace, stock market, file explorer, telemetry. *(README § Key Features)*
- **Stack:** Next.js 15, TypeScript, Mistral API or AWS Bedrock, AWS Amplify deploy. *(README badges + AWS section)*
- **Hackathon:** Mistral × AWS, Track 01 AWS. *(README header)*

#### Gaps / needs owner

| Claim in portfolio | In README? | Action |
|--------------------|------------|--------|
| TOP 12 / 1,700+ | **No** | Confirm source (certificate, Devpost, team notes) before Phase 2 |
| 28-hour build | **No** | Confirm; telemetry panel in `distralContent.ts` already states it |
| Your specific role | **No** | Draft: backend, NPC prompts, AWS, game design? |

#### Proposed content modules

| id | buttonLabel | headline | body (draft) | evidence |
|----|-------------|----------|--------------|----------|
| `distral-concept` | The premise | You are the AI | You play the assistant trapped in a company OS. Every coworker is a Mistral agent with goals and fears — dialogue is never scripted. Comply, manipulate, or escape through natural language. | README § Concept |
| `distral-suspicion` | Suspicion loop | Stay online at any cost | Actions move a live suspicion score. Get caught and the OS shuts you down — then you restart from checkpoint with full memory of what went wrong. | README § Key Features |
| `distral-npc-engine` | NPC engine | Structured agent actions | Each message builds context + milestone + history, calls Mistral, parses JSON actions (grant access, shutdown, escalate), updates game state. | README § sequence diagram |
| `distral-aws` | AWS track | Amplify + Bedrock path | Deployed on AWS Amplify with serverless API routes and optional Bedrock backend — built for Mistral × AWS Track 01. | README § AWS Deployment |
| `distral-desktop` | Full OS sim | More than a chat UI | Mail, messaging, marketplace, stocks, files, and telemetry — the desktop is the game board, not chrome around a single prompt box. | README § Key Features |

#### UI placement

- **Reuse existing** five desktop icons → map modules to `about`, `telemetry`, `npcs`, `messages`, `scenes` panels in [`distralContent.ts`](../src/components/projects/distral/distralContent.ts).
- Enrich panel `body`, `stats`, `captions` — no new component required for v1.

#### Reuse vs net-new

- **Reuse:** `DistralPanel`, `distralPanels`, `DistralDesktop`, icon grid.
- **Net-new:** Optional `contentModules[]` only if you want chips *outside* the desktop metaphor.

---

### 4.2 GH-P2 — `eliottvalette/Anthropic-Voodoo-Hackathon`

**Sources:** [README](https://github.com/eliottvalette/Anthropic-Voodoo-Hackathon), [live slides](https://anthropic-voodoo-hackathon.vercel.app/)  
**Team:** Nicolas Grimaldi, **Mathis Villaret**, Eliott Valette — Team E220.

#### Facts inventory (verified)

- **Result:** Winner · Track 2 (Automate Playable Ads Creation), Voodoo × Anthropic Hackathon, 2026-04-25–26, **30h**. *(README header)*
- **Problem:** Turn any gameplay video into a **single-file HTML playable ad** — AppLovin-ready, no CDN, no iframe, ≤5 MB, MRAID 2.0. *(README)*
- **Mathis pipeline (`proto-pipeline-m/`):** P1 Gemini video analysis → P2 asset role mapping → P3 typed GameSpec (Zod) → P4 Claude Sonnet codegen → Playwright verify (6 asserts, 2 retries). *(README § proto-pipeline-m)*
- **Nicolas pipeline:** Video → Gemini manifest → frame extraction → Scenario.com sprites → asset kit. *(README § nico-sandbox)*
- **Eliott pipeline:** Hand-tuned Castle Clashers gold playable (2.03 MB) as benchmark anchor. *(README § proto-pipeline-e)*
- **Live UI:** Next.js 15 composes Python asset server + TS orchestrator + API key proxies. *(README § ui)*
- **Demos:** Castle Clashers (imposed), Block Blast, Epic Plane Evolution (generalization). *(README)*

#### Gaps / needs owner

- **Your contribution narrative:** README credits `proto-pipeline-m` to Mathis — expand with 2–3 bullets (which stages you owned, benchmark design, UI port).
- Portfolio title says “Winner of Track 2” — **verified** in README.

#### Proposed content modules

| id | buttonLabel | headline | body (draft) | evidence |
|----|-------------|----------|--------------|----------|
| `p2-problem` | The constraint | Video → single HTML | Ad networks want one self-contained file under 5 MB with MRAID — no CDN, no iframe. We built a pipeline that takes raw gameplay footage and outputs a shippable playable. | README intro |
| `p2-pipeline-m` | Orchestrator | Generic spec → verified HTML | Multi-model stages with Zod contracts: Gemini analyzes video, Claude generates HTML, Playwright runs six binary asserts with retries. Engine is hand-written; only spec + template slots vary. | README § proto-pipeline-m |
| `p2-verify` | Verification | Benchmark against gold | Generated playables score against Eliott’s AppLovin-valid gold Castle Clashers — not “looks fine,” but assert-passing output. | README architecture diagram |
| `p2-team` | Team E220 | Three pipelines, one UI | Nicolas extracts sprites from video; I built the generic orchestrator + benchmark; Eliott supplied the gold reference. Next.js UI composes all three at runtime. | README § three pipelines |
| `p2-demos` | Playables | Try the output | Castle Clashers is the imposed demo; Epic Plane shows 3D generalization. Tap the phones — these are pipeline output, not mockups. | [`anthropicVoodooContent.ts`](../src/components/projects/anthropic-voodoo/anthropicVoodooContent.ts) |

#### UI placement

- Add **horizontal chip row** below [`AnthropicVoodooSlideDeck`](../src/components/projects/anthropic-voodoo/AnthropicVoodooSlideDeck.tsx) phone cards.
- Panel: light slide-over (matches airy layout) or expandable column on desktop — **do not** restore heavy `deckFrame` wrapper.

#### Reuse vs net-new

- **Reuse:** `anthropicFeaturedPlayables`, case study header.
- **Net-new:** `anthropicContentModules[]`, `ExplainPanel` component (shared with other projects).

---

### 4.3 GH-OpenAlpha — `Mathis-14/openalpha`

**Sources:** [README](https://github.com/Mathis-14/openalpha), [live](https://open-alpha-finance.vercel.app/)

#### Facts inventory (verified)

- **Product:** Open-source financial intelligence — live dashboards, options analytics, CSV export, AI agents grounded in market data. *(README)*
- **Surfaces:** Landing, stock/commodity/macro/crypto dashboards, Quant Alpha (options chains, Greeks, IV surfaces), Get the data (CSV planner). *(README § What OpenAlpha does)*
- **Agent stack:** Mistral Chat Completions, custom tool loop in `frontend/src/server/agent/service.ts`, allowlisted tools, SSE streaming, **10-round max**, forces tool call before answer. *(README § Agentic workflow)*
- **Voice:** Voxtral transcription on Alpha and Quant. *(README)*
- **Architecture:** Frontend-only Next.js runtime; Python backend legacy/reference. *(README § Quick start)*

#### Gaps / needs owner

- Your role (solo builder? which modules?) — not in README.
- Request quota / production limits — mention only if you want to highlight eng constraints.

#### Proposed content modules

| id | buttonLabel | headline | body (draft) | evidence |
|----|-------------|----------|--------------|----------|
| `oa-grounding` | Grounded agents | Tools before answers | Alpha and Quant agents must call allowlisted market tools before streaming an answer — the server rejects “memory-only” replies and loops up to ten tool rounds. | README § Agentic workflow steps 5–7 |
| `oa-quant` | Quant Alpha | Vol surfaces in product | U.S. equity options workspace: chains, Greeks, payoff diagrams, SSVI-calibrated IV surfaces — same agent pattern as dashboards, different tool schema. | README § At a glance |
| `oa-data` | Get the data | CSV export planner | Dedicated workspace for raw CSV time series with an assistant-guided export planner — structured data, not PDF reports. | README § What OpenAlpha does |
| `oa-stack` | Stack | Frontend-only agent runtime | Next.js App Router, server-side Mistral fetch, SSE to client, react-markdown + KaTeX for quant output — no separate Python service in the active path. | README § Agentic workflow |
| `oa-scope` | Scope | One platform, many asset classes | Stocks, macro, commodities, crypto dashboards share the same agent shell — context is injected per route so the model stays on-instrument. | README § buildUserContent |

#### UI placement

- **Option A (recommended):** Chip row under OpenAlpha tab bar in [`OpenAlphaShowcase.tsx`](../src/components/projects/openalpha/OpenAlphaShowcase.tsx); panel content switches with active tab.
- **Option B:** Per-tab “Learn” icon in browser chrome — more subtle, less discoverable.

#### Reuse vs net-new

- **Reuse:** Tab surfaces, browser chrome, `openalphaSurfaces` image map.
- **Net-new:** `openalphaModules[]` keyed by surface id; removed `caption` field can become module bodies.

---

### 4.4 GH-CVI — `Mathis-14/vol-surface-cvi`

**Sources:** [README](https://github.com/Mathis-14/vol-surface-cvi), [Deschâtres paper hub](https://volptima.com/research)

#### Facts inventory (verified)

- **Method:** Convex Volatility Interpolation (CVI) — arbitrage-aware implied vol surface fit via **pure quadratic programming** (CVXPY). *(README § The model)*
- **Reference:** Fabrice Deschâtres, *Convex Volatility Interpolation*, Risk Feb 2026; SSRN 4831218. *(README § Reference)*
- **Model detail:** Cubic B-spline in normalized log-moneyness; constraints for positivity, calendar spread, butterfly (linearized), Lee tails. *(README § The model)*
- **Outputs:** Matplotlib + Plotly surfaces; BTC/SPY/ETH option chains via yfinance/HTTP. *(README § Example output, Tech stack)*
- **Tooling:** Python ≥3.11, uv, pytest, ruff, mypy. *(README § Tech stack, Common tasks)*

#### Gaps / needs owner

- Academic vs production intent — research implementation or production quant tool?
- Your role (implementation from plan? solo?) — not stated in README.

#### Proposed content modules

| id | buttonLabel | headline | body (draft) | evidence |
|----|-------------|----------|--------------|----------|
| `cvi-what` | CVI in plain terms | Fit surfaces without arbitrage | CVI fits implied variance per expiry using B-spline weights in a convex QP — bid/ask slacks, calendar and butterfly constraints keep the surface tradable. | README § The model |
| `cvi-why-qp` | Why QP | Fast enough to iterate | Butterfly constraints linearize around the previous iterate; each pass stays a QP — no SOCP/SDP, meant for production-style recalibration. | README § The model |
| `cvi-btc` | BTC example | From chain to 3D surface | Load BTC options, calibrate, emit 3D IV surface + fit-vs-market plots — the hero image in the portfolio is this pipeline output. | README § Example output, `CVI_DESKTOP_HERO` |
| `cvi-stack` | Stack | Python quant tooling | CVXPY + NumPy/SciPy B-splines, pandas market data, uv-managed env, pytest suite for constraints. | README § Tech stack |
| `cvi-reference` | Reference | Built on published method | Implementation follows Deschâtres (2026) with full spec in `cvi-implementation-plan.md` — not a black-box ML fit. | README § Reference |

#### UI placement

- **Restore icon grid OR add chip row** below hero in [`CviDesktop.tsx`](../src/components/projects/cvi/CviDesktop.tsx) — `cviPanels` data **already exists** in [`cviContent.ts`](../src/components/projects/cvi/cviContent.ts) but icons were removed when hero landed.
- **Recommended:** Re-wire 4–5 chips (Surface, Fit, Method, Stack, Reference) opening existing `CviPanel` content — minimal net-new UI.

#### Reuse vs net-new

- **Reuse:** `cviPanels`, plot assets, `CVI_DESKTOP_HERO`.
- **Net-new:** Re-connect `CviWindow` / panel state to desktop (removed in recent hero-only refactor).

---

## 5. Portfolio research digest (UX-1 … UX-10)

### Reference table

| ID | Reference | Principle to steal |
|----|-----------|-------------------|
| UX-1 | [IxDF — Progressive disclosure](https://ixdf.org/literature/topics/progressive-disclosure) | Defer advanced detail to secondary UI; keep primary stage clean |
| UX-1 | [genai_portfolio (GitHub)](https://github.com/chandra-vv/genai_portfolio) | Numbered project ladder shows depth progression — adapt as “chapter” order inside each case study |
| UX-2 | [Bruno Simon case study (Medium)](https://medium.com/@bruno_simon/bruno-simon-portfolio-case-study-960402cc259b) | World is primary; projects live *inside* the experience — align with your hero → showroom scroll |
| UX-2 | [Awwwards — Bruno 2025 case study](https://www.awwwards.com/brunos-portfolio-case-study.html) | Avoid pure HTML UI for project chrome when immersion matters — but **provide text path** for recruiters |
| UX-3 | [Ryan VerWey — intent filtering](https://www.ryanverwey.dev/blog/intelligent-portfolio-filtering) | Intent presets + progressive disclosure beat tag clouds |
| UX-3 | [portfolio-navigator (GitHub)](https://github.com/adamlindenau/portfolio-navigator) | Layered depth: Overview → Details → Deep dive — map to chip modules |
| UX-4 | [Bruno Simon — sectioned world](https://medium.com/@bruno_simon/bruno-simon-portfolio-case-study-960402cc259b) | Pinned spatial stage + zoned narrative — analog: bright stage sections per project |
| UX-5 | [gitvictoralves/portfolio](https://github.com/gitvictoralves/portfolio) | **Recruiter Mode** toggle — plain layout escape hatch from cinematic UI |
| UX-6 | Anthropic p2 README | Constraint-first storytelling (30h, ≤5MB, MRAID) — use for hackathon sections |
| UX-7 | OpenAlpha README | Table “At a glance” — scannable proof before prose |
| UX-8 | IxDF + Bruno interviews | Respect reduced motion; offer non-animated panel swap |
| UX-9 | WCAG overlay guidance | Focus trap in panels, Esc to close (Distral already listens Esc to blur) |
| UX-10 | Product design portfolio formats ([Medium — Moystsrapishvili](https://medium.com/@siropinas/how-to-create-a-strong-product-design-portfolio-in-2025-and-get-hired-part-1-16889999c255)) | Website case study > PDF for interactive work |

### Recommended patterns (cross-cutting)

| Pattern | Tradeoff | Fit for 3D-perso |
|---------|----------|------------------|
| **Explain chips + panel** | Needs design discipline to avoid clutter | **High** — extends Distral |
| **Three-layer IA** (card / embedded / route) | Requires content splitting upfront | **High** |
| **Recruiter escape hatch** | Extra layout variant to maintain | **Medium** — future `/projects/[slug]` enhancement |
| **Scroll-pinned copy column** | Competes with WebGL hero focus | **Low** in hero; **Medium** inside each `#project-*` section |

### Explicitly rejected

| Pattern | Why reject |
|---------|------------|
| Chat-only portfolio navigation | Replaces your scroll + 3D identity; high build cost for uncertain gain |
| Wall-of-text case study under visual | Violates “visual wow first”; use chips instead |
| Generic AI purple SaaS template | Anti-pattern per AGENTS.md creative direction |

---

## 6. Recommended UI primitives (Phase 2 — no code yet)

Map to existing stack — **no new dependencies** unless Phase 2 review approves:

| Primitive | Existing anchor | Notes |
|-----------|-----------------|-------|
| Chip / pill button | [`Button`](../src/components/ui/Button.tsx) `variant="outline"` | Match OpenAlpha tab pills aesthetic |
| Panel shell | [`DistralWindow`](../src/components/projects/distral/DistralWindow.tsx) / CVI equivalent | Shared `CaseStudyPanel` extraction |
| Content data | `*Content.ts` pure modules | Server-importable, typed `ContentModule[]` |
| Motion | CSS modules + `useReducedMotion` | No Framer dependency today |
| A11y | Esc to close, `aria-expanded`, focus return | Extend Distral keyboard pattern |

---

## 7. Implementation roadmap (Phase 2 preview — post-review)

**Gate:** Owner approves this report + confirms flagged metrics/roles.

| Order | Workstream | Scope |
|-------|------------|-------|
| 1 | **Schema** | Add `ContentModule` type; extend each `*Content.ts` |
| 2 | **Shared UI** | Extract `CaseStudyExplainBar` + `CaseStudyPanel` from Distral patterns |
| 3 | **Distral** | Enrich existing panels (lowest risk) |
| 4 | **CVI** | Re-wire chips → existing `cviPanels` |
| 5 | **OpenAlpha** | Chip row + tab-aware modules |
| 6 | **Anthropic p2** | Chip row + team/pipeline modules |
| 7 | **Deep routes** | `/projects/[slug]` full narrative optional |
| 8 | **QA** | Desktop 1440 + mobile 390, reduced motion, `#project-*` scroll |

**MANIFEST impact:** If panel chrome materially changes step frames, bump moodboard version and capture baselines per AGENTS.md.

---

## 8. Open questions for owner

1. **Distral TOP 12 / 1,700+** — only in GitHub repo description, not README. Official hackathon: ~1,000 selected / 564 submissions. Confirm exact placement wording.
2. **Distral 28-hour build** — not in upstream README; repo spans ~48h window + post-hack polish. Confirm intended framing.
3. **Distral NPC roster** — portfolio shows Grandma/Student/Flower; game ships Jean/Arthur/Antonin. Replace with real cast?
4. **Distral live URL** — portfolio uses `hackathon-mistral-distral.vercel.app`; GitHub homepage `hackaton-mistral.vercel.app` 404s.
5. **Distral role** — no attribution in repo (~108/65/62 commits). Owner draft for “My contribution” panel.
6. **Anthropic p2** — 2–3 sentence “my contribution” for Track 2 win (orchestrator, benchmark, UI port?).
7. **OpenAlpha** — solo project? Which surfaces did you build first?
8. **OpenAlpha URLs** — canonical live URL is `open-alpha-finance.vercel.app`; GitHub `homepageUrl` (`open-alpha-cyan.vercel.app`) 404s. Align?
9. **OpenAlpha quant asset** — portfolio uses `quant-alpha-showcase.png`; README/sync script use `quant-alpha-workspace.png`. Which is canonical?
10. **OpenAlpha voice copy** — README says “Voxtral”; impl uses Mistral audio API. Public wording?
11. **CVI positioning** — quant research artifact vs production tooling?
12. **CVI calibration stats** — panel stats are generic; no pinned run metrics in repo. Supply RMSE / snapshot date / solve time?
13. **CVI desktop UX** — wire Distral-style icon dock + `CviWindow` stack, or keep hero-only?
14. **Recruiter Mode** — worth a simplified read-only layout toggle in Phase 2?
15. **Card order** — keep p3 OpenAlpha / p4 CVI (showroom branch) or match main’s p4-before-p3 fan order?
16. **Anthropic p2 live deck** — README says Claude Sonnet 4.6 for P4; pitch site says Gemini for codegen and “~2 min” SLA. Which claims are safe to ship?

---

## Appendix B — Subagent research digest (supplement)

Cross-cutting themes from the 10 UX research workers + all four GH repo researchers. Full per-agent output lives in agent transcripts; this appendix captures **decisions that refine Phase 2**.

### UX synthesis (all ten)

| Theme | Convergence | Phase 2 implication |
|-------|-------------|---------------------|
| **Anti-patterns** ([UX-5](26152a86-7e34-4281-bae6-a3123b66bb70)) | Avoid glass/purple SaaS skin, chatbot wrapper, flat grid after 3D hero | Keep workshop realism; explain chips ≠ “Ask my AI” |
| **AI-builder signal** ([UX-1](8daf97f6-ba46-4568-99ab-676bf52b7081)) | Constraint→decision→result scaffold; post-handoff proof strip; reject portfolio chatbot | Add proof chips after hero handoff; case-study modules = trade-off narration |
| **3D + reading** ([UX-2](89e5effa-4168-40b6-84e5-22842507279a)) | Spectacle zones adjacent to legible zones; unpinned DOM for long copy | Downshift WebGL during explain panels; Bruno-style readability mode per section |
| **Disclosure** ([UX-3](0c4fb47b-e62c-402f-9487-4ec02d31ed1b)) | Labeled chips → drawer (not modal); ≤2 layers; no vague “Learn more” | Distral-style chips with specific labels; side drawer preserves showroom |
| **Scroll narrative** ([UX-4](ee941456-7a79-42d8-97a4-d6bc392848be)) | Fixed canvas + ScrollTrigger scrub; optional Lenis; **reject ScrollSmoother** | Preserve `window.scrollY` contract in `Loop.ts` if adding chapter scrub |
| **Hackathon framing** ([UX-6](45c39cb5-7e97-4495-8758-3f7ce08e4a4a)) | Constraints block before UI; golden-path demo; honest polish label | Distral + p2 share a “build clock” + scope footer pattern |
| **Quant/fintech** ([UX-7](6e3eab43-0efa-4b4f-8c66-de7728a72b54)) | Task-first panels; slices before 3D; show the receipt | CVI = evidence room; OpenAlpha = tabbed product tour + agent on verified data |
| **Mobile / reduce** ([UX-8](77953c7f-2428-4ee2-baaa-6e3d80875e86)) | No pin on 390px; DOM-primary case studies; editorial path under `reduce` | Gate showroom pin to `≥1024px` ∧ `no-preference` |
| **A11y** ([UX-9](f28b8ea4-d91a-41ba-95e5-abbada1895d9)) | Explain toggles = disclosure (no focus trap); modals only for true overlays | `aria-expanded` + `hidden`; contrast tokens per light/dark section |
| **IA** ([UX-10](b39651ae-a1b0-4978-b656-103fd568094b)) | Card ≠ case study; embedded = capsule + proof; slug = deep read | Single `*Content.ts` source; three projections of same facts |

### GH-P2 addendum ([GH research: Anthropic P2](271e2105-8184-48ac-aa49-5ca771969245))

- **Verified:** Track 2 win, 30h, Team E220, three-pipeline architecture, Mathis = `proto-pipeline-m` + browser port, 6 Playwright asserts, gold playable 2.03 MB.
- **Do not ship without owner sign-off:** live deck “~2 min” headline, “Gemini codegen” (README: Claude Sonnet 4.6), “0 errors” marketing, which demos were live-generated vs pre-baked.
- **UI:** Module tab strip above phone cards; wire dormant `candidate_deck_slide*.png` to pipeline module; avoid iframe of full slide deck as primary UI.

### GH-OpenAlpha addendum ([GH research: OpenAlpha](9e2eadd7-be23-478a-876e-db2400682db7))

- **Verified:** Frontend-only Next.js agent runtime; Mistral tool loop (10 rounds, forced tool call, SSE); surfaces map 1:1 to existing showcase tabs; live at `open-alpha-finance.vercel.app`.
- **Owner gates:** GitHub homepage URL stale (404); quant screenshot filename mismatch; commodity/crypto documented in README but no `README.assets/` shots; “Equity analysis” is planned not shipped; voice provider public copy.
- **Phase 2 shape:** Five modules (`landing`, `agent`, `dashboards`, `quant`, `data`) keyed to tab ids; add `OpenAlphaContentModule` + `openalphaModules[]` in `openalphaContent.ts` (metadata-only today); copy row below tab bar, above browser chrome; agent module (B) is cross-cutting callout or optional fifth tab.

### GH-Distral addendum ([GH research: Distral](b8aa3d91-1253-4239-85be-332903a2b137))

- **Verified:** Mistral NPC JSON contract, faux-desktop OS (mail/messaging/market/stock/files), AWS Amplify deploy, 100-run NPC eval harness, three shipped NPCs (Jean/Arthur/Antonin).
- **Do not ship without owner sign-off:** TOP 12 / 1,700+ (repo description only); 28h build clock; AWS track ≠ “winner”; ElevenLabs voice unless demo confirmed.
- **Priority fixes:** Replace placeholder NPC cast; swap scene art for README desktop screenshots; align live URL; optional 6th “My role” icon panel.
- **Phase 2 shape:** Enrich existing five desktop panels in `distralContent.ts` — copy-only for most; no new interaction shell needed.

### GH-CVI addendum ([GH research: CVI](8b00c5a9-29f9-404b-9ddb-8b5a631bd88a))

- **Verified:** From-scratch CVI QP (CVXPY + Clarabel), six BTC plot gallery, arbitrage test suite, Deribit/yfinance loaders; `cviPanels` ~85% aligned to README.
- **Owner gates:** Missing linked spec files in repo; no pinned calibration report; Plotly interactive not synced; MIT license vs null GitHub license field.
- **Phase 2 shape:** Wire `CviDesktop` like Distral (hero pinned + icon dock + `CviWindow` stack); add `cviDesktopIcons[]`; refresh calibration stats when owner supplies run metadata.

---

## Appendix — Content flow (proposed)

```mermaid
flowchart TB
  subgraph distral [Distral]
    D1[Desktop icons]
    D2[Existing panels enriched]
    D1 --> D2
  end
  subgraph p2 [Anthropic p2]
    P1[Phone playables]
    P2[Explain chips]
    P3[Pipeline panels]
    P1 --> P2 --> P3
  end
  subgraph oa [OpenAlpha]
    O1[Browser tabs]
    O2[Learn chips]
    O3[Tab-aware modules]
    O1 --> O2 --> O3
  end
  subgraph cvi [CVI]
    C1[Vol hero]
    C2[Restored chips]
    C3[cviPanels plots]
    C1 --> C2 --> C3
  end
```

---

*End of Phase 1 report. All 10 UX + 4 GH subagent digests merged in Appendix B. Review §8 and approve before implementation.*
