"""Print the landmark positions of a screen render and of the reference.

The layout is measured, not eyeballed: the grid panel edges, the toolbar
border, the header band and the strip boundaries are all hard edges that can be
found by scanning for the darkest run along a line.

    python3 tools/landmarks.py --render /tmp/screen.png
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = ROOT / "docs" / "reference" / "sales-invoice-reference.jpg"
TITLE_BAR = 20


def _luma(pixel: tuple[int, int, int]) -> float:
    return (pixel[0] + pixel[1] + pixel[2]) / 3


def vertical_edges(image: Image.Image, y: int, threshold: float = 200) -> list[int]:
    """x positions along row `y` whose pixel is a dark edge."""
    pixels = image.load()
    width = image.width
    return [x for x in range(width) if _luma(pixels[x, y]) < threshold]


def horizontal_edges(image: Image.Image, x: int, threshold: float = 200) -> list[int]:
    """y positions along column `x` whose pixel is a dark edge."""
    pixels = image.load()
    return [y for y in range(image.height) if _luma(pixels[x, y]) < threshold]


def _runs(values: list[int]) -> list[tuple[int, int]]:
    if not values:
        return []
    runs = [(values[0], values[0])]
    for value in values[1:]:
        start, end = runs[-1]
        if value - end <= 1:
            runs[-1] = (start, value)
        else:
            runs.append((value, value))
    return runs


def report(name: str, image: Image.Image) -> None:
    """Prints the landmark runs of one image."""
    print(f"== {name} {image.size}")
    print("  vertical edges at y=400:", _runs(vertical_edges(image, 400))[:12])
    print("  vertical edges at y=40 :", _runs(vertical_edges(image, 40))[:12])
    print("  horizontal edges at x=700:", _runs(horizontal_edges(image, 700))[:24])
    print("  horizontal edges at x=30 :", _runs(horizontal_edges(image, 30))[:20])


def main() -> None:
    """Reports landmarks for the reference and the render."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", type=Path, required=True)
    parser.add_argument("--reference", type=Path, default=REFERENCE)
    args = parser.parse_args()

    reference = Image.open(args.reference).convert("RGB")
    reference = reference.crop((0, TITLE_BAR, reference.width, reference.height))
    report("reference (client area)", reference)
    report("render", Image.open(args.render).convert("RGB"))


if __name__ == "__main__":
    main()
