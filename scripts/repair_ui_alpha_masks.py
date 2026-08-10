from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
GENERATED = ROOT / "art-source" / "ui" / "generated"
SOURCE = GENERATED / "alpha_backup_20260810"
OUTPUT = GENERATED / "alpha_repair_preview"

TARGETS = {
    "ui_objective_panel.png": "red",
    "ui_progress_track.png": "magenta",
    "ui_prologue_dialogue_frame.png": "red",
    "ui_prologue_marker_current.png": "red",
    "ui_prologue_marker_off.png": "red",
    "ui_prologue_next_button.png": "red",
    "ui_prologue_toolbar_frame.png": "red",
    "ui_resource_slot.png": "red",
    "ui_selected_alien_panel.png": "red",
    "ui_system_modal_frame.png": "red",
    "ui_toggle_off.png": "red",
    "ui_toggle_on.png": "red",
}


def key_like(rgb: np.ndarray, key: str) -> np.ndarray:
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    if key == "red":
        return (r >= 1.6 * (g + 1)) & (r >= 1.6 * (b + 1))
    if key == "magenta":
        return (
            (r >= 1.4 * (g + 1))
            & (b >= 1.2 * (g + 1))
            & (np.abs(r - b) < 110)
        )
    raise ValueError(key)


def repair(source: Path, destination: Path, key: str) -> tuple[int, int]:
    pixels = np.asarray(Image.open(source).convert("RGBA")).copy()
    rgb = pixels[..., :3]
    original = pixels[..., 3] > 0
    chroma = key_like(rgb, key)
    nonzero = np.any(rgb != 0, axis=2)

    # Recover non-key RGB that was incorrectly left under alpha=0, but only
    # close to the known silhouette so padding/background noise cannot return.
    near_asset = ndimage.binary_dilation(original, iterations=8)
    recovered = (~original) & nonzero & (~chroma) & near_asset
    mask = original | recovered

    # Restore enclosed screw centers and tiny antialias gaps inside solid UI.
    mask = ndimage.binary_fill_holes(mask)
    mask = ndimage.binary_closing(mask, iterations=1)

    # Peel only key-colored pixels that sit on the outside boundary. This does
    # not flood through warm wood or brass and therefore preserves decoration.
    removed = np.zeros_like(mask)
    for _ in range(2):
        boundary = mask & ndimage.binary_dilation(~mask, iterations=1)
        peel = boundary & chroma
        mask[peel] = False
        removed |= peel

    pixels[..., 3] = np.where(mask, 255, 0).astype(np.uint8)
    pixels[..., :3][~mask] = 0
    destination.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(pixels, "RGBA").save(destination)
    return int(recovered.sum()), int(removed.sum())


def main() -> None:
    for filename, key in TARGETS.items():
        recovered, removed = repair(SOURCE / filename, OUTPUT / filename, key)
        print(f"{filename}: recovered {recovered}, removed {removed}")


if __name__ == "__main__":
    main()
