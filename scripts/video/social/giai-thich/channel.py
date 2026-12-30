"""Ảnh kênh (khung thô): Blender --background --factory-startup --disable-autoexec --python channel.py -- <thư mục ra>"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import render, timeline, mats

def main():
    out = sys.argv[sys.argv.index("--") + 1]
    render.setup(100)
    from scene import Scene
    s = Scene(); sc = bpy.context.scene
    skin = bpy.data.materials["skin"]
    st = timeline.state("body", timeline.marks("body", 2)[0][3] + .8)  # khí đang đi trọn đường thở
    st.update(lung=.75, br=1.0)
    for name, w, h, cam, gain in (
            ("avatar", 800, 800, dict(target=(0, -.055, 1.522), az=68, el=2, h=.285, at=.50), 2.1),
            ("bia", 2560, 1440, dict(target=(0, -.055, 1.500), az=70, el=2, h=.86, at=.49), 1.35)):
        sc.render.resolution_x, sc.render.resolution_y = w, h
        s.apply(dict(st, cam=cam)); mats.knob(skin, "gain", gain)
        if name == "bia":  # đẩy đầu người sang trái, chừa giữa cho chữ
            s.cam.data.shift_y = .11; s.cam.data.sensor_fit = "VERTICAL"; s.cam.data.shift_x = .39
        sc.render.filepath = os.path.join(out, f"raw-{name}.png"); bpy.ops.render.render(write_still=True)

main()
