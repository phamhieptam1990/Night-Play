"""Khung riêng cho ảnh bìa: cận cục đông, sợi fibrin phủ nút và giữ hồng cầu.
Blender ... --python cover_shot.py -- <ra.png>"""
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import paths, timeline, render

def main():
    out = sys.argv[sys.argv.index("--") + 1]
    render.setup(100, 48)
    from scene import Micro
    scene = Micro()
    s = timeline.vessel(timeline.TRAP + .75)
    s.update(x=1.55, z=0.0, h=9.6, az=-30, el=7)
    scene.apply(s)
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)

if __name__ == "__main__": main()
