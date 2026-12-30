#!/usr/bin/env python3
"""Lớp chữ: phụ đề đặt thấp, ghi chú, vạch độ dày tầng mây, đồng hồ 58 phút, nhãn mặt cắt, tên kênh.
  tts-server/.venv/bin/python post.py <frames.json> <thư mục jpg> <thư mục ra> [chỉ số...]"""
import json, os, sys, importlib.util
from multiprocessing import Pool
from PIL import Image, ImageDraw
from fx import wake, dive, silhouette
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

def bracket(img, t):
    """Thước ba tầng mây bên phải: ba màu, chấm trắng là độ sâu đang rơi tới."""
    a = fade(t, sh.at("Likely three layers,"), sh.CUT4)
    if a <= 0: return
    layer = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(layer)
    x, y0, y1 = 1004, 380, 1180
    for k, col in enumerate(((255, 240, 210), (226, 128, 60), (110, 165, 215))):
        top = y0 + k * (y1 - y0) / 3
        d.rounded_rectangle((x - 5, top + 5, x + 5, top + (y1 - y0) / 3 - 5), 5, fill=(*col, int(235 * a)))
    m = y0 + (y1 - y0) * sh.clamp((10.6 - sh.fall_y(t)) / 13.4)
    d.ellipse((x - 15, m - 15, x + 15, m + 15), fill=(255, 255, 255, int(255 * a)))
    img.paste(layer, (0, 0), layer)
    b = fade(t, sh.at("about forty-four miles thick.") - .1, sh.CUT4)
    big, small = F("Inter-ExtraBold.ttf", 46), F("Inter-SemiBold.ttf", 34)
    w = d.textlength("≈ 44 mi", font=big)
    text(img, [(x - 30 - w, 742, "≈ 44 mi", big, (255, 255, 255)),
               (x - 30 - d.textlength("71 km", font=small), 798, "71 km", small, (214, 228, 245))], b, 6)

def labels(img, t):
    """Hai nhãn mặt cắt, trỏ đúng tầng."""
    u = sh.clamp((t - sh.CUT8) / (sh.CUT9 - sh.CUT8))
    cam = sh.core_cam(u)
    e1, e2, e3 = sh.CUTM
    items = (("Liquid hydrogen", e2 * .30 + e3 * .60, (70, 1215), sh.CUT8 + .15),
             ("Fuzzy core", e2 * 0, (690, 320), sh.at("may not be solid.") - .15))
    font = F("Inter-ExtraBold.ttf", 42)
    for s, p, (lx, ly), t0 in items:
        a = fade(t, t0, sh.CUT9)
        if a <= 0: continue
        px, py = sp.project(cam, p); px, py = px * W, py * H
        layer = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(layer)
        w = d.textlength(s, font=font)
        start = (lx + w / 2, ly - 8 if ly > py else ly + 58)
        d.line([start, (px, py)], fill=(255, 255, 255, int(220 * a)), width=3)
        d.ellipse((px - 8, py - 8, px + 8, py + 8), fill=(255, 255, 255, int(255 * a)))
        img.paste(layer, (0, 0), layer)
        text(img, [(lx, ly, s, font, (255, 255, 255))], a, 6)

def overlays(img, t):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    a = fade(t, 1.0, sh.CUT2 + .2)
    centered(img, 1540 - 1250, "Thought experiment. You wouldn't survive this.", note, (214, 228, 245), .9 * a)
    for a0, a1 in ((sh.CUT3 + .1, sh.CUT4), (sh.CUT8 + .1, sh.CUT9)):
        text(img, [(48, 270, "Illustration, not to scale", note, (214, 228, 245))], .85 * fade(t, a0, a1), 5)
    bracket(img, t)
    if sh.CUT8 <= t < sh.CUT9: labels(img, t)
    # số năm và đồng hồ 58 phút của tàu thăm dò
    a = fade(t, sh.at("In 1995,"), sh.CUT6)
    centered(img, 290, "NASA probe, 1995", F("Inter-SemiBold.ttf", 40), (255, 226, 190), a)
    t0, t1 = sh.at("It sent data"), sh.at("Then, silence.")
    b = fade(t, t0, sh.CUT6)
    if b > 0:
        m = int(round(58 * sh.clamp((t - t0) / (t1 - t0 - .1))))
        centered(img, 352, f"{m} min of data", F("Inter-ExtraBold.ttf", 56), (255, 190, 130), b)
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
    t, actor, sil, src, dst = job
    img = Image.open(src).convert("RGB")
    size = img.size
    big = img.resize((W, H), Image.BICUBIC) if size != (W, H) else img
    if t < sh.CUT2 - .3 or t >= sh.CUT9 + .3:
        k = 1 - sh.smooth((t - sh.CUT2 + .9) / .6) if t < sh.CUT2 else sh.smooth((t - sh.CUT9 - .3) / .5)
        big = wake(big, actor, k, t if t < sh.CUT2 else t - DUR)
    big = silhouette(big, os.path.join(os.path.dirname(os.path.dirname(src)), "fg", os.path.basename(src)[:-3] + "png"), sil)
    big = dive(big, t, sh)
    overlays(big, t)
    if size != (W, H): big = big.resize(size, Image.LANCZOS)
    big.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    J, src, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    ids = [int(x) for x in sys.argv[4:]] or range(len(J["frames"]))
    jobs = [(J["frames"][i]["t"], J["frames"][i]["actor"], J["frames"][i].get("sil", 0), f"{src}/{i:05d}.jpg", f"{out}/{i:05d}.jpg") for i in ids]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("chữ", len(jobs), "khung")

if __name__ == "__main__": main()
