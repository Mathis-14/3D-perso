#!/usr/bin/env bash
# Orchestrate CVI surface JSON generation via vol-surface-cvi uv env.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CVI_REPO="${CVI_REPO:-/tmp/vol-surface-cvi}"
OUT="${OUT:-$ROOT/public/projects/cvi/plotly/btc_surface_3d.json}"

if [[ ! -d "$CVI_REPO/.git" ]]; then
  echo "Cloning vol-surface-cvi to $CVI_REPO..."
  git clone --depth 1 https://github.com/Mathis-14/vol-surface-cvi.git "$CVI_REPO"
fi

echo "Syncing uv deps in $CVI_REPO..."
(cd "$CVI_REPO" && uv sync)

echo "Generating surface JSON..."
(cd "$CVI_REPO" && uv run python "$ROOT/scripts/generate-cvi-surface-data.py" --out "$OUT")

echo "Done: $OUT"
