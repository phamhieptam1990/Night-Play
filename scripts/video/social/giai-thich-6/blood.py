"""Mạch máu cạnh hành não: hồng cầu trôi, phân tử CO2 (một C hai O) dày lên, cảm biến trên thân não sáng."""
import paths, bpy, bmesh, math, random
from mathutils import Vector
import mats, geo, common
from mats import knob
from brain import STEM

VESSEL = [(.016, -.031, 1.490), (.013, -.040, 1.518), (.011, -.0455, 1.540), (.010, -.0475, 1.556),
          (.015, -.054, 1.570), (.026, -.062, 1.590)]
RAD = .0064
def surface(x, z):
    """Điểm trên mặt trước thân não ở độ cao z, lệch ngang x."""
    for (a, xa, ya), (b, xb, yb) in zip(STEM, STEM[1:]):
        if b[2] <= z <= a[2]:
            k = (a[2] - z) / (a[2] - b[2]); rx, ry = xa + (xb - xa) * k, ya + (yb - ya) * k
            return (x, a[1] + (b[1] - a[1]) * k - ry * math.sqrt(max(0.0, 1 - (x / rx) ** 2)), z)

SENSORS = [surface(.0030, 1.5665), surface(.0055, 1.5600), surface(.0042, 1.5530), surface(.0012, 1.5575)]

class Blood:
    def __init__(self):
        before = set(bpy.data.objects); random.seed(9)
        self.wall = mats.glass("vessel", "ff6f8a", power=1.8, k=.42, fill=.020, dense=.90, ends=True)
        geo.tube("vessel", VESSEL, RAD, self.wall, segs=36, n=90)
        self.path = geo.Path(VESSEL)
        self.rbc_m = common.jelly("rbc", "7a1830", "c02848", "ff7088", a0=.45, a1=.85, grain=0)
        me = common.ico("rbcm", 3, .0017, self.rbc_m)
        for v in me.vertices:
            r = math.hypot(v.co.x, v.co.y) / .0017; v.co.z *= .22 + .28 * min(1, r * 1.3) ** 2
        self.rbc = []
        for i in range(17):
            o = common.inst(f"rbc{i}", me)
            self.rbc.append((o, i / 17, random.uniform(0, 6.28), random.uniform(.2, .62)))
        self.c_m = common.lit("carbon", "1c2430", "56687c", "a8c0d8", "e8f4ff", rimk=.6)
        self.o_m = common.lit("oxygen", "8a2a10", "ff7a40", "ffc890", "fff0d8", rimk=.5)
        cm, om = common.ico("cm", 3, .00078, self.c_m), common.ico("om", 3, .00066, self.o_m)
        self.mols = []
        for i in range(26):
            c = common.inst(f"c{i}", cm); oa = common.inst(f"oa{i}", om); ob = common.inst(f"ob{i}", om)
            self.mols.append(((c, oa, ob), (i * .618) % 1, random.uniform(0, 6.28), random.uniform(.15, .78),
                              random.uniform(0, 6.28)))
        self.sens_m = mats.glass("sensor", "b8ff6a", power=1.0, k=.7, fill=.45)
        self.sglow = mats.glow("sensglow", "9cff5a", 1.0, soft=2.4)
        for i, p in enumerate(SENSORS):
            geo.sphere(f"sn{i}", p, .00205, self.sens_m, scale=(1, .6, 1.15))
            geo.sphere(f"sg{i}", p, .0042, self.sglow)
        self.objects = [o for o in bpy.data.objects if o not in before]

    def at(self, u, ang, rad):
        pos, tan, n1, n2 = self.path.at(u)
        return pos + (n1 * math.cos(ang) + n2 * math.sin(ang)) * RAD * rad

    def set(self, s):
        t, k = s["t"], s["blood"]
        for o in self.objects: o.hide_render = k < .02
        if k < .02: return
        knob(self.wall, "gain", k); knob(self.rbc_m, "alpha", k * .8)
        for o, u0, ang, rad in self.rbc:
            u = (u0 + t * .085) % 1
            o.location = self.at(u, ang + t * .4, rad); o.rotation_euler = (ang + t, u0 * 9, ang)
            f = min(1.0, u * 8, (1 - u) * 8) * k; o.scale = (f,) * 3
        n = len(self.mols) * s["co2"]
        for i, (parts, u0, ang, rad, spin) in enumerate(self.mols):
            show = max(0.0, min(1.0, n - i)) * k
            u = .18 + ((u0 + t * .06) % 1) * .68
            p = self.at(u, ang + math.sin(t + spin), rad)
            a = spin + t * 1.6
            d = Vector((0, math.cos(a), math.sin(a))) * .00125
            f = show * min(1.0, (u - .18) * 12, (.86 - u) * 12)
            for o, q in zip(parts, (p, p + d, p - d)):
                o.location = q; o.scale = (f,) * 3; o.hide_render = f < .05
        v = s["sense"] * k
        knob(self.sens_m, "gain", k * (.3 + v * (.5 + .25 * s["beat"])))
        knob(self.sglow, "gain", v * (.36 + .28 * s["beat"]))
