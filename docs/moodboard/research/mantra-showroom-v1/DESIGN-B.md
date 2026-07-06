# DESIGN-B — Horizontal stepper + hero frame

## Concept

Horizontal numbered stepper (1–5) above a single large hero frame. Active step cross-fades screenshot. Playtest tab uses taller stage for carousel PNG.

## Layout

- Stepper chips with mono labels
- No browser chrome — full-bleed screenshot with subtle border
- Light theme option (#fafcff) for contrast with dark fan neighbors

## Pros

- Strong “pipeline” metaphor; playtest carousel gets max width.

## Cons

- New CSS module surface; no existing component to extend; more QA scope.
