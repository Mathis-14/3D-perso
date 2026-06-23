# Repository state report — workshop realism v3

**Generated:** 2026-06-21  
**Repository:** `/Users/mathis/Documents/dev/3D-perso`  
**After:** `git fetch origin`, primary synced to `origin/main`

---

## Executive summary

- **PR #54 is merged:** `origin/main` @ `a5f54d6` — realism v3 (squash merge, 2026-06-21).
- **Primary workspace** is on **`main`**, clean, **in sync** with `origin/main` (`0` behind / `0` ahead).
- **Pre-framing WIP stashed** as `stash@{0}: pre-framing-wip-20260621` (was dirty on `fix/workshop-realism-v3`).
- **`fix/workshop-crate-framing` does not exist** yet — branch from updated `main` on the primary path.
- **27 worktrees** total: **1 KEEP** (primary), **26 recommended remove** (moodboard PR archaeology + audit pins).

---

## Primary workspace (post-sync)

| Field | Value |
|--------|--------|
| Path | `/Users/mathis/Documents/dev/3D-perso` |
| Current branch | `main` |
| HEAD | `a5f54d6` |
| vs `origin/main` | **Synced** (`0` / `0`) |
| Working tree | **Clean** |

### Stashed WIP (2026-06-21)

Created before `checkout main`: **`pre-framing-wip-20260621`** (`stash@{0}`).

| Kind | Path |
|------|------|
| Staged + unstaged | `src/three/scenes/environment/WorkshopProps.ts` (partial stage) |
| Unstaged | `WorkshopShell.ts`, `buildCrateModule.ts`, `createWorkshopEnvironment.ts` |
| Probes | `probe-bands.json`, `probe-clutter.json`, `probe-platform.json` |
| Untracked (in stash) | `AUDIT-POST-MERGE.md`, prior draft of this report |

Approx. **+121 / −50** lines across env + probes (crate framing / silhouette follow-up, not in #54).

### Branch `fix/workshop-realism-v3`

Still exists locally; tip `1f5d12f` is **squash-diverged** from `a5f54d6` (5 branch commits vs 1 squash on `main`). Treat **`main` as shipped truth**; use stash for unmerged WIP only.

---

## Worktree reconciliation (2026-06-21)

Inventory: `git fetch origin` + per-tree `git log -1`, `git status --short`, `git rev-list --left-right --count origin/main...HEAD`, merge/ancestor checks.

**Squash caveat:** `feat/moodboard-pr*` branches show `--no-merged origin/main` and `ancestor_no` at branch tips, but their work largely landed on `main` via squash merges during the moodboard program. **Behind/ahead counts measure git graph, not “unshipped product work.”**

| Path | Branch | Behind main | Dirty | Verdict | Reason |
|------|--------|-------------|-------|---------|--------|
| `/Users/mathis/Documents/dev/3D-perso` | `main` | 0 | no | **KEEP** | Authoritative dev surface; synced to `origin/main` |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr0` | `feat/moodboard-pr0-track` | 41 | no | **ARCHIVE/REMOVE** | PR-era snapshot; superseded by `main` |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr1` | `feat/moodboard-pr1-color` | 41 | yes | **ARCHIVE/REMOVE** | Same; untracked `docs/`, `scripts/` only |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr2` | `feat/moodboard-pr2-materials` | 36 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr3` | `feat/moodboard-pr3-arcs` | 41 | yes | **ARCHIVE/REMOVE** | Same; untracked `docs/`, `scripts/` |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr4` | `feat/moodboard-pr4-env` | 37 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr5` | `feat/moodboard-pr5-railing` | 35 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr6` | `feat/moodboard-pr6-strike` | 36 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr7` | `feat/moodboard-pr7-overload` | 33 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr8` | `feat/moodboard-pr8-strike` | 30 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr9` | `feat/moodboard-pr9-env-p2` | 33 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr9-1` | `feat/moodboard-pr9-1-ground` | 30 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr10` | `feat/moodboard-pr10-smoke` | 30 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr11` | `feat/moodboard-pr11-camera` | 41 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr12` | `feat/moodboard-pr12-papers` | 27 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr14` | `feat/moodboard-pr14-rings` | 33 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr15` | `feat/moodboard-pr15-camera` | 22 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr18` | `feat/moodboard-pr18-bloom` | 26 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr19` | `feat/moodboard-pr19-smoke-v2` | 22 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr20` | `feat/moodboard-pr20-papers-v2` | 22 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr21` | `feat/moodboard-pr21-env` | 24 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr22` | `feat/moodboard-pr22-floor` | 22 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr23` | `feat/moodboard-pr23-ref-fidelity` | 25 | no | **ARCHIVE/REMOVE** | Superseded |
| `/Users/mathis/Documents/dev/3D-perso-wt-pr24` | `feat/moodboard-pr24-coil-geometry` | 23 | no | **ARCHIVE/REMOVE** | Superseded |
| `.../main-audit-v1/worktrees/post-b3-golden` | detached @ `4f7df85` | 26 | no | **ARCHIVE/REMOVE** | Frozen audit pin; tip **is** ancestor of `main` |
| `.../main-audit-v1/worktrees/pre-pr15-batch` | detached @ `852715d` | 23 | no | **ARCHIVE/REMOVE** | Frozen audit pin; tip **is** ancestor of `main` |

**Most up-to-date workshop code:** `origin/main` @ `a5f54d6` (2026-06-21). No sibling worktree is newer.

### Keep list

1. **`/Users/mathis/Documents/dev/3D-perso`** on **`main`** — only surface that should receive new workshop PRs.

### Safe to remove list (owner confirm before running)

1. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr0`
2. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr1`
3. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr2`
4. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr3`
5. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr4`
6. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr5`
7. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr6`
8. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr7`
9. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr8`
10. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr9`
11. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr9-1`
12. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr10`
13. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr11`
14. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr12`
15. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr14`
16. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr15`
17. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr18`
18. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr19`
19. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr20`
20. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr21`
21. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr22`
22. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr23`
23. `git worktree remove /Users/mathis/Documents/dev/3D-perso-wt-pr24`
24. `git worktree remove /Users/mathis/Documents/dev/3D-perso/docs/moodboard/baselines/main-audit-v1/worktrees/post-b3-golden`
25. `git worktree remove /Users/mathis/Documents/dev/3D-perso/docs/moodboard/baselines/main-audit-v1/worktrees/pre-pr15-batch`

After removals, optional: `git branch -d feat/moodboard-pr*` (and delete `fix/workshop-realism-v3` if no longer needed) — only when sure no unique commits are required.

### Authoritative dev surface

**Branch `fix/workshop-crate-framing` from:**

```bash
cd /Users/mathis/Documents/dev/3D-perso   # already on main @ a5f54d6
git checkout -b fix/workshop-crate-framing
# optional: git stash pop   # only when ready to re-apply pre-framing WIP
```

---

## Safe actions before crate-framing PR

1. Confirm stash contents: `git stash show -p stash@{0}`
2. Create feature branch from `main` (above)
3. `npm run typecheck` + moodboard captures per `AGENTS.md`
4. Prune worktrees when disk/clarity matters (commands above)

---

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Stashed framing WIP forgotten | **Medium** | Named stash + table in this doc |
| Squash vs branch graph on `fix/workshop-realism-v3` | **Low** | Use `main`, not old branch tip |
| 26 stale worktrees | **Low** | Remove after owner OK |

See also: `WORKTREE-RECONCILE.md`, `AUDIT-POST-MERGE.md` (in stash until popped).
