# AGENTS.md — src/three

Vanilla Three.js layer. No react-three-fiber or other wrappers — preserve this
architecture unless a plan explicitly justifies another stack.

## Lifecycle Rules

- Keep the renderer/composer/stage/loop lifecycle explicit.
  `createHeroExperience.ts` returns a cleanup function — every new resource
  must be covered by it.
- Always clean up: RAF loops, event listeners, geometry, materials, textures,
  composers/passes, and renderers. Disposal is a hard implementation habit
  here, not optional polish.
- Renderer pixel ratio is capped; current VFX has a mobile/lite tier and
  reduced-motion handling (`src/hooks/useReducedMotion.ts`). Consider both in
  visual work — verify and report tradeoffs rather than treating them as hard
  blockers on spectacle.

## React ↔ Three Contract

`src/three/core/Loop.ts` and `ImmersiveLanding.tsx` communicate through
`hero:*` browser events (currently: `hero:charge`, `hero:detonate-requested`,
`hero:detonated`, `hero:flash-covering`, `hero:handoff-ready`,
`hero:intro-killed-by-flash`, `hero:ui-cover-ready`). Preserve these contracts
unless a plan updates both the React and Three sides together.

## Future Showroom Work

The target is a pinned interactive lab/workbench stage behind scrolling
case-study sections. For that work, prefer spec + prototype phases covering:
interaction model, scene metaphor, assets, performance tradeoffs, and a
browser QA plan.

New dependencies require explicit approval. The scroll/animation
implementation stack is open — choose after tradeoff planning.
