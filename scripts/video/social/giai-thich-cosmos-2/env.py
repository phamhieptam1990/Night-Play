#!/usr/bin/env python3
"""Ảnh Trái Đất phản chiếu trên kính mũ: env.py json <ra.json>  |  env.py crop <khung.jpg> <env.png>"""
import json, sys

def main():
    if sys.argv[1] == "json":
        import director as dr
        F = dr.frame(0, 30)
        F.update(fxT=0, earth=dict(dr.E0, pitch=38.0, roll=0.0, fov=82.0, lon=36.0), dust=0, jet=0, actor=dict(show=0), bloom=.6, expo=1.15)
        json.dump(dict(fps=30, frames=[F]), open(sys.argv[2], "w"))
    else:
        from PIL import Image
        im = Image.open(sys.argv[2]); w, h = im.size
        im.crop((0, (h - w) // 2, w, (h + w) // 2)).resize((768, 768)).save(sys.argv[3])

if __name__ == "__main__": main()
