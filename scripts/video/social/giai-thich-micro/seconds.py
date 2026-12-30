#!/usr/bin/env python3
"""Tờ khung từng giây: seconds.py <video.mp4> <ra.jpg> [bước giây] [cột]"""
import os, subprocess, sys, tempfile, glob
from PIL import Image

FF = "/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg"

def main():
    video, out = sys.argv[1], sys.argv[2]
    step = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    cols = int(sys.argv[4]) if len(sys.argv) > 4 else 9
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([FF, "-v", "error", "-i", video, "-vf", f"select='isnan(prev_selected_t)+gte(t-prev_selected_t,{step - .001})',scale=270:480",
                        "-vsync", "vfr", d + "/%03d.png"], check=True)
        files = sorted(glob.glob(d + "/*.png")); rows = (len(files) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * 274, rows * 484), (90, 90, 90))
        for i, f in enumerate(files): sheet.paste(Image.open(f), (i % cols * 274, i // cols * 484))
        sheet.save(out, quality=90)
    print(len(files), "khung")

if __name__ == "__main__": main()
