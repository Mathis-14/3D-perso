# AGENTS.md — src/app

Next.js 15 App Router.

- Respect server/client boundaries. `projectsData.ts` is pure data importable
  from both Server and Client Components — keep it that way.
- `/projects/[slug]` routes are statically generated from project data. Keep
  `generateStaticParams` and metadata aligned with
  `src/components/projects/projectsData.ts`.
- If/when the landing scroll flow becomes the primary project experience,
  keep these routes as deep links / expanded views — do not delete them.
- Future case-study content should be planned as structured, typed project
  data before adding large amounts of project copy.
