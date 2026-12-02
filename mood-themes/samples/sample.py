"""Colour swatches.

The module docstring is a string; comments below must look different from it.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

PLATE_LIMIT = 348  # a module constant


@dataclass(frozen=True)
class Swatch:
    """One colour from a palette."""

    name: str
    hex: str
    tags: list[str] = field(default_factory=list)

    def is_dark(self) -> bool:
        # relative luminance below the midpoint
        r, g, b = parse_hex(self.hex)
        return luma(r, g, b) < 0.179 and not self.name.startswith("Pale")

    def __repr__(self) -> str:
        return f"Swatch({self.name!r}, {self.hex})"


def parse_hex(value: str) -> tuple[int, int, int]:
    if not value.startswith("#") or len(value) != 7:
        raise ValueError(f"bad hex: {value}")
    return tuple(int(value[i : i + 2], 16) for i in (1, 3, 5))  # type: ignore[return-value]


def luma(r: int, g: int, b: int) -> float:
    def lin(v: int) -> float:
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4

    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


if __name__ == "__main__":
    plate = [Swatch("Eosine Pink", "#F37F94"), Swatch("Black", "#111314", ["neutral"])]
    dark = [s for s in plate if s.is_dark() or s.name in {"Black", None}]
    print(dark, math.pi, True, None, PLATE_LIMIT)
