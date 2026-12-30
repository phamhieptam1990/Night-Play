"""Đường dẫn chung của video dài 1 (Glass Human 3D: mắt)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SOCIAL = os.path.dirname(HERE)
SHARED = os.path.join(SOCIAL, "giai-thich")
BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
WORK = BASE + "/dai-1"
VOICE, STILL, SEG = WORK + "/voice", WORK + "/still", WORK + "/seg"
FONTS = BASE + "/phong"
OUT = "/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/dai-1"
FF = "/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg"
CHAPTERS = ("open", "t1", "t2", "t3", "t4", "t5", "end")
FPS, W, H = 30, 1920, 1080
ANIM = WORK + "/anim"
sys.dont_write_bytecode = True
if SHARED not in sys.path: sys.path.append(SHARED)
