#!/usr/bin/env python3
"""Replace matplotlib neutral panes/grid/margins with card field color (#0a0a0c).

Preserves viridis surface colors (high chroma). Run after portrait regen or
when white/light-gray plot walls reappear on the CVI card.

Usage:
  python3 scripts/reprocess-cvi-card-portrait.py
  python3 scripts/reprocess-cvi-card-portrait.py --from-source
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CARDS = ROOT / "public/projects/cvi/cards"
PORTRAIT = CARDS / "btc_surface_3d_portrait.png"
SOURCE = ROOT / "public/projects/cvi/btc_surface_3d.png"
DARK = (10, 10, 12, 255)
TARGET_W, TARGET_H = 1350, 2100


def neutral_mask(r: np.ndarray, g: np.ndarray, b: np.ndarray) -> np.ndarray:
    """True for matplotlib walls, grid, margins — not viridis surface."""
    ri, gi, bi = r.astype(np.int16), g.astype(np.int16), b.astype(np.int16)
    max_c = np.maximum(np.maximum(ri, gi), bi)
    min_c = np.minimum(np.minimum(ri, gi), bi)
    spread = max_c - min_c
    mean_c = (ri + gi + bi) / 3

    gray_bright = (spread < 35) & (min_c > 95)
    gray_light = (spread < 25) & (mean_c > 80)
    white = (ri > 225) & (gi > 225) & (bi > 225)
    halo = (spread < 55) & (min_c > 90) & (max_c < 252)
    mid_gray = (spread < 25) & (min_c > 20) & (max_c < 200)

    return gray_bright | gray_light | white | halo | mid_gray


def key_neutrals(img: Image.Image) -> Image.Image:
    arr = np.array(img.convert("RGBA"), dtype=np.uint8)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    replace = neutral_mask(r, g, b)
    arr[replace] = DARK
    return Image.fromarray(arr)


def build_portrait_from_source() -> Image.Image:
    src = Image.open(SOURCE).convert("RGBA")
    keyed = key_neutrals(src)
    canvas = Image.new("RGBA", (TARGET_W, TARGET_H), DARK)
    sw, sh = keyed.size
    scale = min(TARGET_W / sw, TARGET_H / sh) * 0.92
    nw, nh = int(sw * scale), int(sh * scale)
    resized = keyed.resize((nw, nh), Image.Resampling.LANCZOS)
    keyed2 = key_neutrals(resized)
    ox = (TARGET_W - nw) // 2
    oy = int(TARGET_H * 0.06)
    canvas.paste(keyed2, (ox, oy), keyed2)
    return key_neutrals(canvas)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--from-source",
        action="store_true",
        help="Rebuild portrait canvas from btc_surface_3d.png before keying",
    )
    args = parser.parse_args()

    CARDS.mkdir(parents=True, exist_ok=True)

    if args.from_source:
        if not SOURCE.is_file():
            raise SystemExit(f"source missing: {SOURCE}")
        out = build_portrait_from_source()
    else:
        if not PORTRAIT.is_file():
            raise SystemExit(f"portrait missing: {PORTRAIT}")
        out = key_neutrals(Image.open(PORTRAIT))

    out.save(PORTRAIT)
    print(f"reprocessed: {PORTRAIT}")


if __name__ == "__main__":
    main()
