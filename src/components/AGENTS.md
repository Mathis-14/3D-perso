# AGENTS.md — src/components

## UI Patterns

- Reuse the local primitives in `ui/` (Radix Slot + cva + clsx +
  tailwind-merge) and existing patterns where they fit, but do not force a
  fixed palette or invent hard design rules — visual direction stays open.
- Tailwind utilities for reusable UI and showcase composition; CSS modules for
  page-specific layering, animation, and complex stateful styles.
- React state drives many `data-*` attributes consumed by CSS modules
  (`ImmersiveLanding`, `ProjectCard`, …). Preserve these state contracts
  unless deliberately refactoring both sides.

## Copy and Positioning

- Major copy/positioning changes must be proposed before editing — the current
  wording is experimental but should not be changed casually.
- Project facts come from the owner and from `sources.md` / linked repos; see
  the root `AGENTS.md` sources rules.

## Project Cards Direction

- Cards should evolve toward scrolling into structured case-study sections
  with a pinned 3D lab/showroom — not toward blank 2D sections.
- Card click should prefer native scroll/anchor behavior to the matching
  project section once that flow exists; `/projects/[slug]` stays as a deep
  link.
- Distral is the flagship/first-card anchor, but other projects matter too.
- Visual asset policy is flexible: real assets, generated assets, or
  code-native Three.js/CSS/canvas visuals are all valid. When the choice
  materially affects the design, compare tradeoffs before implementing.
