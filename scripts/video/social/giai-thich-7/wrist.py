"""Cảnh cổ tay: cẳng tay ngửa + bàn tay kia đặt nhẹ hai đầu ngón (trỏ, giữa) lên động mạch quay; mạch đập sáng."""
import paths, bpy, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import mats, geo, common, hands
from mats import knob
from organs_pulse import pulse_material
import timeline

O = Vector(timeline.WRIST)
def soft(name, core, mid, rim, a0, a1):
    """Kính mềm: mép sáng, ít loá (bàn tay không bóng như nhựa)."""
    g = mats.G(name); f = g.facing()
    col = g.mix(core, mid, g.range(f, .0, .55)); col = g.mix(col, rim, g.math("POWER", f, 2.6))
    lam = g.lambert((-.5, -.6, .62)); col = g.mix(col, "d8f4ff", g.mul(g.math("POWER", lam, 7.0), .28))
    nail = g.attr("nail")
    col = g.mix(col, "d8f6ff", g.mul(nail, .38))
    al = g.math("MAXIMUM", g.range(g.math("POWER", f, 1.7), 0.0, .85, a0, a1), g.mul(nail, .52))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader"); g.link(al, mix.inputs[0])
    g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

CONTACT = (-.040, -.006)          # hai điểm đặt ngón dọc theo cẳng tay

class Wrist:
    def __init__(self):
        g1 = soft("hand_a", "0a3050", "14789c", "a0f4ff", .10, .88); g1.use_transparency_overlap = True
        g2 = soft("hand_b", "142458", "3c62b4", "d0e4ff", .34, .95)
        # tay được bắt mạch: lòng ngửa, ngón chỉ +X, ngón cái về phía máy quay (-Y)
        rest = hands.load(); hands.pose(rest, {"index": (8, 8), "middle": (6, 6), "ring": (10, 10), "pinky": (12, 12)})
        rest.transform(Matrix(((0, 0, -1, .005), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))))
        rest.materials.append(g1); self.arm = common.inst("arm7", rest, O)
        tree = BVHTree.FromPolygons([v.co for v in rest.vertices], [p.vertices for p in rest.polygons])
        def top(x, y):
            hit = tree.ray_cast(Vector((x, y, .2)), Vector((0, 0, -1)))[0]
            return hit.z if hit else .012
        ys = lambda x: -.012 if x < .02 else -.012 - (x - .02) * .12
        line = [(x, ys(x), top(x, ys(x)) - .0036) for x in (-.27, -.19, -.11, -.07, -.04, -.02, -.006, .02, .045, .07)]
        # tay bắt mạch
        me = hands.load()
        out, m = hands.pose(me, {"index": (16, 20), "middle": (30, 30), "ring": (38, 48), "pinky": (44, 52), "thumb": (-8, -6)})
        pi, pm = Vector(hands.pad(out, m, "index")), Vector(hands.pad(out, m, "middle"))
        u = (pm - pi).normalized(); n = Vector((0, 1, 0)); n = (n - u * n.dot(u)).normalized(); w = u.cross(n)
        N = Vector((0, .52, -.854))
        for sign in (1, -1):
            U = Vector((sign, 0, 0)); W = U.cross(N)
            R = Matrix((U, N, W)).transposed() @ Matrix((u, n, w))
            if (R @ Vector((0, 0, -1))).y < 0: break          # bàn tay ở phía sau, ngón vươn về máy quay
        xs = CONTACT if sign > 0 else CONTACT[::-1]           # xs[0] ngón trỏ, xs[1] ngón giữa
        T = [Vector((x, ys(x), top(x, ys(x)))) for x in xs]
        move = (T[0] + T[1]) / 2 - R @ ((pi + pm) / 2) + Vector((0, 0, .0006))
        me.transform(Matrix.Translation(move) @ R.to_4x4()); me.materials.append(g2)
        self.hand = common.inst("hand7", me, O)
        self.tips = [R @ pi + move, R @ pm + move]
        # động mạch quay
        self.cm = mats.glass("radial", "ff3048", power=.6, k=.5, fill=.5)
        self.core = pulse_material("wave", "ffc080", .22, 4.5, .07)
        self.halo = pulse_material("wave_h", "ff4a40", .08, 1.4, .09)
        turned = [(-y, x, z) for x, y, z in line]           # ống dựng dọc trục Y (dọc X thì khung ống bị xoắn)
        tubes = [geo.tube("radial", turned, .0019, self.cm, segs=12, n=160),
                 geo.tube("wave", turned, .0025, self.core, segs=12, n=160),
                 geo.tube("waveh", turned, .0062, self.halo, segs=16, n=160)]
        for o in tubes: o.location = O; o.rotation_euler = (0, 0, -math.pi / 2)
        self.objs = [self.arm, self.hand] + tubes
        path = geo.Path(line); self.uc = path.u_near(((T[0] + T[1]) / 2) + Vector((0, 0, -.004)))
        self.rip = mats.glow("ripple", "ffc890", 1.0, soft=3.0); self.rips = []
        for p in T:
            o = geo.sphere("contact", O + p + Vector((0, 0, -.0030)), .0052, self.rip, scale=(1.3, 1.0, .5))
            self.rips.append(o); self.objs.append(o)

    def set(self, s):
        for o in self.objs: o.hide_render = not s["wrist"]
        lift = (1 - s["touch"]) * .045
        ph, on = s["ph"], s["wrist_on"]
        at = (self.uc - .10) / 1.15                          # pha lúc sóng tới đúng dưới đầu ngón
        k = math.exp(-((ph - at - .02) / .11) ** 2)
        self.hand.location = O + Vector((0, lift * .5, lift + .0008 * k * on))
        head = .10 + ph * 1.15
        for m in (self.core, self.halo): knob(m, "head", head); knob(m, "gain", .35 + .65 * on)
        knob(self.cm, "gain", .7 + .6 * k * on)
        for o in self.rips:
            o.scale = ((1.0 + .7 * k) * 1.3, 1.0 + .7 * k, .5); o.hide_render |= on < .05
        knob(self.rip, "gain", on * (.10 + 1.1 * k))
