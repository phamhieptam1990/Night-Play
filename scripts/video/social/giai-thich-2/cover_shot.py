"""Khung riêng cho ảnh bìa: nhìn nghiêng thấy mặt người thủy tinh, dòng nước trong họng, vạch vàng.
Blender ... --python cover_shot.py -- <ra.png>"""
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import paths, timeline, render

def main():
    out = sys.argv[sys.argv.index("--") + 1]
    render.setup(100)
    from scene import Scene
    scene = Scene()
    s = timeline.state(0.0)
    s.update(cam=dict(target=(0, -.093, 1.466), az=78, el=9, h=.345, at=.37), w_head=.172, w_len=.175, w_amp=1.0,
             w_split=0.0, lift=0.0, flap=0.0, open=0.0, gold=1.3, flash=1.2, narrow=0.0, skin=1.25, lung=.25)
    scene.apply(s)
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)

if __name__ == "__main__": main()
