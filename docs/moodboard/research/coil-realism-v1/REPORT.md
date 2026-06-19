# REPORT — Coil Realism Research & Master Plan v1

**Verdict:** SHIP (docs program — awaiting owner sign-off for implementation)  
**Branch:** `docs/coil-realism-v1`  
**Commits:** 4 (phases 1–4)  
**Scope:** docs/research only — no `src/` changes

## Pipeline execution summary

| Phase | Agents | Output | Verify gate | Commit |
|-------|--------|--------|-------------|--------|
| 1 | 10 researchers | RESEARCH-01..10 | PASS (UI-B PARTIAL) | 6175c80 |
| 2 | 10 planners | PLAN-*.md ×10 | PASS | 8638a89 |
| 3 | 2 big planners | BIGPLAN-A/B | PASS | c11e509 |
| 4 | Master synthesis | MASTER-PLAN, TEXTURE-BUDGET, DESIGN-LOCK | PASS | (this commit) |

**Total verify subagent runs:** 16 (4 × 4 phases)

## Source count

**34+ external URLs** cited across RESEARCH-01..10 (gate: ≥30) — PASS

## Phase gates

| Phase | V-Code-A | V-Code-B | V-UI-A | V-UI-B | Overall |
|-------|----------|----------|--------|--------|---------|
| 1 | PASS | PASS | PASS | PARTIAL | PASS |
| 2 | PASS | PASS | PASS | PASS | PASS |
| 3 | PASS | PASS | PASS | PASS | PASS |
| 4 | PASS | PASS | PASS | PASS | PASS |

## Ranked program (owner sign-off required)

1. `coil-albedo-v1`
2. `coil-maps-1k-v1`
3. `coil-pedestal-maps-v1`
4. `coil-torus-clearcoat-v1`
5. `coil-side-pipe-v1`
6. `coil-column-read-v1`
7. `coil-ktx2-v1` (optional)

See [MASTER-PLAN.md](./MASTER-PLAN.md) for full scope.

## Owner sign-off checklist

- [ ] **Approve ranked PR list** (1–7)
- [ ] **Approve texture budget** (~920KB PNG v1 per TEXTURE-BUDGET.md)
- [ ] **Approve design-lock** (DESIGN-LOCK.md)
- [ ] **Authorize KTX2 PR7** separately (needs dep approval)
- [ ] **Comment on PR** to start `fix/coil-albedo-v1` implementation

**Status:** AWAITING OWNER

## Next step (post sign-off)

Branch `fix/coil-albedo-v1` from `main` → v5 ARMY + 4 verify subagents → implementation PR #1.

## Risks disclosed

- Torus lum may need envMapIntensity micro-tune after maps (max +0.06)
- KTX2 adds transcoder LCP cost
- Lite tier remains flat fallback (acceptable)

## Artifacts index

```
docs/moodboard/research/coil-realism-v1/
  RESEARCH-01..10.md
  PLAN-*.md (×10)
  BIGPLAN-A-MATERIALS.md, BIGPLAN-B-GEOMETRY.md
  MASTER-PLAN.md, TEXTURE-BUDGET.md, DESIGN-LOCK.md
  VERIFY-PHASE-1..4*.md
  REPORT.md (this file)
```
