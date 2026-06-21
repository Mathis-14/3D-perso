# DESCRIBE-SURROUND — Platform / midground ROI vs step-01 ref

**Agent:** Researcher 2 — DESCRIBE  
**Reference:** `public/new_gen/generated-image-1.jpg`  
**ROI:** Center platform ring, floor mid-third, back wall corner (owner green-circle region)

## Ref read (DESCRIBE-01 §Floor/platform)

| Signal | Target |
|--------|--------|
| Platform | Low circular **dais** with worn stone lip; cool rim catch |
| Floor | Large stone slabs; clutter corridor to center; contact shadows under props |
| God rays | Soft volumetric shafts through dust above platform |
| Midground | Bench/shelf silhouettes left bay; not empty void |
| Atmosphere | Deep crushed corners; controlled midtones on props |

## Gap vs current

| Gap | Fix target |
|-----|------------|
| Empty void around coil | `RingGeometry` platform lip + floor shader contact AO |
| Flat blocky floor | FBM noise + map blend; no hash grid |
| No platform read | Dais mesh at `PLATFORM_CLEAR_RADIUS` |
| Weak spill | Idle warm platform spill + foreground bounce |
| Static god rays | Shaft opacity tied to window boost |

## Coil boundary

Platform **surround** only — no coil pedestal mesh edits.
