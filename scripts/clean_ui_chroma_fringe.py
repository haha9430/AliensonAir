from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art-source" / "ui" / "generated"

SHEETS = {
    "ui_sheet_office_panels_v02.png": "red",
    "ui_sheet_prologue_v02.png": "red",
    "ui_sheet_office_navigation_v02.png": "magenta",
}


def key_candidate(rgb: np.ndarray, key: str) -> np.ndarray:
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    if key == "red":
        # Include dark red antialias blends while rejecting warm brown outlines.
        return ((r >= 1.6 * (g + 1)) & (r >= 1.6 * (b + 1))) | (
            (r > 180) & (g < 100) & (b < 100)
        )
    if key == "magenta":
        return (
            (r >= 1.45 * (g + 1))
            & (b >= 1.25 * (g + 1))
            & (np.abs(r - b) < 110)
        ) | ((r > 170) & (b > 150) & (g < 100))
    raise ValueError(key)


def clean(path: Path, key: str) -> tuple[int, int]:
    image = Image.open(path).convert("RGBA")
    pixels = np.asarray(image).copy()
    alpha = pixels[..., 3]
    transparent = alpha == 0
    hidden_rgb = transparent & np.any(pixels[..., :3] != 0, axis=2)
    # Preserve the alpha silhouette exactly. Only clear invisible chroma RGB
    # stored beneath alpha=0 so straight-alpha filtering cannot reveal it.
    pixels[..., :3][transparent] = 0
    Image.fromarray(pixels, "RGBA").save(path)
    return int(hidden_rgb.sum()), int(transparent.sum())


def main() -> None:
    for filename, key in SHEETS.items():
        cleared, transparent = clean(SOURCE / filename, key)
        print(f"{filename}: cleared hidden RGB in {cleared} pixels; {transparent} transparent")


if __name__ == "__main__":
    main()
