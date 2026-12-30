"""Sợi DNA rút khỏi nhân, dựng cao hơn người thủy tinh, rút phắt về; rồi máy lao vào nhân rộng 0,01 mm."""
import paths, bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
import geo, mats, lib, anatomy, cell, timeline as tl
from mats import knob

PPM = 560.0; NUC = Vector((.52, 0, .075)); NR = .075; TOP = 2.075; MANX = -.27

def person():
    """Người thủy tinh toàn thân (CC0); vùng hông được làm phẳng mịn, không chi tiết nhạy cảm."""
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; lib.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 2
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    anatomy.hollow(me); anatomy.close_eyes(me)
    zmin = min(v.co.z for v in me.vertices); zmax = max(v.co.z for v in me.vertices); H = zmax - zmin
    bm = bmesh.new(); bm.from_mesh(me)
    def near(v):    # trọng số 0..1, tắt dần ra mép để không tạo gờ
        k = lambda d, a, b: tl.ss((b - d) / (b - a))
        return k(abs(v.co.x) / H, .05, .10) * k(abs((v.co.z - zmin) / H - .47), .045, .13)
    hip = [(v, near(v)) for v in bm.verts if v.co.y < .02]
    for v, w in hip:
        if v.co.y < -.05: v.co.y -= (v.co.y + .05) * .8 * w      # ép phần nhô ra phía trước vào trong
    for _ in range(40): bmesh.ops.smooth_vert(bm, verts=[v for v, w in hip if w > .35], factor=.55,
                                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.clear()
    skin = mats.glass("skin", "35e6d0", power=2.4, k=1.2, fill=.055, dense=.93, rim2="8a6bff", spec=.12)
    me.materials.append(skin)
    s = 1.75 / H; o.scale = (s, s, s); o.location = (MANX, 0, -zmin * s)
    return o, skin

class Tall:
    def __init__(self):
        self.man, self.skin = person()
        self.nroot = lib.empty("nroot"); self.nroot.location = NUC
        self.nmat = lib.matsm.membrane("tn", "c59bff", "4a18c8", k=1.0, fill=.12, dense=.7, mott=50)
        o = geo.sphere("tnuc", (0, 0, 0), NR, self.nmat, 6); o.parent = self.nroot
        self.ncore = lib.empty("tcore", self.nroot); cell.threads(self.ncore, NR * .96, 40, 9, .01)
        h = geo.sphere("thalo", (0, 0, 0), NR * 1.7, mats.glow("th", "7a34ff", .2, soft=2.4), 4); h.parent = self.nroot
        self.th = lib.solid("strand", "10a060", "4dffa0", "ffffff", "b0ffd0", 1.1)
        self.rg = lib.solid("strandr", "1a7a90", "50d8e8", "e0ffff", "a0f0ff", 1.0)
        self.line = lib.curve("strand", [self.th], .0085, 2); self.rungs = lib.curve("strandr", [self.rg], .0048, 1)
        r = random.Random(11)
        floor = mats.glow("floor", "2fd0a0", .22, soft=1.6)
        f = geo.sphere("floor", (MANX, .05, 0), .55, floor, 4, (1, .6, .06))
        self.floor = f
        dot = mats.glow("air", "a8ffd0", .8)
        for i in range(90):
            geo.sphere(f"a{i}", (r.uniform(-1.4, 1.4), r.uniform(.3, 1.6), r.uniform(-.2, 2.4)), r.uniform(.003, .008), dot, 1)
        self.cam = lib.Cam()

    def apply(self, t):
        out = tl.ramp(t, tl.STRETCH - .15, tl.TALLER + .25)
        back = max(0.0, min(1.0, (t - tl.FITS - .12) / .42)) ** 2.2      # rút phắt
        L = max(.001, out * (1 - back))
        z0 = NUC.z + NR * .4; length = (TOP - z0) * L
        self.line.hide_render = self.rungs.hide_render = length <= .02
        if length > .02:       # sợi kéo căng gần thẳng, hai mạch xoắn phải và các bậc
            s = np.arange(0, length, .006); u = s / (TOP - z0)
            axis = np.stack([NUC.x + .012 * np.sin(u * 7 - t * 2.5) * np.sin(math.pi * np.minimum(1, u)),
                             np.full(len(s), -.02), z0 + s], 1)
            tip = np.minimum(1, (length - s) / .09)
            pair = []
            for off in (0.0, 2.6):
                th = 2 * math.pi * s / .17 + t * 5 + off      # trục +Z: góc tăng theo z = xoắn phải
                rad = .03 * (.25 + .75 * tip)
                pair.append(axis + np.stack([rad * np.cos(th), rad * np.sin(th), 0 * s], 1))
            lib.set_splines(self.line, [(p, .2 + .8 * tip, 0) for p in pair])
            lib.set_splines(self.rungs, [(np.array((pair[0][k], pair[1][k])), None, 0) for k in range(3, len(s) - 3, 5)])
        z = tl.ramp(t, tl.FITS + .55, tl.HUNDREDTH + .35)       # lao vào nhân
        h0 = 1920 / PPM
        h = tl.lerp(h0, h0 * .985, tl.ramp(t, tl.STRETCH, tl.FITS))
        h = h * (.45 / h) ** z
        x = tl.lerp(0, NUC.x, tl.ss(min(1, z * 1.5))); zc = tl.lerp(466 / PPM, NUC.z, tl.ss(min(1, z * 1.5)))
        h *= math.exp(-.05 * max(0, t - tl.HUNDREDTH - .35))
        knob(self.skin, "gain", 1 - tl.ramp(z, .2, .6))
        lib.show(self.floor, z < .3)
        self.ncore.rotation_euler = (0, .25 * t, .4 * t)
        k = 1 + .09 * math.sin(math.pi * tl.ramp(t, tl.FITS + .45, tl.FITS + .95))
        self.nroot.scale = (k, k, k)
        self.cam.look(x, zc, h)
