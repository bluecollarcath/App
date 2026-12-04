"""Generate every Ridges logo file from the two brand sources in assets/brand/.

- emblem-source.jpg  (1024x1024 gold coin on green) -> app icons, favicon, splash, transparent emblem
- wordmark-source.jpg ("Ridge$" on white)           -> transparent wordmark (with and without tagline)

Run: python3 scripts/gen_icons.py   (needs Pillow + numpy), then `npm run native:assets` for iOS/Android.
"""
import os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(__file__)
BRAND = os.path.join(HERE, "..", "assets", "brand")
ASSETS = os.path.join(HERE, "..", "assets")
PUBLIC = os.path.join(HERE, "..", "public")
ICONS = os.path.join(PUBLIC, "icons")
os.makedirs(ICONS, exist_ok=True)

# Coin position in emblem-source.jpg (measured): center and radius in pixels.
COIN_CX, COIN_CY, COIN_R = 513, 511, 352
# Wordmark: rows 0..TAGLINE_TOP hold "Ridge$"; the tagline sits below.
TAGLINE_TOP = 516


def white_to_alpha(img):
    """GIMP-style colour-to-alpha against white: keeps anti-aliased edges clean on any background."""
    a = np.asarray(img.convert("RGB")).astype(float) / 255
    alpha = np.clip((1 - a).max(axis=2), 0, 1)
    alpha[alpha < 0.04] = 0  # JPEG noise around the letters
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None])) / safe, 0, 1)
    out = np.dstack([rgb, alpha]) * 255
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def trim(img, pad=8):
    box = img.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    l, t, r, b = box
    return img.crop((max(l - pad, 0), max(t - pad, 0), min(r + pad, img.width), min(b + pad, img.height)))


def coin(size):
    """The coin alone on transparency, size x size."""
    src = Image.open(os.path.join(BRAND, "emblem-source.jpg")).convert("RGBA")
    S = 4 * COIN_R  # supersampled anti-aliased circular mask
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, S - 1, S - 1], fill=255)
    mask = mask.resize((2 * COIN_R, 2 * COIN_R), Image.LANCZOS)
    c = src.crop((COIN_CX - COIN_R, COIN_CY - COIN_R, COIN_CX + COIN_R, COIN_CY + COIN_R))
    c.putalpha(mask)
    return c.resize((size, size), Image.LANCZOS)


def square(size):
    """The full emblem artwork (coin on green), opaque."""
    return Image.open(os.path.join(BRAND, "emblem-source.jpg")).convert("RGB").resize((size, size), Image.LANCZOS)


def on_green(size, coin_fraction):
    """Coin centred on the emblem's green, the coin taking coin_fraction of the width."""
    src = Image.open(os.path.join(BRAND, "emblem-source.jpg")).convert("RGB")
    bg = Image.new("RGB", (size, size), src.getpixel((40, 512)))
    if not coin_fraction:
        return bg
    c = coin(int(size * coin_fraction))
    bg.paste(c, ((size - c.width) // 2, (size - c.height) // 2), c)
    return bg


# Web: home-screen / PWA icons and favicon
square(512).save(os.path.join(ICONS, "icon-512.png"))
square(192).save(os.path.join(ICONS, "icon-192.png"))
square(180).save(os.path.join(ICONS, "apple-touch-icon.png"))
square(64).save(os.path.join(PUBLIC, "favicon.png"))

# Web: transparent emblem and wordmarks used inside the app
os.makedirs(os.path.join(PUBLIC, "brand"), exist_ok=True)
coin(256).save(os.path.join(PUBLIC, "brand", "emblem.png"))
word = white_to_alpha(Image.open(os.path.join(BRAND, "wordmark-source.jpg")))
def fit(img, width=800):
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


full = fit(trim(word))
full.save(os.path.join(PUBLIC, "brand", "wordmark.png"))
compact = fit(trim(word.crop((0, 0, word.width, TAGLINE_TOP))))
compact.save(os.path.join(PUBLIC, "brand", "wordmark-compact.png"))

# Native (npm run native:assets reads these)
square(1024).save(os.path.join(ASSETS, "icon-only.png"))  # opaque: the App Store rejects transparency
fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
c = coin(600)  # inside Android's adaptive-icon safe zone
fg.paste(c, (212, 212), c)
fg.save(os.path.join(ASSETS, "icon-foreground.png"))
on_green(1024, 0).save(os.path.join(ASSETS, "icon-background.png"))
on_green(2732, 0.3).save(os.path.join(ASSETS, "splash.png"))
on_green(2732, 0.3).save(os.path.join(ASSETS, "splash-dark.png"))
print("done")
