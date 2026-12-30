#!/usr/bin/env python3
"""Lớp chữ: phụ đề đặt thấp, ghi chú, đồng hồ 12,8 giây, tên kênh.
  tts-server/.venv/bin/python post.py <frames.json> <thư mục jpg> <thư mục ra> [chỉ số...]"""
import json, os, sys
from multiprocessing import Pool
from PIL import Image, ImageDraw
import paths, director as dr, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, wrap = v1.W, v1.H, v1.F, v1.text, v1.wrap
T, DUR = dr.T, dr.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72
CHANNEL = "Glass Cosmos 3D"

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        nxt = c[i + 1]["sub"] if i + 1 < len(c) else DUR + 1
        if x["sub"] <= t + .012 and t < min(nxt, x["end"] + .45): return x["text"], t - x["sub"]
    return None, 0

def overlays(img, t):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    for s, a0, a1 in (("Illustration, not to scale", .25, 3.5), ("Simplified physics", dr.CUT5 + .25, dr.CUT6 - .5)):
        a = dr.ramp(t, a0, a0 + .35) * (1 - dr.ramp(t, a1 - .35, a1))
        text(img, [(48, 290, s, note, (205, 222, 245))], .85 * a, 5)
    # đồng hồ: chạy từ 12.8 (chữ "twelve"), đếm nhanh dần, về 0.0 đúng lúc cắt sang cảnh kéo dài
    t0 = dr.at("twelve point eight seconds.")
    if t0 - .05 <= t < dr.CUT5:
        u = dr.clamp((t - t0) / (dr.CUT5 - .10 - t0))
        s = f"{12.8 * (1 - u ** 2.4):.1f}"
        big, small = F("Inter-ExtraBold.ttf", 126), F("Inter-SemiBold.ttf", 70)
        w, ws = d.textlength(s, font=big), d.textlength("s", font=small)
        x = (W - w - ws - 6) / 2
        col = (255, 236, 205) if u < .75 else (255, 190, 130)
        text(img, [(x, 690, s, big, col), (x + w + 6, 742, "s", small, col)], dr.ramp(t, t0 - .05, t0 + .12), 10)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .04) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .4 + .6 * k)
    a = dr.ramp(t, DUR - 2.0, DUR - 1.7) * (1 - dr.ramp(t, DUR - .35, DUR - .05))
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength(CHANNEL, font=brand), 290, CHANNEL, brand, (150, 222, 255))], a, 5)

def one(job):
    t, src, dst = job
    img = Image.open(src).convert("RGB")
    size = img.size
    big = img.resize((W, H), Image.BICUBIC) if size != (W, H) else img
    overlays(big, t)
    if size != (W, H): big = big.resize(size, Image.LANCZOS)
    big.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    J, src, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    ids = [int(x) for x in sys.argv[4:]] or range(len(J["frames"]))
    jobs = [(J["frames"][i]["t"], f"{src}/{i:05d}.jpg", f"{out}/{i:05d}.jpg") for i in ids]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("chữ", len(jobs), "khung")

if __name__ == "__main__": main()
