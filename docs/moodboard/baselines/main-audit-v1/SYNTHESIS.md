# Main Audit v1 — Synthesis

Aggregated from 30 Composer 2.5 agent reports (`agents/agent-*.md`) + three-checkpoint Playwright captures.

## Score distribution

| Score | Count | Features |
|-------|-------|----------|
| 4 | 3 | ground-policy, ribbon-bolts, dom-overlay |
| 3 | 14 | camera-shake, screen-flash, palette, void-grid, torus, materials, bands, pipe, railing, charge-arcs, overload-palette, explosion, rupture, tier-mobile |
| 2 | 13 | camera, renderer, composer-bloom, workshop shell/lighting/fog/props, floor, floor-shader, column, strikes, smoke, papers |

**Mean: 2.6 / 5** — far from 4K cinematic target; architecture mostly sound, visuals fail screenshot gate.

---

## Ranked fix backlog (regressions first)

### P0 — Blockers (ship nothing until these improve captures)

1. **PR22 floor tile moiré** — idle step-01 fails acceptance (agents 11–12, score 2)
2. **Composer bloom whiteout** — step-05 unreadable; buries smoke/strikes/papers (agent 04, score 2)
3. **Workshop volume invisible at idle** — void read vs ref lab (agents 07–10, score 2)

### P1 — High ROI (4K path)

4. **HDR PMREM env map** — replace procedural RoomEnvironment (research doc §3)
5. **Baked normal/AO on coil + floor** — biggest material jump without glTF migration
6. **Copper band + column contrast** — PR24 geometry sub-pixel in capture (agents 16, 18)

### P2 — VFX visibility (keep merged code)

7. **Strike pool legibility** — PR8 keep, tune orange vs bloom (agent 24)
8. **Smoke layer opacity/rim** — PR19 keep, tune (agent 25)
9. **Paper scale/contrast** — PR20 keep, tune (agent 26)

### P3 — Polish

10. Camera workshop idle framing optional re-intro (without manualCharge zoom)
11. LUT color grading post-ACES
12. Mobile portrait Z bias verification

---

## 4K blockers (structural)

| Blocker | Current state | Fix path |
|---------|---------------|----------|
| No texture maps | Albedo-only MeshStandardMaterial | Blender bake or KTX2 glTF hero props |
| Generic env lighting | RoomEnvironment + point lights | Authored HDRI + rect area lights |
| Post whiteout | Bloom intensity + chroma | Profile B retune + LUT |
| False-green gap loops | JSON PASS without PNG | AGENTS.md screenshot gate (Phase 4) |

---

## Per-PR merge verdict

| PR | Keep / Revert / Fix | Rationale |
|----|---------------------|-----------|
| PR15 | **REVERTED** | Aggressive zoom; code-only PASS |
| PR18 | **FIX** | Bloom buries VFX |
| PR19 | **KEEP + FIX** | Smoke layers wired, not visible |
| PR20 | **KEEP + FIX** | Papers orbit OK, contrast low |
| PR21 | **FIX** | Env modules don't read |
| PR22 | **FIX** | False-green; checker floor |
| PR23 | **KEEP + TUNE** | Palette policy sound |
| PR24 | **KEEP + TUNE** | Geometry needs textures/contrast |

---

## Convergence loop status

- [x] Phase 0: PR15 camera revert
- [x] Phase 1: Three-checkpoint capture matrix
- [x] Phase 2: 30-agent audit
- [x] Phase 3: Research brief
- [x] Phase 4: AGENTS.md screenshot gate
- [ ] **Owner review:** approve backlog before next visual PR

Next visual PR must include `docs/moodboard/baselines/{pr}/REPORT.md` + PNG artifacts cited by dual fidelity agents.
