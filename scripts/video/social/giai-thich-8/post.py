#!/usr/bin/env python3
"""Hậu kỳ Video 8: nền từng cảnh, tuyết, hơi thở, hơi nước, quầng sáng, nhãn, phụ đề đặt thấp.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, timeline as tl, fx, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap
T, DUR, C = tl.T, tl.DUR, tl.C
SUB_BOTTOM, LINE, SIZE = 1460, 86, 70
SNOW = ("hook", "jaw", "side", "tonight", "power", "glow")

def light(path, t, under=True):
    s = tl.state(t); name = s["name"]; warm = s["warm"] if name in ("power", "glow") else 0.0
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32)
    bright = Image.fromarray(np.clip((fg - 120) * 1.4, 0, 255).astype(np.uint8))
    bl = .42 if name in ("pec", "heat", "chest", "back") else 1.0 - .6 * warm
    fg2 = np.minimum(fg * 1.02 + (blur(bright, 8, 2) * .30 + blur(bright, 28, 4) * .22 + blur(bright, 90, 8) * .18) * bl, 255)
    back = fx.bg(fx.LOOK_PAL[name])
    if name in SNOW:
        back = fx.forest(back, s["cam"]["az"])
        if warm > 0:
            back = back * (1 - warm) + fx.bg("warm") * warm
    if name == "quiet":
        k = tl.contraction(t, 1.5)
        back = back + np.exp(-(((np.arange(W) - 540) / 460) ** 2))[None, :, None] \
            * np.exp(-(((np.arange(H) - 900) / 560) ** 2))[:, None, None] * np.array((54, 18, 2), np.float32) * k
    if name in ("power", "glow") and warm > 0:        # quầng ấm quanh người
        halo = blur(Image.fromarray(np.clip(fg * 1.3, 0, 255).astype(np.uint8)), 70, 8)
        back = back + halo.mean(-1, keepdims=True) * np.array((.75, .32, .08), np.float32) * warm
    back = Image.fromarray(np.clip(back, 0, 255).astype(np.uint8))
    if name in SNOW: fx.snow(back, t, 1 - .85 * warm)
    back = np.asarray(back, np.float32)
    out = 255 - (255 - back) * (255 - fg2) / 255
    if name in ("cord", "pec", "heat", "chest", "back", "fear", "adrenal", "brain", "dive", "hypo", "quiet"):
        out = out + motes(t)
    if name in ("power", "glow"): out = fx.steam(out, fg, t, tl.ramp(t, C[18], C[19] + .6))
    if name in ("hook", "jaw", "side", "tonight"): out = fx.breath(out, s, s["tau"], 1.8)
    if name == "glow": out = fx.breath(out, s, t, .5)
    if under:
        y = np.clip((np.arange(H) - 1180) / 190, 0, 1)
        out = out * (1 - .24 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    if name in SNOW: fx.snow(img, t, .85 * (1 - warm), front=True)
    return img

_dust = None
def motes(t):
    global _dust
    if _dust is None:
        rr = np.random.RandomState(4); a = Image.new("L", (W, H), 0); d = ImageDraw.Draw(a)
        for _ in range(160):
            x, y, r = rr.rand() * W, rr.rand() * H, rr.rand() * 3 + 1
            d.ellipse((x - r, y - r, x + r, y + r), fill=int(30 + 70 * rr.rand()))
        _dust = np.asarray(a.filter(ImageFilter.GaussianBlur(2)), np.float32)[..., None]
    return np.roll(_dust, (int(-t * 22), int(14 * math.sin(t))), (0, 1))

def tag(img, s, p, word, col, at, alpha, size=42):
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    w = d.textlength(word, font=font); x, y = at
    px, py = tl.project(s["cam"], p)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    sy = y + (size * .75 if py > y else -size * .65)
    ld.line((x, sy, px, py), fill=(0, 10, 20, int(150 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(x - w / 2, y - size * .6, word, font, col)], alpha, 8)

def show(t, a, b, f=.18): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def centered(img, y, word, size, col, alpha):
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    text(img, [((W - d.textlength(word, font=font)) / 2, y, word, font, col)], alpha, 12)

def labels(img, t, s):
    name = s["name"]; st = tl.start
    if name in ("dive", "hypo"):
        level = 1 - tl.ramp(t, C[7] + .15, C[9] + .3)
        fx.gauge(img, s, t, tl.ramp(t, C[7] - .1, C[7] + .3) if name == "dive" else 1.0, level * .9 + .06)
    if name == "hypo":
        tag(img, s, tl.HYPO, "HYPOTHALAMUS", (255, 214, 130), (540, 330), show(t, st("hypo") + .15, st("cord"), .15), 56)
        centered(img, 1210, "TOO COLD", 58, (150, 214, 255), show(t, C[9] - .1, st("cord"), .15))
    if name == "cord":
        tag(img, s, (0, -.035, 1.30), "SPINAL CORD", (255, 214, 130), (290, 420), show(t, st("cord") + .2, st("pec")), 50)
    if name == "pec":
        tag(img, s, (.085, -.18, 1.262), "CHEST MUSCLE", (255, 196, 170), (660, 390), show(t, st("pec") + .25, C[13] - .05))
        centered(img, 330, "NOT TO MOVE YOU", 62, (255, 255, 255), show(t, C[13] + .05, st("heat"), .12))
    if name == "heat":
        centered(img, 330, "TO HEAT YOU", 82, (255, 196, 96), show(t, st("heat") + .05, st("chest"), .12))
    if name == "chest":
        tag(img, s, (-.08, -.175, 1.27), "CHEST", (255, 196, 170), (250, 420), show(t, st("chest") + .1, st("back"), .12), 56)
    if name == "back":
        tag(img, s, (.05, .01, 1.30), "BACK", (255, 196, 170), (820, 420), show(t, st("back") + .15, st("quiet"), .12), 56)
    if name in ("power", "glow"):
        a = show(t, C[19] - .05, st("glow"), .12)
        if a > .02:
            pop = 1 + .18 * (1 - tl.ramp(t, C[19], C[19] + .3))
            centered(img, 262, "5×", int(230 * pop), (255, 206, 90), a)
            centered(img, 525, "THE HEAT AT REST", 46, (255, 255, 255), a)
    if name == "adrenal":
        tag(img, s, (.051, -.073, 1.095), "ADRENAL GLANDS", (255, 222, 130), (660, 400), show(t, st("adrenal") + .15, C[24] + .1))
    if name == "fear":
        tag(img, s, (.03, -.12, 1.215), "RACING HEART", (255, 160, 180), (330, 330), show(t, st("fear") + .25, st("adrenal")))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def overlays(img, raw_dir, fps, t):
    s = tl.state(t)
    labels(img, t, s)
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 28)
    if s["name"] in ("brain", "dive", "cord", "fear", "adrenal"):
        text(img, [(48, 1540, "Educational animation, not medical advice", note, (190, 208, 232))], .8, 5)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 920)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = show(t, DUR - 2.0, DUR - .05)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Human 3D", font=brand), 280, "Glass Human 3D", brand, (150, 236, 255))], a, 5)

def one(job):
    fps, i, raw_dir, dst, words = job
    img = light(os.path.join(raw_dir, f"{i:05d}.png"), i / fps)
    if words: overlays(img, raw_dir, fps, i / fps)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    words = "--khong-chu" not in sys.argv
    jobs = [(fps, int(f[:-4]), raw, os.path.join(out, f[:-4] + ".jpg"), words)
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
