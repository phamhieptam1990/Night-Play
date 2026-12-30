"""Người thủy tinh nằm ngủ: da (đặt tư thế, ngực bụng phập phồng), mắt sau mí, cơ trong tay chân."""
import paths, bpy, math
import numpy as np
from mathutils import Vector
import anatomy, mats, geo, common, pose
from mats import knob
from eyes import Eyes

def skin_material():
    m = mats.glass("skin6", "35e6d0", power=2.45, k=.46, fill=.0065, dense=.92, rim2="4aa8ff", spec=.10)
    g = mats.G.__new__(mats.G); g.m, g.t = m, m.node_tree
    em = next(n for n in g.t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    arm, leg = g.attr("arm"), g.attr("leg")
    ga = g.math("SUBTRACT", 1.0, g.mul(arm, g.val("arm_off", 0.0), .72))
    gl = g.math("SUBTRACT", 1.0, g.mul(leg, g.val("leg_off", 0.0), .72))
    g.link(g.mul(old, ga, gl), em.inputs["Strength"])
    return m

class Body:
    def __init__(self):
        o, _ = anatomy.body(); self.o = o; me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
        posed, arm, leg = pose.pose(co)
        nor = np.empty(n * 3, np.float32); me.vertices.foreach_get("normal", nor); nor = nor.reshape(-1, 3)
        # vùng ngực bụng nhô lên khi hít vào (chỉ mặt trước thân)
        x, y, z = co[:, 0], co[:, 1], co[:, 2]
        w = np.exp(-((z - 1.19) / .13) ** 2 - (x / .15) ** 2) * pose.smooth(-nor[:, 1], 0, .7) * (1 - arm)
        self.base = posed.astype(np.float32); self.move = (nor * (w * .013)[:, None]).astype(np.float32)
        for name, val in (("arm", arm), ("leg", leg)):
            me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", val.astype(np.float32))
        self.set_verts(0.0)
        self.skin_m = skin_material(); anatomy.paint([o], self.skin_m)
        self.eyes = Eyes(); self.muscles()

    def set_verts(self, b):
        me = self.o.data
        me.vertices.foreach_set("co", (self.base + self.move * b).ravel()); me.update()

    def muscles(self):
        """Mỗi đoạn tay chân: một chùm thớ cơ mảnh chạy dọc, chụm ở hai đầu gân."""
        self.mus = {k: mats.glass("mus_" + k, "ff9a70", power=1.0, k=.42, fill=.09, rim2="ffc080", alt="3a4a70", ends=True)
                    for k in ("arm", "leg", "fore")}
        self.mus_objs = []
        def bundle(kind, a, b, r):
            a, b = Vector(a), Vector(b); d = (b - a).normalized()
            n1 = d.orthogonal().normalized(); n2 = d.cross(n1)
            for k in range(6):
                off = (n1 * math.cos(k * 1.047) + n2 * math.sin(k * 1.047)) * r * (.72 if k % 2 else .5)
                pts = [a.lerp(b, u) + off * math.sin(u * math.pi) for u in (.04, .25, .5, .75, .96)]
                self.mus_objs.append(geo.tube("mus", pts, r * .34, self.mus[kind], segs=10, n=30,
                                              taper=lambda u: .12 + .88 * math.sin(math.pi * u) ** 1.3))
        for s in (1, -1):
            J = lambda n: pose.joint(n, s)
            bundle("arm", J("sho"), J("elb"), .032); bundle("fore" if s > 0 else "arm", J("elb"), J("wri"), .024)
            bundle("leg", J("hip"), J("kne"), .060); bundle("leg", J("kne"), J("ank"), .040)

    def set(self, s):
        self.set_verts(s["breath"])
        knob(self.skin_m, "arm_off", s["arm_off"]); knob(self.skin_m, "leg_off", s["leg_off"])
        self.eyes.set(s)
        for kind, off, k in (("arm", s["arm_off"], 1), ("leg", s["leg_off"], 1), ("fore", s["arm_off"], .5)):
            m = self.mus[kind]; knob(m, "gain", k * s["muscle"] * (1 - .78 * off) * (1.25 + .2 * math.sin(s["t"] * 5) * (1 - off)))
            knob(m, "tint", off)
        for o in self.mus_objs: o.hide_render = s["muscle"] < .02
