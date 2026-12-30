"""Đường dẫn chung của Video Micro 2 (DNA)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SHARED = os.path.join(os.path.dirname(HERE), "giai-thich")
V3 = os.path.join(os.path.dirname(HERE), "giai-thich-3")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/micro-2"
FONTS = BASE + "/phong"
BLEND = BASE + "/mo-hinh/human-base-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/micro-2"
sys.dont_write_bytecode = True
if SHARED not in sys.path: sys.path.append(SHARED)
