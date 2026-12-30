#!/usr/bin/env python3
"""Ảnh hố đen phản chiếu trên kính mũ: env.py json <ra.json>  |  env.py crop <khung.jpg> <env.png>"""
import json, sys

def main():
    if sys.argv[1] == "json":
        import director as dr
        F = dr.frame(0, 30)
        c = dict(F["cam"], r=20, fov=50, cx=.5, cy=.5, roll=-18, el=7.5)
        F.update(cam=c, prev=c, dust=0, bloom=.6, exp=1.05)
        json.dump(dict(fps=30, frames=[F]), open(sys.argv[2], "w"))
    else:
        from PIL import Image
        im = Image.open(sys.argv[2]); w, h = im.size
        im.crop((0, (h - w) // 2, w, (h + w) // 2)).resize((768, 768)).save(sys.argv[3])

if __name__ == "__main__": main()
