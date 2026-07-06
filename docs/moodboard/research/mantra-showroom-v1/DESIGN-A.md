# DESIGN-A — Pipeline tabs (OpenAlpha pattern, dark theme)

## Concept

Reuse OpenAlpha tabbed faux-browser showcase; Mantra uses **dark section chrome** (CVI-like `#0a0a0c` base) with violet accent `#8b5cf6`. Five tabs map 1:1 to README pipeline screenshots.

## Layout

- Header row: eyebrow, title, Watch demo + Source
- Tab bar: Upload · Playtest · Variants · Creatives · Decide
- Browser chrome: dots + wordmark "MANTRA" (text) + step pill
- Screenshot stage: `object-fit: contain`, landscape default, portrait fallback via `data-aspect`

## Accent

CSS-only radial gradient wash (no Three.js accent canvas).

## Pros

- Proven pattern in repo; fastest implement; screenshots read at full size.
- Pipeline narrative matches README mermaid flow.

## Cons

- Less “wow” than iPhone carousel frame for playtest shot.
