#!/usr/bin/env python3
"""Lớp chữ: phụ đề đặt thấp, ghi chú, số đếm 10, nhãn (tối đa 2), tên kênh.
  tts-server/.venv/bin/python post.py <frames.json> <thư mục jpg> <thư mục ra> <thư mục lớp diễn viên> [chỉ số...]"""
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

def window(t, a0, a1): return dr.ramp(t, a0, a0 + .3) * (1 - dr.ramp(t, a1 - .3, a1))

def label(img, s, at, to, alpha):
    """Nhãn chữ tại 'at' (tâm), đường chỉ mảnh tới điểm 'to' trên vật."""
    if alpha <= .01: return
    d = ImageDraw.Draw(img, "RGBA")
    font = F("Inter-ExtraBold.ttf", 40)
    w = d.textlength(s, font=font)
    x, y = at[0] - w / 2, at[1]
    sx, sy = at[0], y + 60 if to[1] > y else y - 12
    d.line([(sx, sy), to], fill=(200, 232, 255, int(220 * alpha)), width=3)
    d.ellipse((to[0] - 8, to[1] - 8, to[0] + 8, to[1] + 8), fill=(235, 248, 255, int(255 * alpha)))
    text(img, [(x, y, s, font, (225, 243, 255))], alpha, 7)

def overlays(img, t, an):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    px = lambda k: (an[k][0] * W, an[k][1] * H)
    for s, a0, a1 in (("Illustration, not to scale", .15, dr.CUT2 - .1), ("Based on a real event", dr.CUT8 + .2, dr.CUT9 - .1),
                      ("Educational animation, not medical advice", dr.CUT9 + .2, DUR - .1)):
        text(img, [(48, 290, s, note, (205, 222, 245))], .9 * window(t, a0, a1), 5)
    if dr.CUT2 <= t < dr.CUT3:                                  # đếm lùi nhỏ
        n = 10 - int(max(0.0, t - dr.CUT2 - .1) / .8)
        big = F("Inter-ExtraBold.ttf", 150)
        text(img, [((W - d.textlength(str(n), font=big)) / 2, 300, str(n), big, (255, 214, 150))], dr.ramp(t, dr.CUT2 + .05, dr.CUT2 + .3), 12)
    if an:
        if dr.CUT3 <= t < dr.CUT4:
            h = px("head"); label(img, "YOUR SKIN", (850, 620), (px("chest")[0] + 66, px("chest")[1] + 20), window(t, dr.at("Your skin") - .1, dr.CUT4 - .05))
        if dr.CUT5 <= t < dr.CUT6:
            label(img, "WATER VAPOR", (690, 1130), px("arm"), window(t, dr.at("turns to vapor.") - .5, dr.CUT6 - .05))
        if dr.CUT6 <= t < dr.HUSH:
            label(img, "LUNGS", (185, 640), px("lungL"), window(t, dr.CUT6 + .3, dr.HUSH - .05))
    if dr.CUT7 <= t < dr.CUT8:
        label(img, "YOUR TONGUE", (285, 340), (400, 800), window(t, dr.CUT7 + .25, dr.CUT8 - .05))
    sub, age = subtitle(t)
    if dr.HUSH <= t < dr.CUT7: sub = None                         # khoảng im: tối hẳn, không chữ
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .04) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .4 + .6 * k)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength(CHANNEL, font=brand), 340, CHANNEL, brand, (150, 222, 255))],
         dr.ramp(t, DUR - 2.0, DUR - 1.7) * (1 - dr.ramp(t, DUR - .35, DUR - .05)), 5)

def punch(img, z, blur, cx, cy):
    """Lao vào tâm (cx, cy): phóng khung, nhoè theo hướng kính."""
    if z <= 1.002: return img
    w, h = img.size
    acc = None
    for k in range(6 if blur > .03 else 1):
        s = z * (1 + .10 * blur * k / 5)
        x, y = cx * w * (1 - 1 / s), cy * h * (1 - 1 / s)
        part = img.resize((w, h), Image.BILINEAR, box=(x, y, x + w / s, y + h / s))
        acc = part if acc is None else Image.blend(acc, part, 1 / (k + 1))
    return acc

def one(job):
    t, src, dst, anp, zoom = job
    img = Image.open(src).convert("RGB")
    size = img.size
    big = img.resize((W, H), Image.BICUBIC) if size != (W, H) else img
    an = json.load(open(anp)) if os.path.exists(anp) else None
    z, blur, cx, cy = zoom
    big = punch(big, z, blur, cx, cy)
    if an: an = {k: [cx + (v[0] - cx) * z, cy + (v[1] - cy) * z] for k, v in an.items()}
    overlays(big, t, an)
    if size != (W, H): big = big.resize(size, Image.LANCZOS)
    big.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    J, src, out, fg = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3], sys.argv[4]
    os.makedirs(out, exist_ok=True)
    ids = [int(x) for x in sys.argv[5:]] or range(len(J["frames"]))
    jobs = [(J["frames"][i]["t"], f"{src}/{i:05d}.jpg", f"{out}/{i:05d}.jpg", f"{fg}/{i:05d}.json", J["frames"][i]["zoom"]) for i in ids]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("chữ", len(jobs), "khung")

if __name__ == "__main__": main()
