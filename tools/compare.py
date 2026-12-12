"""Compare a rendered screen against the reference screenshot, region by region.

Eyeballing two screenshots side by side hides small offsets. This crops the
same region out of both images, stacks them with a separator, and reports the
best alignment offset plus the mean absolute pixel difference for each region.

    python3 tools/compare.py --render /tmp/screen.png --out /tmp/compare.png

Both images are whole windows (1280x688): the reference's own title bar and the
one tools/screenshot.py draws for it. The regions below are in client-area
coordinates and are shifted down by the title bar when both images carry it
(--no-titlebar compares 1280x668 client areas instead).
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = ROOT / "docs" / "reference" / "sales-invoice-reference.jpg"

#: Windows title bar height in the reference capture, and in the render.
REFERENCE_TITLE_BAR = 20

#: name -> (left, top, right, bottom) in client-area coordinates.
REGIONS: dict[str, tuple[int, int, int, int]] = {
    "menubar": (0, 0, 1280, 18),
    "title": (400, 18, 880, 50),
    "header-fields": (740, 25, 1280, 80),
    "addresses": (60, 70, 330, 145),
    "totals": (290, 92, 1265, 155),
    "grid-header": (75, 195, 1270, 218),
    "grid-row": (75, 214, 1270, 250),
    "toolbar": (0, 25, 80, 470),
    "bottombar": (0, 560, 1280, 668),
    "titlebar": (0, -20, 1280, 0),
    "window": (0, -20, 1280, 668),
}


def _crop(image: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    return image.crop(box)


def _best_offset(
    left: Image.Image, right: Image.Image, search: int = 6
) -> tuple[int, int, float]:
    """Finds the (dx, dy) that lines the two crops up best, and its mean error."""
    best = (0, 0, float("inf"))
    width, height = left.size
    for dy in range(-search, search + 1):
        for dx in range(-search, search + 1):
            shifted = ImageChops.offset(right, dx, dy)
            box = (
                max(0, dx),
                max(0, dy),
                width - max(0, -dx),
                height - max(0, -dy),
            )
            if box[2] - box[0] < 8 or box[3] - box[1] < 8:
                continue
            diff = ImageChops.difference(left.crop(box), shifted.crop(box))
            mean = ImageStat.Stat(diff).mean[0]
            if mean < best[2]:
                best = (dx, dy, mean)
    return best


def main() -> None:
    """Builds the side-by-side sheet and prints per-region numbers."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", type=Path, required=True)
    parser.add_argument("--reference", type=Path, default=REFERENCE)
    parser.add_argument("--out", type=Path, default=Path("/tmp/compare.png"))
    parser.add_argument(
        "--no-titlebar",
        dest="titlebar",
        action="store_false",
        help="both images are client areas only (1280x668)",
    )
    args = parser.parse_args()

    shift = REFERENCE_TITLE_BAR if args.titlebar else 0
    reference = Image.open(args.reference).convert("RGB")
    render = Image.open(args.render).convert("RGB")

    rows: list[tuple[str, Image.Image, Image.Image, str]] = []
    print(f"{'region':<16}{'dx':>4}{'dy':>4}{'mean|diff|':>12}")
    for name, box in REGIONS.items():
        box = (box[0], box[1] + shift, box[2], box[3] + shift)
        left = _crop(reference, box)
        right = _crop(render, box)
        dx, dy, mean = _best_offset(left, right)
        print(f"{name:<16}{dx:>4}{dy:>4}{mean:>12.1f}")
        rows.append((name, left, right, f"{name}  offset {dx},{dy}  mean {mean:.1f}"))

    label_width = 90
    gutter = 6
    width = max(left.width for _, left, _, _ in rows) + label_width + 4
    height = sum(left.height + gutter + 12 for _, left, _, _ in rows) + gutter
    sheet = Image.new("RGB", (width, height), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    y = gutter
    for _, left, right, caption in rows:
        draw.text((4, y), caption.split("  ")[0], fill=(0, 0, 0))
        draw.text((4, y + 10), caption.split("  ", 1)[1], fill=(90, 90, 90))
        sheet.paste(left, (label_width, y))
        sheet.paste(right, (label_width, y + left.height + 2))
        draw.rectangle(
            [label_width - 1, y - 1, label_width + left.width, y + left.height * 2 + 2],
            outline=(200, 200, 200),
        )
        y += left.height * 2 + gutter + 12
    sheet.save(args.out)
    print(f"wrote {args.out}")


if __name__ == "__main__":
    main()
