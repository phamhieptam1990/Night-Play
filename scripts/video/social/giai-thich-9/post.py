#!/usr/bin/env python3
"""Hậu kỳ Video 9: nền, quầng sáng, bọt, hơi thở, vòng ho, chuyển cảnh lao xuyên, nhãn, phụ đề đặt thấp.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
import paths, timeline as tl, fx, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap
T, DUR, C = tl.T, tl.DUR, tl.C
SUB_BOTTOM, LINE, SIZE = 1460, 86, 70
LUNGES = ("cut", "plunge")                                   # cảnh mở bằng cú lao xuyên

def ramp_cut(t):
    """Độ nhoè lao: tăng trước chỗ cắt, giảm sau đó."""
    k = 0.0
    for n in LUNGES:
        c = tl.start(n)
        if c - .30 < t < c: k = max(k, tl.ramp(t, c - .30, c))
        elif c <= t < c + .28: k = max(k, 1 - tl.ramp(t, c, c + .28))
    return k

def stones(s):
    """Các viên sỏi đang thấy (cảnh miệng): (tâm, bán kính thế giới, độ mạnh quầng)."""
    t, n = s["t"], s["name"]
    out = []
    if s["set"] == "A" and n not in ("solid", "ready", "fly", "breath"): out.append((tl.STONE_A, .72, .9 + .1 * s["breath"]))
    if n == "ready": out.append((tl.STONE_C, .55, tl.ramp(t, C[32], tl.POP)))
    if n == "fly": out.append((tl.fly_pos(t), .72 + .68 * tl.ramp(t - tl.POP, .05, .45), .8))
    if n in ("harden",): out.append(((tl.XB + .95, .15, -2.3), 1.45, .8 * tl.ramp(t, C[14], C[15] + .2)))
    return out

def light(path, t, under=True):
    s = tl.state(t); name = s["name"]
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32)
    bright = Image.fromarray(np.clip((fg - 190) * 1.6, 0, 255).astype(np.uint8))
    gl = {"A": .22, "B": .08, "C": 1.0, "D": .2, "E": .35}[s["set"]]
    fg2 = np.minimum(fg + (blur(bright, 8, 2) * .22 + blur(bright, 28, 4) * .18 + blur(bright, 90, 8) * .14) * gl, 255)
    back = fx.bg(s["set"])
    out = 255 - (255 - back) * (255 - fg2) / 255
    out = np.asarray(out, np.float32).copy()
    for p, r, k in stones(s):
        q = tl.project(s["cam"], p)
        if q: out = fx.halo(out, q[0], q[1], r * q[2] * 1.12, (104, 82, 30), k * (1 + .25 * s["breath"]) * (.35 if s["set"] == "B" else .7))
    if s["set"] in "BDE" or name == "fly": out = out + fx.motes(t)
    out = fx.rush(out, ramp_cut(t))
    if name == "ready" and t >= tl.POP: out = fx.rush(out, .55 * math.exp(-(t - tl.POP) * 9))
    if under:
        y = np.clip((np.arange(H) - 1180) / 190, 0, 1)
        out = out * (1 - .26 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    effects(img, s)
    return img

def effects(img, s):
    t, n = s["t"], s["name"]
    if n in ("hook", "breathe", "still"):
        q = tl.project(s["cam"], tl.STONE_A)
        k = 1.0 if n == "breathe" else .0
        if n == "still": k = 1 - tl.ramp(t, C[36] - .1, DUR - .5)
        if n == "hook": k = tl.ramp(t, C[2] - .5, C[2] - .1)
        if q: fx.bubbles(img, q[0], q[1], k, s["tau"], 12, .9 * q[2])
    if n == "breath":
        q = tl.project(s["cam"], (.0, -.5, -2.2))
        if q: fx.puffs(img, q[0], q[1], .80, .06, t, tl.ramp(t, C[21] - .1, C[21] + .35))
    if n == "ready":
        q = tl.project(s["cam"], tl.STONE_C)
        if q: fx.shock(img, q[0], q[1], t - tl.COUGH, .8); fx.shock(img, q[0], q[1], t - tl.POP, 1.0)
    if n == "fly":
        q = tl.project(s["cam"], (0, -.5, -1.9))
        if q: fx.shock(img, q[0], q[1], t - s["t0"] + .08, .9)
        lay = fx.layer(); d = ImageDraw.Draw(lay)
        for i in range(1, 9):                                 # vệt bay: các giọt tròn nhạt dần phía sau
            p = tl.project(s["cam"], tl.fly_pos(t - .022 * i))
            if p and t - .022 * i > tl.POP:
                r = .95 * p[2] * (1 - i / 11)
                d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=(236, 214, 150, int(80 * (1 - i / 9))))
        under = fx.layer(); under.alpha_composite(lay); fx.paste(img, under, 9)

def tag(img, s, p, word, col, at, alpha, size=42):
    q = tl.project(s["cam"], p)
    if alpha <= .02 or q is None: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    w = d.textlength(word, font=font); x, y = at; px, py = q[0], q[1]
    lay = fx.layer(); ld = ImageDraw.Draw(lay)
    sy = y + (size * .75 if py > y else -size * .65)
    ld.line((x, sy, px, py), fill=(0, 10, 20, int(150 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    fx.paste(img, lay)
    text(img, [(x - w / 2, y - size * .6, word, font, col)], alpha, 8)

def show(t, a, b, f=.18): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def centered(img, y, word, size, col, alpha):
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    text(img, [((W - d.textlength(word, font=font)) / 2, y, word, font, col)], alpha, 12)

def labels(img, t, s):
    n = s["name"]; st, en = tl.start, tl.end
    gold, pink = (255, 222, 140), (255, 200, 224)
    if n == "solid": tag(img, s, (1.9, 5.8, -1.0), "TONSIL", pink, (800, 400), show(t, st("solid") + .15, en("solid"), .12), 56)
    if n == "cut": tag(img, s, (tl.XB - .7, -.6, 1.0), "TINY TUNNELS", pink, (690, 330), show(t, C[6] - .1, en("cut"), .15), 54)
    if n == "fall":
        for word, k, col in (("FOOD", 7, (255, 200, 120)), ("DEAD CELLS", 8, (214, 208, 255)), ("BACTERIA", 9, (140, 250, 220))):
            centered(img, 300, word, 84, col, show(t, C[k] - .02, C[k + 1] - .02, .08))
    if n == "harden":
        tag(img, s, (tl.XB + .95, -.6, -1.2), "TONSIL STONE", gold, (540, 340), show(t, C[15] - .05, en("harden"), .15), 72)
    if n == "people":
        a = show(t, C[18] - .1, en("people"), .14)
        if a > .02:
            pop = 1 + .16 * (1 - tl.ramp(t, C[18] - .1, C[18] + .2))
            centered(img, int(232 - 20 * (pop - 1)), "3 IN 10", int(150 * pop), (255, 212, 110), a)
            centered(img, 410, "in one set of dental scans", 40, (255, 255, 255), a)
        centered(img, 300, "DENTAL SCANS", 60, (170, 226, 255), show(t, C[17] - .05, C[18] - .12, .1))
    if n == "breath":
        a = show(t, C[21] - .15, en("breath") + .02, .22)
        if a > .02:                                           # nền tối mềm sau chữ để không chìm vào mặt
            sc = fx.layer(); ImageDraw.Draw(sc).rounded_rectangle((110, 278, W - 110, 462), 90, fill=(2, 6, 18, int(215 * a)))
            fx.paste(img, sc, 26)
        centered(img, 296, "BAD BREATH", 122, (222, 255, 96), a)
    if n == "alive":
        centered(img, 300, "ALIVE", 120, (150, 250, 200), show(t, C[27] - .1, en("alive"), .1))
    if n == "plunge":
        centered(img, 300, "ALIVE", 130, (150, 250, 200), show(t, C[27] - .02, en("plunge"), .12))
    if n == "layers":
        tag(img, s, (tl.XE + 1.0, 4.8, 1.6), "LESS OXYGEN", (206, 180, 255), (690, 320), show(t, C[29] - .05, en("layers"), .15), 50)
    if n == "sugar":
        tag(img, s, (tl.XE, 4.6, 0.0), "ACID", (236, 255, 110), (760, 330), show(t, C[31], en("sugar"), .15), 72)
        centered(img, 300, "SUGAR", 80, (255, 255, 255), show(t, C[30], C[31] - .08, .1))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        a = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if a <= t < min(nxt, x["end"] + .45): return x["text"], t - a
    return None, 0

def overlays(img, t):
    s = tl.state(t)
    labels(img, t, s)
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    if s["name"] in ("alive", "plunge", "layers", "sugar", "breathe"):
        text(img, [(48, 1540, "illustration", note, (206, 222, 248))], .85, 5)
    if s["name"] in ("people", "stone"):
        text(img, [(48, 1540, "Educational animation, not medical advice", F("Inter-SemiBold.ttf", 28), (190, 208, 232))], .8, 5)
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
    if words: overlays(img, i / fps)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    words = "--khong-chu" not in sys.argv
    jobs = [(fps, int(f[:-4]), raw, os.path.join(out, f[:-4] + ".jpg"), words)
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")]
    with Pool(2) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
