"""Generate the Ridges app icons: a gold coin with a reeded (ridged) edge on emerald."""
from PIL import Image, ImageDraw
import math, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "public")
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)
TOP, BOTTOM = (11, 93, 70), (6, 58, 44)
GOLD, GOLD_DARK, GOLD_LIGHT = (231, 200, 115), (184, 138, 42), (247, 226, 160)
RIDGES = 60


def geometry(s):
    """All shapes in a 64-unit design space, scaled by s."""
    c = 32 * s
    return c, 22 * s, 18.5 * s, 15.5 * s  # center, outer radius, ridge inner radius, face radius


def make_png(size, name):
    scale = 4  # supersample for smooth edges
    S = size * scale
    s = S / 64
    img = Image.new("RGB", (S, S))
    d = ImageDraw.Draw(img)
    for y in range(S):
        t = y / S
        d.line([(0, y), (S, y)], fill=tuple(int(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3)))
    c, ro, ri, rf = geometry(s)
    d.ellipse([c - ro, c - ro, c + ro, c + ro], fill=GOLD)
    for k in range(RIDGES):
        a = 2 * math.pi * k / RIDGES
        d.line([(c + ri * math.cos(a), c + ri * math.sin(a)), (c + ro * math.cos(a), c + ro * math.sin(a))],
               fill=GOLD_DARK, width=max(1, int(0.9 * s)))
    d.ellipse([c - rf, c - rf, c + rf, c + rf], fill=GOLD, outline=GOLD_DARK, width=max(1, int(1.2 * s)))
    # rising chevron on the face
    w = max(1, int(3.2 * s))
    d.line([(c - 8 * s, c + 5 * s), (c, c - 4 * s), (c + 8 * s, c + 5 * s)], fill=BOTTOM, width=w, joint="curve")
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name))


def make_svg():
    ticks = []
    for k in range(RIDGES):
        a = 2 * math.pi * k / RIDGES
        ticks.append(f'<line x1="{32 + 18.5 * math.cos(a):.2f}" y1="{32 + 18.5 * math.sin(a):.2f}" '
                     f'x2="{32 + 22 * math.cos(a):.2f}" y2="{32 + 22 * math.sin(a):.2f}"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b5d46"/><stop offset="1" stop-color="#063a2c"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#g)"/><circle cx="32" cy="32" r="22" fill="#e7c873"/><g stroke="#b88a2a" stroke-width="0.9">{"".join(ticks)}</g><circle cx="32" cy="32" r="15.5" fill="#e7c873" stroke="#b88a2a" stroke-width="1.2"/><path d="M24 37 L32 28 L40 37" fill="none" stroke="#063a2c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
'''
    open(os.path.join(ROOT, "favicon.svg"), "w").write(svg)


make_png(192, "icon-192.png")
make_png(512, "icon-512.png")
make_png(180, "apple-touch-icon.png")
make_svg()
