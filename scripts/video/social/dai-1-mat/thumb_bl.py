"""Khung 3D cho ảnh bìa: cận một mắt thủy tinh nhìn thẳng, lệch phải. Blender -b --python thumb_bl.py"""
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import paths, scenes, render, humans
from mathutils import Vector

def main():
    render.setup(1920, 1080, 48)
    upd = scenes.SCENES["a"][0](); upd(0.0, 11.3)
    C = Vector((humans.anatomy.EYE_X, -.0995, humans.anatomy.EYE_Z))
    scenes.aim(C + Vector((-.009, -.140, -.001)), C + Vector((-.009, -.01, -.001)), 90)
    render.shoot(os.path.join(paths.WORK, "thumb.png"))

if __name__ == "__main__": main()
