# Moodboard worktree feature archive

**Note:** Git worktrees were **removed 2026-06-21**. This table is **reconstructed** from local/remote `feat/moodboard-pr*` branches, detached audit pins, and `REPO-STATE-REPORT.md` (inventory dated 2026-06-21). `origin/main` at reconstruction: **`a5f54d6`** (PR #54 realism v3 squash).

**Squash caveat:** Branch tips are **not** ancestors of `main` (`git merge-base --is-ancestor` → no), but moodboard-era work **largely shipped via squash merges**. “Behind main” is `git rev-list --left-right --count origin/main…HEAD` (left = behind). “Merged to main?” reflects **git graph**, not product completeness.

| Worktree path | Branch | HEAD | Last commit date | Feature / PR theme | Merged to main? | Behind main | Notes |
|---------------|--------|------|------------------|-------------------|-----------------|-------------|-------|
| `/Users/mathis/Documents/dev/3D-perso-wt-pr0` | `feat/moodboard-pr0-track` | `48c34b0` | 2026-06-17 15:21 +0200 | **PR0** — track hero moodboard spec (`MANIFEST`, acceptance frames) | No (tip) | 41 | 1 commit only on branch; `origin/feat/moodboard-pr0-track` exists |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr1` | `feat/moodboard-pr1-color` | `f30d8d7` | 2026-06-17 15:21 +0200 | **PR1** — blue-white electric color identity foundation | No (tip) | 41 | Pre-removal **dirty**: untracked `docs/`, `scripts/` (likely duplicate notes) |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr2` | `feat/moodboard-pr2-materials` | `880434a` | 2026-06-17 16:09 +0200 | **PR2** — coil PBR (brass, copper, wood materials) | No (tip) | 36 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr3` | `feat/moodboard-pr3-arcs` | `40b0f9b` | 2026-06-17 15:24 +0200 | **PR3** — charge/overload bolt arc targeting | No (tip) | 41 | Pre-removal **dirty**: untracked `docs/`, `scripts/` |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr4` | `feat/moodboard-pr4-env` | `51f7cfe` | 2026-06-17 15:55 +0200 | **PR4** — hybrid workshop shell (env phase 1) | No (tip) | 37 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr5` | `feat/moodboard-pr5-railing` | `5dd2222` | 2026-06-17 17:28 +0200 | **PR5** — workshop railing, platform, ring overlay | No (tip) | 35 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr6` | `feat/moodboard-pr6-strike` | `e743c03` | 2026-06-17 16:09 +0200 | **PR6** — STRIKE palette in overload strike batch | No (tip) | 36 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr7` | `feat/moodboard-pr7-overload` | `78870d4` | 2026-06-17 18:10 +0200 | **PR7** — overload peak omnidirectional arc palette | No (tip) | 33 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr8` | `feat/moodboard-pr8-strike` | `7e277c7` | 2026-06-18 09:44 +0200 | **PR8** — strike floor spark pools; sustain pools through overload peak | No (tip) | 30 | 2 commits ahead of `origin/main` on graph |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr9` | `feat/moodboard-pr9-env-p2` | `9e85049` | 2026-06-17 18:33 +0200 | **PR9** — workshop floor, props, idle grid fade (env p2) | No (tip) | 33 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr9-1` | `feat/moodboard-pr9-1-ground` | `f69c189` | 2026-06-17 20:09 +0200 | **PR9.1** — floor-dominant ground; grid only at overload peak | No (tip) | 30 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr10` | `feat/moodboard-pr10-smoke` | `b7b2eb8` | 2026-06-18 09:44 +0200 | **PR10** — overload smoke planes (step-04/05); pre-ramp lifecycle | No (tip) | 30 | 2 commits ahead on graph |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr11` | `feat/moodboard-pr11-camera` | `1a7e1f9` | 2026-06-17 15:21 +0200 | **PR11** — void camera keyframes, FOV lerp, shake mult | No (tip) | 41 | Superseded in part by **PR15** camera pass |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr12` | `feat/moodboard-pr12-papers` | `f4007d4` | 2026-06-18 10:07 +0200 | **PR12** — electrostatic papers step-06; merge w/ smoke | No (tip) | 27 | 3 commits ahead on graph |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr14` | `feat/moodboard-pr14-rings` | `99720e5` | 2026-06-17 18:41 +0200 | **PR14** — flat secondary band rings; un-occlude past core | No (tip) | 33 | 2 commits ahead on graph |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr15` | `feat/moodboard-pr15-camera` | `4585e15` | 2026-06-18 12:04 +0200 | **PR15** — MANIFEST click keyframes (charge path); gap registry `docs/moodboard/gaps/pr15.json` | No (tip) | 22 | Gates: workshop idle, void charge, detonation kickback, overload FOV |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr18` | `feat/moodboard-pr18-bloom` | `46fa35a` | 2026-06-18 10:53 +0200 | **PR18** — bloom overload ramp, HDR strike pools, renderOrder; `gaps/pr18.json` | No (tip) | 26 | 5 commits ahead on graph |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr19` | `feat/moodboard-pr19-smoke-v2` | `ffdd332` | 2026-06-18 11:58 +0200 | **PR19** — smoke v2 volumetric layers (step-04/05 column); `gaps/pr19.json` | No (tip) | 22 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr20` | `feat/moodboard-pr20-papers-v2` | `5150d3d` | 2026-06-18 11:58 +0200 | **PR20** — papers v2 storm-forward field (step-06); `gaps/pr20.json` | No (tip) | 22 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr21` | `feat/moodboard-pr21-env` | `b00d936` | 2026-06-18 11:30 +0200 | **PR21** — workshop readability (beams, shafts, fog, lighting); `gaps/pr21.json` | No (tip) | 24 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr22` | `feat/moodboard-pr22-floor` | `7d8e7ce` | 2026-06-18 11:57 +0200 | **PR22** — floor pixel pass step-01; `gaps/pr22.json` | No (tip) | 22 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr23` | `feat/moodboard-pr23-ref-fidelity` | `af07cca` | 2026-06-18 11:08 +0200 | **PR23** — ref fidelity vs `new_gen` (palette, emissive, smoke, env); `gaps/pr23.json` | No (tip) | 25 | |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr24` | `feat/moodboard-pr24-coil-geometry` | `72e3b8f` | 2026-06-18 11:45 +0200 | **PR24** — coil geometry detail (core, torus, rivets); `gaps/pr24.json` | No (tip) | 23 | |
| `…/main-audit-v1/worktrees/post-b3-golden` | *(detached)* | `4f7df85` | 2026-06-18 10:16 +0200 | **Audit pin** — post–batch-3 golden capture baseline (PR12 papers era, #26) | **Yes** (ancestor) | 26 | Frozen local re-run pin; commit is on `main` history |
| `…/main-audit-v1/worktrees/pre-pr15-batch` | *(detached)* | `852715d` | 2026-06-18 11:35 +0200 | **Audit pin** — pre–PR15-batch capture baseline (PR21 env merge, #29) | **Yes** (ancestor) | 23 | Frozen local re-run pin; commit is on `main` history |

Paths abbreviated as `…/` = `/Users/mathis/Documents/dev/3D-perso/docs/moodboard/baselines/`.

## Gaps in PR numbering

No `feat/moodboard-pr*` branches for **PR13**, **PR16**, or **PR17** in this repo. `docs/moodboard/README.md` references **PR17** as the future owner-art slot for `step-07` placeholder.

## Sources

- `git branch -a \| grep moodboard` — 23 local + 23 `origin/feat/moodboard-pr*` remotes (2026-06-21)
- Per-branch: `git log -1`, `git rev-list --left-right --count origin/main…HEAD`, `git log origin/main..HEAD`
- `docs/moodboard/research/workshop-realism-v3/REPO-STATE-REPORT.md` — worktree paths, behind counts, dirty flags
- `docs/moodboard/research/workshop-realism-v3/WORKTREE-RECONCILE.md` — removal rationale
- `docs/moodboard/gaps/pr{15,18,19,20,21,22,23,24}.json` — acceptance gates for late PRs

## Primary dev surface (unchanged)

`/Users/mathis/Documents/dev/3D-perso` on **`main`** @ `a5f54d6` — authoritative after worktree cleanup.
