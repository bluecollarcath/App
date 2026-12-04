"""Generate PNG app icons (a lever on a fulcrum lifting a coin)."""
from PIL import Image, ImageDraw
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "icons")
os.makedirs(OUT, exist_ok=True)
TOP, BOTTOM, GOLD = (11, 93, 70), (6, 58, 44), (231, 200, 115)


def make(size, name):
    img = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / size
        d.line([(0, y), (size, y)], fill=tuple(int(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)))
    s = size / 64
    d.line([(12 * s, 46 * s), (52 * s, 30 * s)], fill=GOLD, width=int(5 * s))
    d.polygon([(26 * s, 50 * s), (38 * s, 50 * s), (32 * s, 41 * s)], fill=GOLD)
    d.ellipse([39 * s, 15 * s, 53 * s, 29 * s], fill=GOLD)
    img.save(os.path.join(OUT, name))


make(192, "icon-192.png")
make(512, "icon-512.png")
make(180, "apple-touch-icon.png")
