#!/usr/bin/env python3
"""Lớp chữ: phụ đề đặt thấp, ghi chú, đồng hồ 38 phút, nhiệt độ lõi, số năm, tên kênh.
  tts-server/.venv/bin/python post.py <frames.json> <thư mục jpg> <thư mục ra> [chỉ số...]"""
import json, os, sys, importlib.util
from multiprocessing import Pool
from PIL import Image, ImageDraw
from fx import streams, dive, silhouette
import paths, shots as sh, space as sp

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, wrap = v1.W, v1.H, v1.F, v1.text, v1.wrap
T, DUR = sh.T, sh.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72
CHANNEL = "Glass Cosmos 3D"

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        nxt = c[i + 1]["sub"] if i + 1 < len(c) else DUR + 1
        if x["sub"] <= t + .012 and t < min(nxt, x["end"] + .45): return x["text"], t - x["sub"]
    return None, 0

def fade(t, a0, a1, d=.3): return sh.smooth((t - a0) / d) * (1 - sh.smooth((t - a1 + d) / d))

def centered(img, y, s, font, col, alpha):
    w = ImageDraw.Draw(img).textlength(s, font=font)
    text(img, [((W - w) / 2, y, s, font, col)], alpha, 6)

def overlays(img, t):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 32)
    pale = (214, 228, 245)
    centered(img, 236, "Thought experiment. No such hole exists.", note, pale, .95 * fade(t, .15, sh.CUT3 - .1))
    small = F("Inter-SemiBold.ttf", 28)
    for a0, a1 in ((sh.CUT3 + .1, sh.CUT4), (sh.CUT8 + .1, sh.CUT12)):
        text(img, [(48, 232, "Illustration, not to scale", small, pale)], .85 * fade(t, a0, a1), 5)
    # đồng hồ chuyến đi không có không khí
    a = fade(t, sh.CUT3 + .25, sh.CUT4)
    if a > 0:
        m = 38 * (1.02 - sh.bead_y(t)) / 2.02
        mm, ss = int(m), int(round((m - int(m)) * 60)) % 60
        centered(img, 290, f"{mm:02d}:{ss:02d}", F("Inter-ExtraBold.ttf", 118), (255, 255, 255), a)
        centered(img, 425, "minutes, no air", F("Inter-SemiBold.ttf", 34), (150, 222, 255), a)
    a = fade(t, sh.at("nine thousand degrees.") - .1, sh.CUT9 - .1)
    centered(img, 290, "5,400°C / 9,800°F", F("Inter-ExtraBold.ttf", 66), (255, 244, 214), a)
    centered(img, 373, "Earth's inner core, up to", note, (255, 228, 180), a)
    a = fade(t, sh.at("takes almost two years.") + .1, sh.CUT11)
    centered(img, 285, "≈ 1.8 years", F("Inter-ExtraBold.ttf", 84), (255, 214, 150), a)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .04) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .4 + .6 * k)
    a = sh.smooth((t - DUR + 2.0) / .3) * (1 - sh.smooth((t - DUR + .35) / .3))
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength(CHANNEL, font=brand), 290, CHANNEL, brand, (150, 222, 255))], a, 5)

def one(job):
    t, actor, sil, st, src, dst = job
    img = Image.open(src).convert("RGB")
    size = img.size
    big = img.resize((W, H), Image.BICUBIC) if size != (W, H) else img
    big = silhouette(big, os.path.join(os.path.dirname(os.path.dirname(src)), "fg", os.path.basename(src)[:-3] + "png"), sil)
    big = streams(big, actor, st[0], st[1])
    big = dive(big, t, sh)
    overlays(big, t)
    if size != (W, H): big = big.resize(size, Image.LANCZOS)
    big.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    J, src, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    ids = [int(x) for x in sys.argv[4:]] or range(len(J["frames"]))
    jobs = [(J["frames"][i]["t"], J["frames"][i]["actor"], J["frames"][i].get("sil", 0), (J["frames"][i].get("streams", 0), J["frames"][i].get("sphase", J["frames"][i]["t"])), f"{src}/{i:05d}.jpg", f"{out}/{i:05d}.jpg") for i in ids]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("chữ", len(jobs), "khung")

if __name__ == "__main__": main()
