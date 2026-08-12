# Hero Moodboard — Spec of Record

Canonical visual acceptance targets for the Tesla coil hero sequence. Agents and PRs
should cite **frame IDs** (`step-01` … `step-07`) from `MANIFEST.json`, not
gitignored WIP assets in `public/new_gen/`.

## Layout

```
docs/moodboard/
├── MANIFEST.json       # frame metadata, sha256, acceptance criteria (tracked)
├── README.md           # this file (tracked)
├── v1/                 # compressed reference frames (tracked)
│   └── step-0N-*.jpg
├── PROCESS.md          # multi-agent pipeline (gitignored; ask owner if absent)
├── baselines/          # local captures + army artifacts (gitignored)
├── research/           # local research briefs (gitignored)
├── analysis/           # local probe JSON (gitignored)
└── gaps/               # local gap registry (gitignored)
```

`Presti_isologo_black.jpg` in `public/new_gen/` is **excluded** from the program.

## Rename map (WIP → tracked)

| WIP (`public/new_gen/`) | Tracked (`v1/`) | Frame ID |
|-------------------------|-----------------|----------|
| `generated-image-1.jpg` | `step-01-intro-idle.jpg` | `step-01` |
| `generated-image-2.jpg` | `step-02-signal-arcs.jpg` | `step-02` |
| `generated-image-3.jpg` | `step-03-reveal-railing.jpg` | `step-03` |
| `generated-image-4.jpg` | `step-04-explosion-smoke.jpg` | `step-04` |
| `generated-image-5.jpg` | `step-05-overload-peak.jpg` | `step-05` |
| `generated-image-6.jpg` | `step-06-overload-papers.jpg` | `step-06` |
| — | `step-07-flash-handoff.jpg` | `step-07` (placeholder) |

## Export / recompress

From repo root (source WIP must exist locally):

```bash
SRC=public/new_gen
OUT=docs/moodboard/v1
mkdir -p "$OUT"

declare -A MAP=(
  [1]=step-01-intro-idle
  [2]=step-02-signal-arcs
  [3]=step-03-reveal-railing
  [4]=step-04-explosion-smoke
  [5]=step-05-overload-peak
  [6]=step-06-overload-papers
)

for i in 1 2 3 4 5 6; do
  sips -Z 1920 --setProperty format jpeg --setProperty formatOptions 82 \
       "$SRC/generated-image-$i.jpg" \
       --out "$OUT/${MAP[$i]}.jpg"
done

shasum -a 256 docs/moodboard/v1/step-*.jpg
```

After export, update each frame's `sha256` in `MANIFEST.json` (compressed file
hash). `legacy_source_sha256` records the original WIP file and does not change
on recompress.

## Versioning

- Bump `MANIFEST.json` `version` semver when frames or acceptance text change.
- `step-07` ships as `status: "placeholder"` until owner art lands (PR17).
- Baseline captures go in `baselines/` for local diffing; they are not committed.

## Discrepancy tickets

Frames link to program tickets in `plan_tickets`:

| Ticket | Topic |
|--------|-------|
| `#1` | Workshop environment shell |
| `#2` | Coil geometry / railing |
| `#3` | Electrical color / handoff `#fffaf5` |
| `#4` | Arc targeting |
| `#5` | Atmosphere (smoke, sparks, papers) |
| `#6` | Camera keyframes / freeze |
| `#7` | (reserved) |
| `#8` | Step-07 end-state art |

See `MANIFEST.json` `frames[].acceptance` for per-step criteria and
`cross_cutting` for shared constants (`FLOOR_Y`, radii, lite tier).
