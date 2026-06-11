# AGENTS.md — src/app

## Normative + Living

This file is normative. The current implementation may not satisfy every rule
yet; new work must move this area toward these practices, never imitate
existing code that violates them.

This is a living document. When an agent learns a durable App Router,
metadata, routing, or server/client-boundary convention, it updates this file.

Root `AGENTS.md` still applies here, including skills routing, testing,
logging, and git rules.

Next.js 15 App Router.

## App Layer Discipline

`App Router pages/metadata -> structured project data -> components -> Three hero`

- Stop rule: if you feel the need to put WebGL lifecycle, animation timelines,
  or large case-study copy blobs directly in a route file, stop and move the
  concern to structured data, components, or `src/three`.
- Split route files past roughly 400 lines, or when one route starts juggling
  metadata, project lookup, layout, and rendering details.
- Future route handlers or Server Actions must raise domain errors below the
  route layer and translate them to HTTP responses exactly once here. External
  calls must have explicit timeouts and must not hold sessions/transactions
  open across network hops.

- Respect server/client boundaries. `projectsData.ts` is pure data importable
  from both Server and Client Components — keep it that way.
- `/projects/[slug]` routes are statically generated from project data. Keep
  `generateStaticParams` and metadata aligned with
  `src/components/projects/projectsData.ts`.
- If/when the landing scroll flow becomes the primary project experience,
  keep these routes as deep links / expanded views — do not delete them.
- Future case-study content should be planned as structured, typed project
  data before adding large amounts of project copy.
