#!/usr/bin/env python3
"""Tờ ảnh bàn giao: khung-moi.jpg (9 khung tĩnh), to-anh-nhap.jpg (mỗi 4 giây), lao.jpg (quanh cảnh lao vào mắt).
python sheet.py [tệp.mp4]"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
import paths, timeline, screens as S

def grab(mp4, t, w=640, h=360):
    r = subprocess.run([paths.FF, "-v", "error", "-threads", "2", "-ss", f"{t:.3f}", "-i", mp4, "-frames:v", "1", "-vf",
                        f"scale={w}:{h}:in_color_matrix=bt709:in_range=tv,format=rgb24", "-f", "rawvideo", "-"],
                       capture_output=True, check=True)
    return Image.frombuffer("RGB", (w, h), r.stdout)

def grid(cells, cols, tw, name):
    th = tw * 9 // 16
    sheet = Image.new("RGB", (cols * tw, ((len(cells) - 1) // cols + 1) * th), (0, 0, 0))
    for i, (tag, im) in enumerate(cells):
        im = im.resize((tw, th), Image.LANCZOS); d = ImageDraw.Draw(im)
        d.rectangle((0, th - 22, 8 + 9 * len(tag), th), fill=(0, 0, 0))
        d.text((5, th - 20), tag, font=S.F("Inter-SemiBold.ttf", 15), fill=(255, 230, 120))
        sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
    sheet.save(os.path.join(paths.OUT, name), quality=90)
    print(name, len(cells), "ô", sheet.size)

def main():
    """sheet.py [tệp.mp4 | short]: nháp -> to-anh-nhap.jpg; video.mp4 -> to-anh.jpg; short -> to-anh-short.jpg."""
    mp4 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(paths.OUT, "nhap.mp4")
    if mp4 == "short":
        mp4 = os.path.join(paths.OUT, "short.mp4")
        import short_plan
        total = short_plan.build()[4]
        cells = [(f"{t:04.1f}", grab(mp4, t, 270, 480)) for t in np.arange(0.5, total, 1.0)]
        sheet = Image.new("RGB", (9 * 270, ((len(cells) - 1) // 9 + 1) * 480))
        for i, (tag, im) in enumerate(cells):
            d = ImageDraw.Draw(im); d.rectangle((0, 0, 40, 22), fill=(0, 0, 0))
            d.text((5, 3), tag, font=S.F("Inter-SemiBold.ttf", 15), fill=(255, 230, 120))
            sheet.paste(im, ((i % 9) * 270, (i // 9) * 480))
        sheet.save(os.path.join(paths.OUT, "to-anh-short.jpg"), quality=90)
        print("to-anh-short.jpg", len(cells), "ô", sheet.size)
        return
    net = os.path.basename(mp4) == "video.mp4"
    grid([(n, Image.open(os.path.join(paths.STILL, n + ".jpg")).convert("RGB")) for n in "abcdefghi"], 3, 800, "khung-moi.jpg")
    total, dive = 0.0, 0.0
    for n in paths.CHAPTERS:
        C = timeline.Chapter(n)
        if n == "t1": dive = total + next(s["t0"] for s in C.shots if s.get("anim") == "dive")
        total += C.dur
    tag = lambda t: f"{int(t) // 60}:{t % 60:04.1f}"
    grid([(tag(t), grab(mp4, t)) for t in np.arange(1.0, total, 4.0)], 6, 400, "to-anh.jpg" if net else "to-anh-nhap.jpg")
    grid([(tag(t), grab(mp4, t)) for t in np.arange(dive - .6, dive + 4.8, .3)], 6, 400, "lao.jpg")

if __name__ == "__main__": main()
