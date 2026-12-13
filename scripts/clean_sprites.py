# scripts/clean_sprites.py
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

STARLIGHT_PALETTE = np.array(
    [
        (13, 13, 24), (22, 22, 38), (32, 32, 54), (43, 42, 70), (74, 73, 110),
        (244, 236, 216), (178, 174, 204), (240, 124, 147), (166, 48, 78),
        (109, 194, 232), (22, 93, 140), (181, 151, 246), (94, 61, 168),
        (111, 209, 157), (24, 102, 66), (244, 193, 103), (133, 79, 11), (242, 110, 122),
    ],
    dtype=np.int32,
)


def enforce_binary_alpha_and_chroma(img: Image.Image, use_chroma: bool) -> Image.Image:
    rgba = np.array(img.convert("RGBA"))
    a = rgba[..., 3]
    a[a < 128] = 0
    a[a >= 128] = 255

    if use_chroma:
        rf = rgba[..., 0].astype(np.float32) / 255.0
        gf = rgba[..., 1].astype(np.float32) / 255.0
        bf = rgba[..., 2].astype(np.float32) / 255.0

        cmax = np.maximum(np.maximum(rf, gf), bf)
        cmin = np.minimum(np.minimum(rf, gf), bf)
        delta = cmax - cmin

        s = np.where(cmax > 0, delta / np.where(cmax > 0, cmax, 1.0), 0.0)
        safe_delta = np.where(delta > 0, delta, 1.0)
        hue_deg = 60.0 * (((bf - rf) / safe_delta) + 2.0)

        green_mask = (
            (a > 0)
            & (gf == cmax)
            & (delta > 0)
            & (np.abs(hue_deg - 120.0) <= 22.0)
            & (s > 0.30)
            & (cmax > 0.30)
        )
        a[green_mask] = 0

    rgba[..., 3] = a
    return Image.fromarray(rgba, "RGBA")


def quantize_palette(img: Image.Image) -> Image.Image:
    arr = np.array(img.convert("RGBA"))
    alpha = arr[..., 3]
    rgb = arr[..., :3].astype(np.int32)
    mask = alpha > 0
    if np.any(mask):
        pixels = rgb[mask]
        dists = np.sum((pixels[:, None, :] - STARLIGHT_PALETTE[None, :, :]) ** 2, axis=2)
        nearest = STARLIGHT_PALETTE[np.argmin(dists, axis=1)]
        arr[..., :3][mask] = nearest.astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def process_backdrop(src: Path, dst: Path, width: int, height: int, quantize: bool) -> None:
    img = Image.open(src).convert("RGBA")
    # Center-crop to target aspect ratio before nearest-neighbor downscale
    target_ratio = width / height
    src_ratio = img.width / img.height
    if src_ratio > target_ratio:
        new_w = int(round(img.height * target_ratio))
        left = (img.width - new_w) // 2
        img = img.crop((left, 0, left + new_w, img.height))
    elif src_ratio < target_ratio:
        new_h = int(round(img.width / target_ratio))
        top = (img.height - new_h) // 2
        img = img.crop((0, top, img.width, top + new_h))

    resized = img.resize((width, height), Image.Resampling.NEAREST)
    if quantize:
        resized = quantize_palette(resized)
    dst.parent.mkdir(parents=True, exist_ok=True)
    resized.save(dst)
    print(f"Saved crisp pixel backdrop -> {dst} ({width}x{height})")


def process_sheet(
    src: Path,
    dst: Path,
    cols: int,
    rows: int,
    cell: int,
    use_chroma: bool,
    quantize: bool,
    pivot_mode: str,
) -> None:
    img = enforce_binary_alpha_and_chroma(Image.open(src), use_chroma)
    cw, ch = img.width // cols, img.height // rows
    out = Image.new("RGBA", (cols * cell, rows * cell), (0, 0, 0, 0))
    frames = {}

    for row in range(rows):
        for col in range(cols):
            crop = img.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
            bbox = crop.getbbox()
            if not bbox:
                continue
            tight = crop.crop(bbox)
            scale = min((cell - 6) / tight.width, (cell - 6) / tight.height)
            nw = max(1, int(round(tight.width * scale)))
            nh = max(1, int(round(tight.height * scale)))
            resized = tight.resize((nw, nh), Image.Resampling.NEAREST)
            if quantize:
                resized = quantize_palette(resized)

            dx = col * cell + (cell - nw) // 2
            if pivot_mode == "bottom":
                dy = row * cell + (cell - nh - 3)
                pivot = {"x": 0.5, "y": 1.0}
            else:
                dy = row * cell + (cell - nh) // 2
                pivot = {"x": 0.5, "y": 0.5}

            out.paste(resized, (dx, dy), resized)
            frames[f"r{row}_c{col}"] = {
                "frame": {"x": col * cell, "y": row * cell, "w": cell, "h": cell},
                "pivot": pivot,
            }

    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst)
    dst.with_suffix(".json").write_text(
        json.dumps({"cellSize": cell, "cols": cols, "rows": rows, "frames": frames}, indent=2)
    )
    print(f"Packed crisp pixel atlas -> {dst} ({out.width}x{out.height})")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Clean AI pixel art into crisp game sprite sheets.")
    p.add_argument("src", type=Path)
    p.add_argument("dst", type=Path)
    p.add_argument("--cols", type=int, default=4)
    p.add_argument("--rows", type=int, default=3)
    p.add_argument("--cell", type=int, default=64)
    p.add_argument("--chroma", action="store_true", help="Strip #00FF00 chroma-key background")
    p.add_argument("--quantize", action="store_true", help="Lock colors to Starlight Citadel palette")
    p.add_argument("--pivot", choices=["bottom", "center"], default="bottom")
    p.add_argument("--backdrop", nargs=2, type=int, metavar=("W", "H"), help="Process as full backdrop")
    a = p.parse_args()

    if a.backdrop:
        process_backdrop(a.src, a.dst, a.backdrop[0], a.backdrop[1], a.quantize)
    else:
        process_sheet(a.src, a.dst, a.cols, a.rows, a.cell, a.chroma, a.quantize, a.pivot)
