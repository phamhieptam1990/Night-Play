#!/usr/bin/env python3
"""Tờ ảnh:  sheet.py grid <thư mục jpg> <ra.jpg> <số khung...>      (9 cảnh, 3 cột, khung 30/giây)
          sheet.py seconds <thư mục jpg> <fps> <ra.jpg>            (mỗi giây một khung)
          sheet.py cuts <thư mục jpg> <fps> <ra.jpg> <giây cắt...>  (dải khung quanh chỗ chuyển cảnh + chỗ nối cuối-đầu)"""
import os, sys
from PIL import Image, ImageDraw

def build(items, out, cols, w, gap=0):
    h = w * 16 // 9
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w + gap * (cols - 1), rows * h + gap * (rows - 1)))
    for i, (path, label) in enumerate(items):
        im = Image.open(path).convert("RGB").resize((w, h), Image.LANCZOS)
        ImageDraw.Draw(im).text((8, 8), label, fill=(255, 230, 0))
        sheet.paste(im, (i % cols * (w + gap), i // cols * (h + gap)))
    sheet.save(out, "JPEG", quality=90)

def main():
    mode, d = sys.argv[1], sys.argv[2]
    p = lambda i: os.path.join(d, f"{i:05d}.jpg")
    if mode == "grid":
        build([(p(int(i)), f"{int(i) / 30:.1f}s") for i in sys.argv[4:]], sys.argv[3], 4, 540, 8)
        return
    if mode == "rows":                      # sheet.py rows <thư mục> <ra> 6,5,3 <số khung...>
        counts, ids = [int(x) for x in sys.argv[4].split(",")], [int(x) for x in sys.argv[5:]]
        W, H, k = 480, 853, 0
        sheet = Image.new("RGB", (max(counts) * (W + 8), len(counts) * (H + 8)))
        for r, n in enumerate(counts):
            for c in range(n):
                im = Image.open(p(ids[k])).convert("RGB").resize((W, H), Image.LANCZOS)
                ImageDraw.Draw(im).text((8, 8), "%.1fs" % (ids[k] / 30), fill=(255, 230, 0))
                sheet.paste(im, (c * (W + 8), r * (H + 8))); k += 1
        sheet.save(sys.argv[3], "JPEG", quality=90)
        return
    fps, out = float(sys.argv[3]), sys.argv[4]
    n = len([f for f in os.listdir(d) if f.endswith(".jpg")])
    if mode == "seconds":
        ids = [min(n - 1, int(round((s + .5) * fps))) for s in range(int(n / fps + .5))]
        build([(p(i), f"{i / fps:.2f}s") for i in ids], out, 7, 300)
    else:
        items = []
        for c in [float(x) for x in sys.argv[5:]]:
            k = int(round(c * fps))
            items += [(p(i), f"{i / fps:.2f}s") for i in range(k - 4, k + 4)]
        items += [(p(i % n), f"{(i % n) / fps:.2f}s") for i in range(n - 4, n + 4)]
        build(items, out, 8, 225)

if __name__ == "__main__": main()
