"""Đường dẫn chung của Video 9 (Glass Human 3D: sỏi amidan)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SOCIAL = os.path.dirname(HERE)
SHARED = os.path.join(SOCIAL, "giai-thich")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/human-9"
FONTS = BASE + "/phong"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-9"
sys.dont_write_bytecode = True
if SHARED not in sys.path: sys.path.append(SHARED)
