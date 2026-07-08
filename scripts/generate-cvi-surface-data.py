#!/usr/bin/env python3
"""Generate Plotly 3D surface JSON for the CVI portfolio showroom.

Runs CVI calibration against live BTC options (Deribit) using the
vol-surface-cvi package, then writes fig.to_plotly_json() to public/.

Must be executed inside the vol-surface-cvi uv environment:

  git clone https://github.com/Mathis-14/vol-surface-cvi /tmp/vol-surface-cvi
  cd /tmp/vol-surface-cvi && uv sync
  uv run python /path/to/3D-perso/scripts/generate-cvi-surface-data.py

Or from 3D-perso root (uses CVI_REPO env, default /tmp/vol-surface-cvi):

  CVI_REPO=/tmp/vol-surface-cvi ./scripts/generate-cvi-surface-data.sh
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import UTC, datetime
from pathlib import Path

import numpy as np

# Imports below require vol-surface-cvi on PYTHONPATH (uv run from that repo).
from cvi.data import load_btc_options
from cvi.types import CVIConfig
from cvi.viz import calibrate_and_report

# plot_surface_3d lives in run_surface_plotly — import the module by path if needed.
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent
DEFAULT_OUT = REPO_ROOT / "public" / "projects" / "cvi" / "plotly" / "btc_surface_3d.json"


def _import_plot_surface_3d():
    """Import plot_surface_3d from vol-surface-cvi scripts."""
    import importlib.util

    cvi_repo = Path(__file__).resolve().parents[0]
    # When run via uv from vol-surface-cvi, scripts/run_surface_plotly.py is on path
    candidates = [
        Path("/tmp/vol-surface-cvi/scripts/run_surface_plotly.py"),
        cvi_repo.parent / "vol-surface-cvi" / "scripts" / "run_surface_plotly.py",
    ]
    for candidate in candidates:
        if candidate.is_file():
            spec = importlib.util.spec_from_file_location("run_surface_plotly", candidate)
            if spec and spec.loader:
                mod = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(mod)
                return mod.plot_surface_3d
    raise ImportError("Could not locate run_surface_plotly.py — run from vol-surface-cvi uv env")


def main() -> int:
    parser = argparse.ArgumentParser(description="Export CVI Plotly 3D surface JSON")
    parser.add_argument(
        "--out",
        type=Path,
        default=DEFAULT_OUT,
        help=f"Output JSON path (default: {DEFAULT_OUT})",
    )
    parser.add_argument("--min-dte", type=int, default=7)
    parser.add_argument("--max-dte", type=int, default=180)
    parser.add_argument("--lambda", dest="lambda_reg", type=float, default=0.1)
    parser.add_argument("--knots", type=int, default=20)
    args = parser.parse_args()

    print(f"Loading BTC options (DTE {args.min_dte}-{args.max_dte})...")
    slices = load_btc_options(currency="BTC", min_dte=args.min_dte, max_dte=args.max_dte)
    if not slices:
        print("ERROR: No expiries loaded.", file=sys.stderr)
        return 1

    print(f"Loaded {len(slices)} expiries, {sum(len(s.z) for s in slices)} quotes")

    knots = np.linspace(-6, 6, args.knots)
    knots[np.argmin(np.abs(knots))] = 0.0

    config = CVIConfig(
        knots=knots,
        lambda_reg=args.lambda_reg,
        max_iter=5,
        convergence_tol=1e-6,
        n_butterfly_points=50,
        n_pdf_check=500,
    )

    print("Calibrating...")
    result, report = calibrate_and_report(slices, config)
    print(f"  status={report.solver_status} converged={report.converged} time={report.calibration_time_s:.2f}s")

    plot_surface_3d = _import_plot_surface_3d()
    fig = plot_surface_3d(result, config, slices)

    # Dark theme for portfolio quant desktop UI
    fig.update_layout(
        title=None,
        paper_bgcolor="#0a0a0c",
        plot_bgcolor="#0d0d10",
        font=dict(color="#e8eaed", size=11),
        margin=dict(l=0, r=0, t=0, b=0),
        height=480,
        scene=dict(
            bgcolor="#0a0a0c",
            xaxis=dict(title="z (moneyness)", color="#e8eaed", gridcolor="rgba(49,104,142,0.25)"),
            yaxis=dict(title="DTE (days)", color="#e8eaed", gridcolor="rgba(49,104,142,0.25)"),
            zaxis=dict(title="IV (%)", color="#e8eaed", gridcolor="rgba(49,104,142,0.25)"),
        ),
    )
    if fig.data:
        fig.data[0].colorbar.update(title=dict(text="IV (%)", font=dict(color="#e8eaed")))

    plotly_json = fig.to_plotly_json()

    payload = {
        "generatedAt": datetime.now(UTC).isoformat(),
        "source": "https://github.com/Mathis-14/vol-surface-cvi",
        "asset": "BTC",
        "minDte": args.min_dte,
        "maxDte": args.max_dte,
        "nExpiries": len(slices),
        "calibration": {
            "converged": report.converged,
            "solverStatus": report.solver_status,
            "calibrationTimeS": report.calibration_time_s,
        },
        "plotly": plotly_json,
    }

    out_path = args.out.resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, separators=(",", ":")))
    size_kb = out_path.stat().st_size / 1024
    print(f"Wrote {out_path} ({size_kb:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
