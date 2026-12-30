"""Đường dẫn chung của Video 3 (Glass Human 3D)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SHARED = os.path.join(os.path.dirname(HERE), "giai-thich")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/human-3"
FONTS = BASE + "/phong"
BLEND = BASE + "/mo-hinh/human-base-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-3"
sys.dont_write_bytecode = True
if SHARED not in sys.path: sys.path.append(SHARED)
