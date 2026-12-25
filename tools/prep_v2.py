"""The ten v2 photos: clean the corner sparkle, cut out the models, whiten the accessory backdrops.
usage: python prep_v2.py <folder with 9.webp..18.webp> <site folder>"""
import sys, os
import numpy as np, cv2
from PIL import Image

src, root = sys.argv[1], sys.argv[2]
out = os.path.join(root, "public", "assets")
MODELS = {13: "rose", 14: "navy", 15: "saffron", 16: "ivory", 17: "violet", 18: "mustard"}
ACC = {9: "acc-kamarbandh-gold", 10: "acc-bangles-emerald", 11: "acc-jhumka-gold", 12: "acc-blouse-crimson"}
load = lambda n: np.array(Image.open(os.path.join(src, f"{n}.webp")).convert("RGB"))

def star_alpha():
    """Alpha map of the sparkle, measured on the flat teal backdrop (25.webp)."""
    a = np.array(Image.open(os.path.join(src, "14.webp")).convert("RGB")).astype(np.float32)
    c = a[1780:2000, 1290:1500]
    g = cv2.cvtColor(c, cv2.COLOR_RGB2GRAY)
    yy, xx = np.mgrid[0:220, 0:210]
    # fit the backdrop as a plane from a frame around the mark
    ring = (np.abs(xx - 112) > 62) | (np.abs(yy - 122) > 62)
    A = np.stack([xx[ring], yy[ring], np.ones(ring.sum())], 1)
    bg = np.zeros_like(c)
    for k in range(3):
        co = np.linalg.lstsq(A, c[..., k][ring], rcond=None)[0]
        bg[..., k] = co[0]*xx + co[1]*yy + co[2]
    al = ((c - bg) / (255 - bg)).mean(2)
    m = (al > .12).astype(np.uint8)
    n, lbl, st, _ = cv2.connectedComponentsWithStats(m)
    i = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
    x, y, w, h = st[i, :4]
    keep = cv2.dilate((lbl == i).astype(np.uint8), np.ones((7, 7), np.uint8))
    al = np.clip(al * keep, 0, .9)
    return al[y-4:y+h+4, x-4:x+w+4]

def clean(a):
    h, w = a.shape[:2]
    x0, y0 = w - 260, h - 260
    g = cv2.cvtColor(a[y0:, x0:], cv2.COLOR_RGB2GRAY).astype(np.float32)
    hp = g - cv2.GaussianBlur(g, (0, 0), 25)
    best = None
    for s in np.linspace(.7, 1.25, 56):
        t = cv2.resize(STAR, None, fx=s, fy=s)
        th = cv2.copyMakeBorder(t, 20, 20, 20, 20, cv2.BORDER_CONSTANT)
        thp = (th - cv2.GaussianBlur(th, (0, 0), 25)).astype(np.float32)[20:-20, 20:-20]
        r = cv2.matchTemplate(hp, thp, cv2.TM_CCOEFF_NORMED)
        _, v, _, loc = cv2.minMaxLoc(r)
        if best is None or v > best[0]: best = (v, loc, t)
    v, (lx, ly), t = best
    th, tw = t.shape
    px, py = x0 + lx, y0 + ly
    roi = a[py:py+th, px:px+tw].astype(np.float32)
    al = np.clip(t, 0, .9)[..., None]
    fix = np.clip((roi - al*255) / (1 - al), 0, 255)
    # level the recovered area with the pixels around it (per channel)
    core = (t > .25).astype(np.uint8)
    ring = (cv2.dilate(core, np.ones((27, 27), np.uint8)) > 0) & (cv2.dilate(core, np.ones((9, 9), np.uint8)) == 0)
    soft = cv2.GaussianBlur(np.clip(t / max(t.max(), 1e-3) * 1.8, 0, 1), (0, 0), 1.5)[..., None]
    off = np.median(fix[ring], axis=0) - np.median(fix[core > 0], axis=0)
    fix = np.clip(fix + off * soft, 0, 255).astype(np.uint8)
    band = cv2.morphologyEx(core, cv2.MORPH_GRADIENT, np.ones((7, 7), np.uint8))
    fix = cv2.inpaint(fix, band * 255, 3, cv2.INPAINT_TELEA)
    a[py:py+th, px:px+tw] = fix
    print("  mark", px + tw//2, py + th//2, "score", round(float(v), 2))
    return a

def cutout(a):
    h, w = a.shape[:2]
    s = 0.5
    sm = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(sm, cv2.COLOR_RGB2LAB).astype(np.float32)
    H, W = lab.shape[:2]
    # backdrop model: per row, interpolate between the left and right margins
    L = np.median(lab[:, 0:int(W*.14)], axis=1); R = np.median(lab[:, int(W*.86):], axis=1)
    t = np.linspace(0, 1, W)[None, :, None]
    bg = L[:, None, :]*(1-t) + R[:, None, :]*t
    diff = np.sqrt((((lab - bg) * np.array([0.6, 1.4, 1.4]))**2).sum(2))
    mask = np.full((H, W), cv2.GC_PR_BGD, np.uint8)
    mask[diff > 16] = cv2.GC_PR_FGD
    mask[:, :int(W*.24)] = cv2.GC_BGD; mask[:, int(W*.84):] = cv2.GC_BGD
    mask[:int(H*.05)] = cv2.GC_BGD; mask[int(H*.975):] = cv2.GC_BGD
    # sure foreground: torso and skirt core
    poly = np.array([[.45,.27],[.55,.27],[.62,.45],[.55,.60],[.52,.88],[.41,.88],[.40,.55],[.42,.35]]) * [W, H]
    cv2.fillPoly(mask, [poly.astype(np.int32)], cv2.GC_FGD)
    bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(cv2.cvtColor(sm, cv2.COLOR_RGB2BGR), mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    fg = np.isin(mask, [cv2.GC_FGD, cv2.GC_PR_FGD]).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lbl, st, _ = cv2.connectedComponentsWithStats(fg)
    fg = (lbl == 1 + st[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    al = cv2.resize(fg.astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)
    al = cv2.GaussianBlur(al, (0, 0), 1.6)
    al = np.clip((al - .35) / .5, 0, 1)
    return np.dstack([a, (al*255).astype(np.uint8)])

# patches of studio floor that GrabCut kept, traced by hand (image pixels)
PATCHES = {"navy": [
    [(1097,1500),(1123,1590),(1300,1590),(1300,1800),(1196,1797),(1140,1685),(1126,1600)],
    [(815,1692),(878,1686),(892,1775),(822,1775)],
]}
STAR = star_alpha()
for n, c in MODELS.items():
    a = clean(load(n))
    name = "saree-hero-" + c
    Image.fromarray(a).save(os.path.join(out, name + ".png"))
    Image.fromarray(a).save(os.path.join(out, name + ".webp"), quality=90)
    cut = cutout(a)
    for poly in PATCHES.get(c, []):
        hole = np.zeros(cut.shape[:2], np.uint8)
        cv2.fillPoly(hole, [np.array(poly, np.int32)], 255)
        cut[..., 3] = np.minimum(cut[..., 3], 255 - cv2.GaussianBlur(hole, (0, 0), 1.2))
    Image.fromarray(cut, "RGBA").save(os.path.join(out, name + "-cut.webp"), quality=90, method=6)
    print("ok", name)

for n, name in ACC.items():
    a = load(n)
    h, w = a.shape[:2]
    m = np.zeros((h, w), np.uint8); m[int(h*.91):int(h*.975), int(w*.91):int(w*.975)] = 255
    a = cv2.inpaint(a, m, 9, cv2.INPAINT_TELEA)
    Image.fromarray(a).save(os.path.join(out, name + ".png"))
    # flatten the studio backdrop to pure white so `mix-blend-mode: multiply` drops it onto any ivory card
    f = a.astype(np.float32)
    edge = int(w*.07)
    L = np.median(f[:, :edge], axis=1); R = np.median(f[:, -edge:], axis=1)
    t = np.linspace(0, 1, w)[None, :, None]
    bg = L[:, None, :]*(1-t) + R[:, None, :]*t
    bg = cv2.GaussianBlur(bg, (0, 0), 30)
    flat = np.clip(f / (bg - 7) * 255, 0, 255).astype(np.uint8)
    # crop to the object with a little air around it
    ys, xs = np.where(cv2.morphologyEx((flat.min(2) < 222).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)))
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    side = int(max(x1-x0, y1-y0) * 1.1)
    cx, cy = (x0+x1)//2, (y0+y1)//2
    canvas = np.full((side, side, 3), 255, np.uint8)
    sx, sy = cx - side//2, cy - side//2
    part = flat[max(sy,0):sy+side, max(sx,0):sx+side]
    canvas[max(-sy,0):max(-sy,0)+part.shape[0], max(-sx,0):max(-sx,0)+part.shape[1]] = part
    # fade the outer rim to white so a soft shadow never ends in a hard edge
    d = np.minimum.outer(np.minimum(np.arange(side), side-1-np.arange(side)), np.minimum(np.arange(side), side-1-np.arange(side)))
    keep = np.clip((d - side*.01) / (side*.09), 0, 1)[..., None]
    canvas = (255 - (255 - canvas.astype(np.float32)) * keep).astype(np.uint8)
    # the backdrop's faintest grain goes to pure white
    canvas = np.clip(canvas.astype(np.float32) * (255/250), 0, 255).astype(np.uint8)
    Image.fromarray(canvas).resize((800, 800), Image.LANCZOS).save(os.path.join(out, name + ".webp"), quality=92)
    print("ok", name)
