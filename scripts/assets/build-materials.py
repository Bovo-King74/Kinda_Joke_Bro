"""Regenerate the Oikia material atlas. Optional authoring dependency: Pillow."""

from pathlib import Path
import math
import random
from PIL import Image, ImageDraw, ImageFilter, ImageOps

# 14 seamless world floor tiles, hand-authored profiles. All dimensions divide the repeat.
profiles = [
    ("ingresso", "cotto", "#a76443", "#b87952", "#754833"),
    ("scale", "pietra", "#a09279", "#b3a58b", "#706859"),
    ("salotto", "cotto", "#ac794e", "#c28d60", "#855e43"),
    ("cucina", "maiolica", "#baa98e", "#cdbfa7", "#968b76"),
    ("corridoio", "cotto", "#a9785e", "#b68a6e", "#855f4c"),
    ("piacere", "legno", "#765845", "#967257", "#553c31"),
    ("bagno1", "ceramica", "#69968d", "#80aaa0", "#56796e"),
    ("bagno2", "mosaico", "#baa887", "#cdbb96", "#97856d"),
    ("bagno3", "pietra", "#536b63", "#647d70", "#3e524d"),
    ("bagno4", "ceramica", "#879eae", "#9ab2c0", "#6c8593"),
    ("magazzino", "pietra", "#887d6c", "#9a8e78", "#6b655a"),
    ("notte", "legno", "#a57855", "#b78d68", "#825f49"),
    ("camera1", "legno", "#b18b66", "#bd9a75", "#957251"),
    ("camera2", "legno", "#986e4e", "#ab805f", "#785a46"),
]
atlas = Image.new("RGB", (96 * 7, 64 * 2))
for i, (name, typ, b, light, dark) in enumerate(profiles):
    rng = random.Random(i + 4)
    tile = Image.new("RGB", (96, 64), b)
    d = ImageDraw.Draw(tile)

    def rgbmix(color, other, f):
        c = bytes.fromhex(color[1:])
        o = bytes.fromhex(other[1:])
        return tuple(round(x * (1 - f) + y * f) for x, y in zip(c, o))

    if typ in ["legno", "pietra", "cotto"]:
        h = 16 if typ == "legno" else 32
        w = 96 if typ == "legno" else 48
        for row, y in enumerate(range(0, 64, h)):
            dx = [0, w // 2, w // 4, 3 * w // 4][row]
            for x in range(-w + dx, 96, w):
                tone = rgbmix(b, light, rng.uniform(0.08, 0.6))
                d.rectangle((x, y, x + w - 1, y + h - 1), fill=tone)
                d.line((x, y + h - 1, x + w - 1, y + h - 1), fill=dark)
                d.line((x, y, x, y + h - 1), fill=dark)
                d.line((x + 1, y, x + w - 1, y), fill=rgbmix(b, light, 0.8))
                if typ == "legno":
                    for _ in range(4):
                        gx = x + rng.randrange(4, w - 12)
                        gy = y + rng.randrange(3, h - 2)
                        d.line(
                            (gx, gy, gx + 7, gy, gx + 11, gy - 1),
                            fill=rgbmix(b, dark, 0.3),
                        )
                else:
                    for _ in range(12):
                        gx = x + rng.randrange(2, w - 2)
                        gy = y + rng.randrange(2, h - 2)
                        d.point((gx, gy), fill=rgbmix(b, dark, 0.2))
    elif typ == "maiolica":
        for row in range(-1, 5):
            for col in range(-2, 5):
                x = col * 48 + (row % 2) * 24
                y = row * 16
                tone = rgbmix(b, light, rng.uniform(0.25, 0.85))
                d.polygon(
                    [(x, y - 16), (x + 24, y), (x, y + 16), (x - 24, y)],
                    fill=tone,
                    outline=dark,
                )
                if (row + col) % 3 == 0:
                    d.polygon(
                        [(x, y - 3), (x + 4, y), (x, y + 3), (x - 4, y)], fill="#707f84"
                    )
                    d.point((x, y), fill=light)
    else:
        step = 16 if typ == "mosaico" else 32
        for y in range(0, 64, step):
            for x in range(0, 96, step):
                d.rectangle(
                    (x, y, x + step - 1, y + step - 1),
                    fill=rgbmix(b, light, rng.uniform(0.1, 0.5)),
                )
                d.line((x, y + step - 1, x + step - 1, y + step - 1), fill=dark)
                d.line((x, y, x, y + step - 1), fill=dark)
                d.line((x + 1, y, x + step - 1, y), fill=light)
                if typ == "mosaico" and (x // step + y // step) % 2 == 0:
                    d.polygon(
                        [
                            (x + 8, y + 4),
                            (x + 11, y + 8),
                            (x + 8, y + 12),
                            (x + 5, y + 8),
                        ],
                        fill=rgbmix(b, dark, 0.35),
                    )
    # Fine pigment and broad patches of wear are sampled from actual empty
    # floor in the Oikia illustrations. Keep authored tile edges intact.
    source = (
        "camera2" if typ == "legno" else "bagno3" if name == "bagno3" else "ingresso"
    )
    rect = {
        "camera2": (103, 64, 120, 125),
        "bagno3": (420, 215, 493, 263),
        "ingresso": (144, 228, 203, 280),
    }[source]
    source_path = (
        Path(__file__).resolve().parents[2] / "public/assets/rooms" / (source + ".png")
    )
    with Image.open(source_path) as concept:
        grain = (
            concept.convert("L").resize((640, 360), Image.Resampling.LANCZOS).crop(rect)
        )
    if typ == "legno":
        grain = grain.transpose(Image.Transpose.ROTATE_90)
    grain = ImageOps.autocontrast(grain).resize((96, 64), Image.Resampling.BICUBIC)
    broad = grain.filter(ImageFilter.GaussianBlur(2.4))
    for y in range(64):
        for x in range(96):
            # Fade the sample to zero at repeat boundaries.
            falloff = min(1, x / 8, (95 - x) / 8, y / 8, (63 - y) / 8)
            pigment = (grain.getpixel((x, y)) - broad.getpixel((x, y))) * 0.21
            variation = math.sin(2 * math.pi * (x / 96 + y / 64)) * 2 + rng.uniform(
                -2.2, 2.2
            )
            offset = round(
                (pigment + (broad.getpixel((x, y)) - 128) * 0.10) * falloff + variation
            )
            tile.putpixel(
                (x, y),
                tuple(max(0, min(255, c + offset)) for c in tile.getpixel((x, y))),
            )
    atlas.paste(tile, ((i % 7) * 96, (i // 7) * 64))
atlas.save(Path(__file__).resolve().parents[2] / "public/assets/world/materials.png")
