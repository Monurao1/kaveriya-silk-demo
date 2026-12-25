"""Cut-outs for v3: trimmed women of one height, soft copies, accessory cut-outs in each look's colour."""
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = "public/assets/"
W = "magenta crimson teal emerald mustard violet ivory saffron navy rose".split()
H = 1100
meta = {}

for c in W:
    im = Image.open(f"{A}saree-hero-{c}-cut.webp").convert("RGBA")
    al = np.array(im)[..., 3]
    ys, xs = np.where(al > 40)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
    im.save(f"{A}w-{c}.webp", quality=84, method=6)
    al = np.array(im)[..., 3]
    head = np.where(al[: int(H * 0.07)] > 128)[1]
    meta[c] = {"r": round(im.width / H, 4), "hx": round(float(head.mean()) / im.width, 3)}
    small = im.resize((im.width // 3, H // 3))
    pad = Image.new("RGBA", small.size, (255, 255, 255, 0))
    pad.alpha_composite(small)
    pad.filter(ImageFilter.GaussianBlur(3.2)).save(f"{A}soft-{c}.webp", quality=70)


def cut(name):
    """white studio background to transparency, from the edges inwards only"""
    im = Image.open(f"{A}{name}.webp").convert("RGB").resize((600, 600), Image.LANCZOS)
    flood = im.copy()
    for p in [(0, 0), (599, 0), (0, 599), (599, 599), (300, 0), (300, 599), (0, 300), (599, 300)]:
        ImageDraw.floodfill(flood, p, (255, 0, 255), thresh=26)
    f = np.array(flood)
    bg = (f[..., 0] == 255) & (f[..., 1] == 0) & (f[..., 2] == 255)
    al = Image.fromarray(np.where(bg, 0, 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    out = im.convert("RGBA")
    out.putalpha(al)
    return out.crop(al.point(lambda v: 255 if v > 30 else 0).getbbox())


def recolour(im, hue, sat=1.0, val=1.0):
    """move the cloth colour, leave the gold alone"""
    a = np.array(im)
    hsv = np.array(Image.fromarray(a[..., :3]).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    gold = (h > 14) & (h < 38) & (v > 110)
    cloth = ~gold & (s > 90)
    # bangles are emerald, the blouse red: both are "cloth"
    h[cloth] = hue * 255 / 360
    s[cloth] = np.clip(s[cloth] * sat, 0, 255)
    v[cloth] = np.clip(v[cloth] * val, 0, 255)
    rgb = Image.fromarray(hsv.astype("uint8"), "HSV").convert("RGB")
    out = rgb.convert("RGBA")
    out.putalpha(im.getchannel("A"))
    return out


blouse, bangles = cut("acc-blouse-crimson"), cut("acc-bangles-emerald")
cut("acc-jhumka-gold").save(f"{A}p-jhumka.webp", quality=86)
cut("acc-kamarbandh-gold").save(f"{A}p-belt.webp", quality=86)
TONE = {"magenta": (332, 1, 1), "crimson": (355, 1, 1), "teal": (186, 1, 0.85), "emerald": (150, 1, 0.65),
        "mustard": (356, 1, 0.9), "violet": (268, 0.9, 0.85), "ivory": (40, 0.35, 1.45), "saffron": (20, 1, 1.15),
        "navy": (228, 1, 0.6), "rose": (348, 0.45, 1.3)}
for c, t in TONE.items():
    recolour(blouse, *t).save(f"{A}p-blouse-{c}.webp", quality=84)
    recolour(bangles, *t).save(f"{A}p-bangles-{c}.webp", quality=84)

json.dump(meta, open("src/women.json", "w"))
print(meta)
