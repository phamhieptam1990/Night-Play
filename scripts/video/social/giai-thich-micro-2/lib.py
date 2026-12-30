"""Đồ dùng chung trong Blender: chất liệu khối sáng, đường cong có bề dày, máy quay."""
import paths, bpy, math, os, sys
import numpy as np
from mathutils import Vector
import geo, mats
sys.path.append(os.path.join(os.path.dirname(paths.HERE), "giai-thich-micro"))
import matsm

def solid(name, dark, mid, light, rim, glow=1.0):
    """Vật đặc có khối: sáng theo hướng đèn, mép sáng. Núm 'gain'."""
    g = mats.G(name); lam = g.lambert((-.45, -.65, .6))
    col = g.mix(dark, mid, g.range(lam, 0.0, .75))
    col = g.mix(col, light, g.mul(g.math("POWER", lam, 9.0), .8))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), 2.4), .7))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", glow), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def curve(name, mats_, radius=1.0, res=2, parent=None):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = radius
    cu.bevel_resolution = res; cu.use_fill_caps = True
    for m in mats_: cu.materials.append(m)
    return link(bpy.data.objects.new(name, cu), parent)

def set_splines(obj, parts):
    """parts = [(điểm Nx3, bán kính N hoặc None, chỉ số chất liệu)]."""
    cu = obj.data
    if len(cu.splines) != len(parts) or any(len(s.points) != len(p[0]) for s, p in zip(cu.splines, parts)):
        cu.splines.clear()
        for p in parts: cu.splines.new("POLY").points.add(len(p[0]) - 1)
    for s, (pts, rad, mi) in zip(cu.splines, parts):
        co = np.ones((len(pts), 4), np.float32); co[:, :3] = pts
        s.points.foreach_set("co", co.ravel())
        s.points.foreach_set("radius", np.ones(len(pts), np.float32) if rad is None else np.asarray(rad, np.float32))
        s.material_index = mi
    cu.update_tag()

def empty(name, parent=None): return link(bpy.data.objects.new(name, None), parent)

class Cam:
    """Máy nhìn theo trục +Y; h = độ cao khung tại mặt đích, đích nằm ở 42% từ trên xuống."""
    def __init__(self, lens=85):
        cam = bpy.data.cameras.new("cam"); cam.lens = lens; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.shift_y = -(0.5 - .42); cam.clip_start = .02; cam.clip_end = 20000
        self.lens = lens; self.o = link(bpy.data.objects.new("cam", cam)); bpy.context.scene.camera = self.o
    def look(self, x, z, h, az=0.0, el=0.0, y=0.0):
        t = Vector((x, y, z)); d = h * self.lens / 36; a, e = math.radians(az), math.radians(el)
        self.o.location = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
        self.o.rotation_euler = (t - self.o.location).to_track_quat("-Z", "Y").to_euler()

def show(o, on):
    o.hide_render = not on
    for c in o.children_recursive: c.hide_render = not on
