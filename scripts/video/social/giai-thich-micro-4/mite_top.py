"""Ô cận con ve nhìn từ trên (duyệt giải phẫu, ảnh bìa): Blender ... --python mite_top.py -- <ra.png> [tỉ lệ %] [góc đầu, độ]"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import paths, render, mite, sheet_skin

args = sys.argv[sys.argv.index("--") + 1:]
render.setup(int(args[1]) if len(args) > 1 else 50)
sc = bpy.context.scene
m = mite.Mite("top", 1.0)
m.root.location = (0, 0, .2); m.root.rotation_euler = (0, 0, math.radians(float(args[2]) if len(args) > 2 else 90))
m.set(0.6, 0.10 if len(args) > 2 else 0.02, 0.0, .5, 1.0)
skin = sheet_skin.Sheet("top", 80.0, holes=(), width=.03)
skin.set(0, 0, 0, 0, .13)
for o, *_ in skin.parts: o.location = (0, 0, -.02)
cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.lens = 85
c = bpy.data.objects.new("cam", cam); sc.collection.objects.link(c); sc.camera = c
c.location = (0, -.02, 1.45 * 85 / 36 + .2); c.rotation_euler = (0, 0, 0)
sc.render.filepath = args[0]
bpy.ops.render.render(write_still=True)
