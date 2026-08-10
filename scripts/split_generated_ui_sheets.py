from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art-source" / "ui" / "generated"
OUTPUT = SOURCE / "assets"


SHEETS: dict[str, list[list[str]]] = {
    "ui_sheet_start_common_v02.png": [
        ["ui_logo_aliens_on_air.png"],
        ["ui_button_primary.png", "ui_button_secondary.png"],
        ["ui_button_danger.png", "ui_button_disabled.png"],
        ["ui_icon_settings.png", "ui_icon_pause.png", "ui_icon_log.png", "ui_icon_skip.png"],
    ],
    "ui_sheet_prologue_v02.png": [
        ["ui_prologue_toolbar_frame.png"],
        ["ui_prologue_dialogue_frame.png", "ui_prologue_next_button.png"],
        [
            "ui_prologue_marker_off.png",
            "ui_prologue_marker_current.png",
            "ui_prologue_marker_complete.png",
            "ui_toggle_off.png",
            "ui_toggle_on.png",
            "ui_prologue_start_frame.png",
        ],
    ],
    "ui_sheet_office_panels_v02.png": [
        ["ui_office_hud_frame.png"],
        ["ui_resource_slot.png"],
        ["ui_objective_panel.png", "ui_selected_alien_panel.png"],
        ["ui_system_modal_frame.png"],
    ],
    "ui_sheet_office_navigation_v02.png": [
        ["ui_nav_planning.png", "ui_nav_filming.png", "ui_nav_staff.png", "ui_nav_actions.png", "ui_nav_shop.png"],
        ["ui_nav_selected.png", "ui_nav_locked.png", "ui_nav_alert.png"],
        [
            "ui_badge_new.png",
            "ui_badge_warning.png",
            "ui_badge_complete.png",
            "ui_progress_track.png",
            "ui_progress_mint.png",
            "ui_progress_gold.png",
        ],
        ["ui_focus_ring.png", "ui_icon_close.png", "ui_icon_back.png", "ui_icon_expand.png", "ui_icon_collapse.png"],
    ],
    "ui_sheet_office_navigation_labeled_v03.png": [
        ["ui_nav_planning.png", "ui_nav_filming.png", "ui_nav_staff.png"],
        ["ui_nav_actions.png", "ui_nav_shop.png"],
    ],
}

ALPHA_REPAIR_KEYS = {
    "ui_office_hud_frame.png": "red",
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


def repair_alpha(asset: Image.Image, key: str) -> Image.Image:
    pixels = np.asarray(asset).copy()
    rgb = pixels[..., :3]
    original = pixels[..., 3] > 0
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    if key == "red":
        chroma = (r >= 1.6 * (g + 1)) & (r >= 1.6 * (b + 1))
    else:
        chroma = (
            (r >= 1.4 * (g + 1))
            & (b >= 1.2 * (g + 1))
            & (np.abs(r - b) < 110)
        )
    nonzero = np.any(rgb != 0, axis=2)
    near_asset = ndimage.binary_dilation(original, iterations=8)
    mask = original | ((~original) & nonzero & (~chroma) & near_asset)
    mask = ndimage.binary_fill_holes(mask)
    mask = ndimage.binary_closing(mask, iterations=1)
    for _ in range(2):
        boundary = mask & ndimage.binary_dilation(~mask, iterations=1)
        mask[boundary & chroma] = False
    # Neutralize residual key-channel spill in the outer two pixels without
    # changing opacity or erasing warm brass/wood geometry.
    edge = mask & ndimage.binary_dilation(~mask, iterations=2)
    if key == "red":
        limit = np.maximum(pixels[..., 1], pixels[..., 2]).astype(np.int16) + 3
        spill = edge & (pixels[..., 0].astype(np.int16) > limit)
        pixels[..., 0][spill] = np.clip(limit[spill], 0, 255).astype(np.uint8)
    else:
        limit = pixels[..., 1].astype(np.int16) + 3
        spill = edge & (pixels[..., 0].astype(np.int16) > limit) & (pixels[..., 2].astype(np.int16) > limit)
        pixels[..., 0][spill] = np.clip(limit[spill], 0, 255).astype(np.uint8)
        pixels[..., 2][spill] = np.clip(limit[spill], 0, 255).astype(np.uint8)
    pixels[..., 3] = np.where(mask, 255, 0).astype(np.uint8)
    pixels[..., :3][~mask] = 0
    return Image.fromarray(pixels, "RGBA")


def find_boxes(image: Image.Image) -> list[tuple[int, int, int, int]]:
    alpha = np.asarray(image.getchannel("A")) > 0
    # Join tiny antialias gaps inside an asset without bridging the catalog spacing.
    joined = ndimage.binary_dilation(alpha, iterations=8)
    labels, count = ndimage.label(joined)
    boxes: list[tuple[int, int, int, int]] = []
    for label_id in range(1, count + 1):
        ys, xs = np.nonzero(labels == label_id)
        if xs.size < 100:
            continue
        x0, x1 = int(xs.min()) + 8, int(xs.max()) - 7
        y0, y1 = int(ys.min()) + 8, int(ys.max()) - 7
        boxes.append((x0, y0, x1, y1))
    return boxes


def group_rows(boxes: list[tuple[int, int, int, int]], expected: list[list[str]]) -> list[list[tuple[int, int, int, int]]]:
    boxes = sorted(boxes, key=lambda b: ((b[1] + b[3]) / 2, b[0]))
    rows: list[list[tuple[int, int, int, int]]] = []
    for box in boxes:
        cy = (box[1] + box[3]) / 2
        for row in rows:
            row_cy = sum((b[1] + b[3]) / 2 for b in row) / len(row)
            if abs(cy - row_cy) < 90:
                row.append(box)
                break
        else:
            rows.append([box])
    rows = [sorted(row, key=lambda b: b[0]) for row in rows]
    rows.sort(key=lambda row: min(b[1] for b in row))
    actual = [len(row) for row in rows]
    wanted = [len(row) for row in expected]
    if actual != wanted:
        raise RuntimeError(f"Detected row counts {actual}; expected {wanted}. Boxes: {boxes}")
    return rows


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    written = 0
    for sheet_name, names_by_row in SHEETS.items():
        image = Image.open(SOURCE / sheet_name).convert("RGBA")
        rows = group_rows(find_boxes(image), names_by_row)
        for row, names in zip(rows, names_by_row, strict=True):
            for box, name in zip(row, names, strict=True):
                x0, y0, x1, y1 = box
                margin = 8
                crop_box = (
                    max(0, x0 - margin),
                    max(0, y0 - margin),
                    min(image.width, x1 + margin),
                    min(image.height, y1 + margin),
                )
                asset = image.crop(crop_box)
                if sheet_name == "ui_sheet_office_navigation_labeled_v03.png":
                    asset = asset.resize((560, 200), Image.Resampling.NEAREST)
                if name in ALPHA_REPAIR_KEYS:
                    asset = repair_alpha(asset, ALPHA_REPAIR_KEYS[name])
                # Fully transparent pixels must carry black RGB. Leaving chroma-key
                # colors under alpha=0 creates red/magenta fringes when engines
                # filter or scale straight-alpha textures.
                asset_pixels = np.asarray(asset).copy()
                asset_pixels[..., :3][asset_pixels[..., 3] == 0] = 0
                asset = Image.fromarray(asset_pixels, "RGBA")
                asset.save(OUTPUT / name)
                written += 1
    print(f"Wrote {written} transparent UI assets to {OUTPUT}")


if __name__ == "__main__":
    main()
