"""Create illustrative waterfront compositions from the supplied keynote slides."""

from pathlib import Path
import math
import random

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
import yaml

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs" / "assets"
OUT = ASSETS / "world"
OUT.mkdir(exist_ok=True)

# Only the illustration portions of the supplied slides: no slide text.
SOURCES = {
    "sunset": ("1-title.png", (0, 0, 518, 525)),
    "desk": ("2-CTA.png", (586, 0, 939, 525)),
    "brief": ("4-brief.png", (0, 0, 352, 525)),
    "night": ("13-end.png", (0, 0, 525, 525)),
}
LOOKS = [
    ("sunset", 0), ("desk", 1), ("sunset", 2), ("brief", 3),
    ("desk", 4), ("sunset", 5), ("night", 6), ("night", 7),
    ("desk", 8), ("night", 9), ("sunset", 10), ("night", 11),
    ("night", 12),
]
scenes = yaml.safe_load((ROOT / "theme" / "scenes.yml").read_text(encoding="utf-8"))


def make(scene, source, variant):
    rng = random.Random(9381 + variant)
    width, height = 1600, 1000
    filename, crop = SOURCES[source]
    original = Image.open(ASSETS / filename).convert("RGB").crop(crop)
    base = ImageOps.fit(original, (width, height), method=Image.Resampling.LANCZOS,
                        centering=(0.45 + variant % 3 * 0.05, 0.48))
    base = ImageEnhance.Color(base).enhance(1.13)
    base = ImageEnhance.Contrast(base).enhance(1.08).convert("RGBA")

    # Transparent light passes are composited over photographic detail.
    haze = Image.new("RGBA", (width, height))
    hd = ImageDraw.Draw(haze)
    for i in range(7):
        x = rng.randint(480, 1550)
        y = rng.randint(100, 860)
        radius = rng.randint(130, 300)
        colour = (51, 210, 192, 24) if variant in (6, 7, 8, 10, 11, 12) and i % 2 else (255, 158, 53, 26)
        hd.ellipse((x-radius, y-radius, x+radius, y+radius), fill=colour)
    haze = haze.filter(ImageFilter.GaussianBlur(80))
    base = Image.alpha_composite(base, haze)

    light = Image.new("RGBA", (width, height))
    draw = ImageDraw.Draw(light)
    mint = variant in (6, 7, 8, 10, 11, 12)
    colors = [(255, 193, 104, 115), (255, 223, 156, 95), (126, 238, 210, 90)]
    for strand in range(3 + variant % 4):
        pts = []
        for x in range(80, width + 10, 8):
            phase = variant * .7 + strand * .8
            y = height * (.53 + strand * .04) + math.sin(x / 175 + phase) * (18 + variant % 5 * 9)
            y += math.sin(x / 380 + strand) * 55
            pts.append((x, int(y)))
        draw.line(pts, fill=colors[(strand + int(mint)) % len(colors)], width=2)
    for _ in range(180):
        x, y = rng.randrange(width), rng.randrange(height)
        r = rng.choice([1, 1, 1, 2, 3])
        draw.ellipse((x-r, y-r, x+r, y+r), fill=(255, 216, 154, rng.randint(35, 155)))
    glow = light.filter(ImageFilter.GaussianBlur(12))
    base = Image.alpha_composite(base, glow)
    base = Image.alpha_composite(base, light).convert("RGB")
    base.save(OUT / f"{scene['id']}.webp", "WEBP", quality=86, method=5)
    mobile = ImageOps.fit(base, (800, 1000), method=Image.Resampling.LANCZOS, centering=(.65, .5))
    mobile.save(OUT / f"{scene['id']}-mobile.webp", "WEBP", quality=82, method=5)


if len(scenes) != len(LOOKS):
    raise ValueError("Provide one artwork composition per scene.")
for scene, (source, variant) in zip(scenes, LOOKS):
    make(scene, source, variant)
