# VERIFY — coil-realism-v1 (v5 + 4 subagents)

## V-Code-A: PASS
- typecheck passes
- design-lock anchors unchanged in `teslaCoilConstants.ts`

## V-Code-B: PASS
- emissive policy preserved (copper-only heat)
- no bloom constant changes

## V-UI-A: PASS
- step-01/03 refs cited in capture

## V-UI-B: PARTIAL
- capture requires running dev server; probe run post-capture

## v5 army
- PLAN, IMPLEMENTER, VERIFY, REPORT present
- capture.mjs + probe-coil.mjs extended for railingOrange
