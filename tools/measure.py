"""Measure label and icon positions in the reference and in a render.

Prints, per region, the horizontal ink runs (x ranges) and vertical ink runs
(y ranges) so the two images can be compared label by label instead of by eye.

    python tools/measure.py --render /tmp/screen.png
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = ROOT / "docs" / "reference" / "sales-invoice-reference.jpg"
TITLE_BAR = 20


def ink(image: Image.Image, box: tuple[int, int, int, int], threshold: int = 150) -> Image.Image:
    """A 1-bit mask of the dark pixels inside `box`."""
    return image.crop(box).convert("L").point(lambda value: 255 if value < threshold else 0)


def runs(flags: list[bool], gap: int = 2) -> list[tuple[int, int]]:
    """Groups consecutive true flags into ranges, merging gaps <= `gap`."""
    out: list[tuple[int, int]] = []
    start: int | None = None
    last = -10
    for index, flag in enumerate(flags):
        if flag:
            if start is None:
                start = index
            elif index - last > gap:
                out.append((start, last))
                start = index
            last = index
    if start is not None:
        out.append((start, last))
    return out


def column_runs(image: Image.Image, box: tuple[int, int, int, int], gap: int = 3) -> list[tuple[int, int]]:
    """x ranges that contain ink inside `box`, in absolute coordinates."""
    mask = ink(image, box)
    width, height = mask.size
    pixels = mask.load()
    flags = [any(pixels[x, y] for y in range(height)) for x in range(width)]
    return [(box[0] + start, box[0] + end) for start, end in runs(flags, gap)]


def row_runs(image: Image.Image, box: tuple[int, int, int, int], gap: int = 1) -> list[tuple[int, int]]:
    """y ranges that contain ink inside `box`, in absolute coordinates."""
    mask = ink(image, box)
    width, height = mask.size
    pixels = mask.load()
    flags = [any(pixels[x, y] for x in range(width)) for y in range(height)]
    return [(box[1] + start, box[1] + end) for start, end in runs(flags, gap)]


def ink_box(image: Image.Image, box: tuple[int, int, int, int]) -> tuple[int, int, int, int, int]:
    """Bounding box of the ink inside `box`, plus the ink pixel count."""
    mask = ink(image, box)
    bbox = mask.getbbox()
    count = sum(1 for value in mask.getdata() if value)
    if bbox is None:
        return (0, 0, 0, 0, 0)
    return (box[0] + bbox[0], box[1] + bbox[1], box[0] + bbox[2], box[1] + bbox[3], count)


def main() -> None:
    """Prints the measurement tables."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", type=Path, required=True)
    args = parser.parse_args()

    reference = Image.open(REFERENCE).convert("RGB")
    reference = reference.crop((0, TITLE_BAR, reference.width, reference.height))
    render = Image.open(args.render).convert("RGB")

    print("== addresses block: ink column runs (x ranges)")
    for name, image in (("ref", reference), ("mine", render)):
        print(f"  {name:5s} caption/headers y60..78 :", column_runs(image, (70, 60, 300, 78)))
        print(f"  {name:5s} header row      y78..96 :", column_runs(image, (70, 78, 300, 96)))
        print(f"  {name:5s} data row        y96..114:", column_runs(image, (70, 96, 300, 114)))
        print(f"  {name:5s} row y ranges   x80..290 :", row_runs(image, (80, 55, 290, 140)))

    print("== totals block: ink column runs")
    for name, image in (("ref", reference), ("mine", render)):
        print(f"  {name:5s} header labels y99..120 :", column_runs(image, (690, 99, 1265, 120)))
        print(f"  {name:5s} values        y120..143:", column_runs(image, (690, 120, 1265, 143)))
        print(f"  {name:5s} row y ranges  x700..1260:", row_runs(image, (700, 95, 1260, 150)))

    print("== header fields row")
    for name, image in (("ref", reference), ("mine", render)):
        print(f"  {name:5s} y44..66 x740..1270:", column_runs(image, (740, 44, 1270, 66), gap=4))

    print("== toolbar icons: ink bounding box per item (x 18..62)")
    for index in range(14):
        band = (40 + index * 31, 40 + index * 31 + 22)
        ref_box = ink_box(reference, (18, band[0], 62, band[1]))
        my_box = ink_box(render, (18, band[0], 62, band[1]))
        print(
            f"  item {index + 1:2d} y{band[0]:3d}..{band[1]:3d}"
            f"  ref x{ref_box[0]:3d}..{ref_box[2]:3d} y{ref_box[1]:3d}..{ref_box[3]:3d} ink {ref_box[4]:3d}"
            f"  | mine x{my_box[0]:3d}..{my_box[2]:3d} y{my_box[1]:3d}..{my_box[3]:3d} ink {my_box[4]:3d}"
        )


if __name__ == "__main__":
    main()
