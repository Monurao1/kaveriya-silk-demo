"""Shrink the web copies to the size they are shown at. Safe to run again. usage: python optimise.py <site folder>"""
import sys, os, glob
from PIL import Image

out = os.path.join(sys.argv[1], "public", "assets")
# longest side in pixels; zari textures and the square accessory shots are already small
LIMIT = {"saree-rail-flat": (2000, 80), "saree-bridal-temple": (1500, 78), "saree-flatlay-pieces": (800, 80), "saree-loom-customizer": (1100, 78)}
for f in glob.glob(os.path.join(out, "saree-*.webp")):
    name = os.path.basename(f)[:-5]
    side, q = LIMIT.get(name, (1280, 80))
    png = os.path.join(out, name + ".png")
    src = png if os.path.exists(png) else f  # cutouts have no png master
    im = Image.open(src)
    if src == f and max(im.size) <= side:
        continue
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(f, quality=q, method=6)

# small copies for the turning ribbon, so its panels fill at once even on a slow line
for c in "magenta mustard teal ivory crimson navy saffron violet emerald rose".split():
    im = Image.open(os.path.join(out, f"saree-hero-{c}.png")).convert("RGB")
    im.thumbnail((640, 640), Image.LANCZOS)
    im.save(os.path.join(out, f"ring-{c}.webp"), quality=76, method=6)
