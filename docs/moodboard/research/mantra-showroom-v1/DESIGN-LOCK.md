# DESIGN-LOCK — Mantra showroom v1

**Decision:** **DESIGN-A** (OpenAlpha-style pipeline tabs, dark theme, CSS accent only).

**Owner gate:** Auto-locked for implementation (no owner pick in session); change via follow-up PR.

## Rationale

- Fastest path to autonomous implementer; matches WEB-PLAN surface table.
- Dark theme separates Mantra from OpenAlpha (p4, light) in scroll flow.
- Five balanced fan wings — Mantra screenshot poster sits between Anthropic (light) and OpenAlpha (light); acceptable rhythm.

## Build checklist

- `MantraCaseStudy.tsx` + `MantraShowcase.tsx` + `MantraCaseStudy.module.css`
- `mantraContent.ts` with `mantraSurfaces[]`
- No `MantraAccentCanvas` / Three.js in v1
