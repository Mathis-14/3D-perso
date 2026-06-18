# Owner Review — Main Audit v1 Backlog

**Status:** Awaiting owner sign-off before any new visual implementation PRs.

## What was done

1. **PR15 camera reverted** — `manualCharge` click keyframes removed; signal-based Z lerp `7.20→6.40` restored. Verify click-11 framing in browser.
2. **Full screenshot audit** — three git checkpoints, MANIFEST matrix, DOM on/off, desktop + mobile. Artifacts in `docs/moodboard/baselines/main-audit-v1/captures/`.
3. **30-agent feature audit** — reports in `agents/`, synthesis in `SYNTHESIS.md`, registry in `docs/moodboard/gaps/master-audit-v1.json`.
4. **Research brief** — `docs/moodboard/research/cinematic-three-v1.md`.
5. **Process gate** — AGENTS.md updated: screenshot artifacts mandatory for visual PRs.

## Your UI check (5 minutes)

```bash
cd /Users/mathis/Documents/dev/3D-perso
npm run dev
```

| Check | Compare |
|-------|---------|
| Idle click 0 | `captures/head-post-hotfix/...click00-step-01-full.png` vs `docs/moodboard/v1/step-01-intro-idle.jpg` |
| Charge click 11 | Should feel **less zoomed** than before PR15 revert |
| Detonate → 2.5s | Arc storm present; smoke/strikes still weak (known P0) |

## Decisions needed

Please confirm or adjust:

### A. Backlog priority (recommended order)

1. PR22 floor fix (remove idle checker)
2. Bloom retune (step-05 readability)
3. Workshop env readability
4. HDR env + texture maps (4K path)

### B. Per-PR verdicts

| PR | Recommendation | Your call |
|----|----------------|-----------|
| PR15 | Reverted — keep reverted | [ ] Approve |
| PR18–24 | Keep code, fix visuals (no mass revert) | [ ] Approve |
| PR19/20/22 | Fix before any new VFX PRs | [ ] Approve |

### C. Next implementation PR

Suggested first fix PR: **PR22 floor hotfix** — single concern, unblocks step-01 acceptance.

Reply with: **approve backlog** / **adjust priority** / **revert [PR]** before agent ships next visual PR.

## Artifacts index

- Narrative report: `docs/moodboard/baselines/main-audit-v1/REPORT.md`
- Synthesis: `docs/moodboard/baselines/main-audit-v1/SYNTHESIS.md`
- Master registry: `docs/moodboard/gaps/master-audit-v1.json`
- Capture harness: `docs/moodboard/baselines/main-audit-v1/capture.mjs`
