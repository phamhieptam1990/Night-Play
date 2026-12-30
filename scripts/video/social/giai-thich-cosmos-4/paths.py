"""Đường dẫn chung của Video 4 Glass Cosmos 3D (rơi xuyên Trái Đất)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SOCIAL = os.path.dirname(HERE)
SHARED = os.path.join(SOCIAL, "giai-thich")
MICRO = os.path.join(SOCIAL, "giai-thich-micro")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/cosmos-4"
FONTS = BASE + "/phong"
BLEND = BASE + "/mo-hinh/human-base-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-4"
sys.dont_write_bytecode = True
for p in (SHARED, MICRO):
    if p not in sys.path: sys.path.append(p)
NASA = BASE + "/cosmos-2/nasa"                # Blue Marble (NASA, PD), mây Solar System Scope (CC BY 4.0)
