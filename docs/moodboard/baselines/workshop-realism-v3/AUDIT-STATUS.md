# workshop-realism-v3 — Audit Status (PR #55)

**Date:** 2026-06-23 (updated post-merge)  
**Branch:** `fix/workshop-crate-framing` (local; PR merged)  
**PR:** https://github.com/Mathis-14/3D-perso/pull/55 — **MERGED** `662719c` (2026-06-22)  
**Local `main`:** stale at `a5f54d6` (#54) — run `git checkout main && git pull --ff-only`  
**Ref:** `public/new_gen/generated-image-1.jpg` (step-01 idle), `generated-image-5.jpg` (explosion)

---

## Phase map (AGENTS.md)

| Phase | Status | Notes |
|-------|--------|-------|
| 0 Pause | **DONE** | Repo on PR branch; 3 uncommitted files (papers hide) |
| 1 Plan | **DONE** | `PLAN.md`, frustum diagnostics, `crateFraming.ts` |
| 2 Research | **DONE** | `docs/moodboard/research/workshop-realism-v3/` complete |
| 3 Propose | **DONE** | Owner approved framing + bugfix iterations |
| 4 Implement | **MOSTLY DONE** | PR #55 merged; papers-at-explosion-end **local only** |
| 5 Verify | **IN PROGRESS** | Probes PASS (`VERIFY-PR55.md`); owner UI still open |
| 6 Git | **PARTIAL** | PR #55 merged on GitHub; local main not pulled; follow-up commit pending |

---

## Committed on PR #55 (newest first)

| Commit | Summary |
|--------|---------|
| `825d5d1` | Remove pipe/stool + hero rope tubes |
| `6950678` | Z-fight: papers +4cm, lip/step Y separation |
| `c7f4aab` | Darken floor papers; fixed platform accent lights |
| `4f4118a` | Multi-viewport aspect-tier hero lerp |
| `2e2c87f` / `af27498` | Superseded framing attempts |

---

## Uncommitted (ready to commit on approval)

| File | Change |
|------|--------|
| `WorkshopProps.ts` | Hide static clutter papers during explosion/overload/bright |
| `ElectrostaticPapers.ts` | Remove chaosBoost; brightCut; import shared fade constants |
| `detonationTiming.ts` | `PAPERS_FADE_START=2.8`, `PAPERS_FADE_END=3.6` |

`npm run typecheck`: **PASS**

---

## Visual bugs addressed

| Issue | Status |
|-------|--------|
| White platform paper blowout | Fixed (c7f4aab) |
| Z-fight flicker papers vs lip | Fixed (6950678) |
| Bars through crate slats | Fixed (825d5d1) |
| Paper sheets at explosion end | **Local fix — needs verify** |

---

## Open gaps (owner wins)

1. **Owner UI review** at 1440×900, 375×812, 768×1024, 2560×1080 vs ref
2. **Refresh captures** — pre-framing PNGs in baselines are stale
3. **Commit + push** papers hide fix (owner approval)
4. **PR body update** — checklist still references old DESCRIBE band coords
5. **Optional:** center platform dais cap polish (separate from lower-thirds)

---

## Subagent launches (Phase 5 — START HERE)

Run these **in parallel** after dev server on `:3025`:

### S1 — Browser QA (Fidelity A)
- Skill: `browser-qa`
- Viewports: 1440×900, 375×812
- Captures: step-01 idle + post-detonation (no paper sheets)
- Output: `docs/moodboard/baselines/workshop-realism-v3/captures/` (gitignored PNGs)
- Gate: side-by-side vs `generated-image-1.jpg` + owner explosion ref

### S2 — Probe rerun (Verifier)
- Scripts: `probe-bands.mjs`, `probe-clutter.mjs`, `probe-platform.mjs`
- `FIDELITY_URL=http://localhost:3025`
- Update JSON artifacts; note if crate σ still under-reports vs owner eye

### S3 — Fidelity B (DOM + handoff)
- Capture full-page including `.handoffCover` transition
- Confirm papers gone before white flash (`sinceDetonation` 2.8–3.6s window)

### S4 — REPORT refresh (Pipeline)
- Merge S1–S3 into `REPORT.md` addendum for PR #55 post-framing pass
- Do **not** mark owner UI PASS without owner sign-off

---

## Blocked — owner decision required

- [ ] `git checkout main && git pull --ff-only` — sync merge commit `662719c`
- [ ] Owner UI review at 1440×900, 375×812, 768×1024, 2560×1080 vs ref
- [ ] Approve follow-up PR: papers hide + probe JSON + `VERIFY-PR55.md` / REPORT addendum

---

## Stop rules (active)

- No merge without owner side-by-side vs ref
- Coil mesh geometry frozen (ElectrostaticPapers timing OK — plan allows)
- Probes alone insufficient if owner ref fails
