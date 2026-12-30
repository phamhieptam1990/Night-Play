"""Đường dẫn chung của Video 5 (Glass Human 3D: dạ dày)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SOCIAL = os.path.dirname(HERE)
SHARED = os.path.join(SOCIAL, "giai-thich")
HUMAN4 = os.path.join(SOCIAL, "giai-thich-4")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/human-5"
FONTS = BASE + "/phong"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-5"
sys.dont_write_bytecode = True
if SHARED not in sys.path: sys.path.append(SHARED)
