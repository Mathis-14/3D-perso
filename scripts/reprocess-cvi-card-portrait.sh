#!/usr/bin/env bash
# Replace matplotlib neutral panes/grid/margins with card field color (#0a0a0c).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$ROOT/.venv-cvi"

if [[ ! -x "$VENV/bin/python3" ]]; then
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install -q pillow numpy
fi

"$VENV/bin/python3" "$ROOT/scripts/reprocess-cvi-card-portrait.py" "$@"
