# Worktree reconciliation — owner recommendations

**Date:** 2026-06-21

## TL;DR

You had **27 git worktrees** (one primary + 23 moodboard PR clones + 2 audit pins). **Only the primary repo matters for new work.** It is now on **`main` @ `a5f54d6`**, matching GitHub after `git pull --ff-only`. Crate-framing WIP is safe in **`pre-framing-wip-20260621`**.

## What we did (safe pre-work)

1. Documented dirty state on `fix/workshop-realism-v3` (env + probe JSON + draft docs).
2. **`git stash push -u -m pre-framing-wip-20260621`** — nothing discarded.
3. **`git checkout main && git pull --ff-only origin main`** — fast-forward `7094e64` → `a5f54d6` (#54).

## What to keep

| # | Keep | Why |
|---|------|-----|
| 1 | `/Users/mathis/Documents/dev/3D-perso` on `main` | Shipped realism v3 + correct place to branch |

## What to remove (when you are ready)

All **`3D-perso-wt-pr*`** trees are **parallel moodboard-era checkouts**. They are **22–41 commits behind** `main` and do not hold unique shipped work at their tips (squash merges already on `main`). They cost disk and create “which tree is current?” confusion.

The two **detached** trees under `docs/moodboard/baselines/main-audit-v1/worktrees/` are **frozen capture references**. Their commits are **ancestors of `main`** — fine to delete as worktrees if you no longer re-run those exact pins locally.

**Do not run removals until you skim** `pr1` and `pr3` untracked `docs/` / `scripts/` if you ever dropped local notes there (likely duplicate of repo docs).

Full numbered `git worktree remove …` commands: **`REPO-STATE-REPORT.md`** § Worktree reconciliation.

## Where to work next

```bash
cd /Users/mathis/Documents/dev/3D-perso
git checkout -b fix/workshop-crate-framing
# when ready for the stashed edits:
git stash pop   # or apply stash@{0} onto the feature branch
```

**Do not** resume crate work in `3D-perso-wt-pr*` or on `fix/workshop-realism-v3` — that branch’s history diverges from the squash merge on `main`.

## Optional cleanup later

- `git worktree prune` after manual removes
- `git branch -d feat/moodboard-pr…` once worktrees are gone
- `git branch -d fix/workshop-realism-v3` if you no longer need the pre-squash line

## Questions for you

1. OK to remove all 26 non-primary worktrees in one session?
2. Should `pre-framing-wip-20260621` land on `fix/workshop-crate-framing` immediately, or split into smaller commits after review?
