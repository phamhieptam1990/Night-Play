"""Người thủy tinh đứng, mắt nhắm: da, phổi, xương sườn, cây động mạch, dây ra bộ pin ngoài."""
import paths, bpy, math
from mathutils import Vector
import anatomy, mats, geo, common
from mats import knob
from eyes import Eyes
import timeline, heart

class Figure:
    def __init__(self):
        o, _ = anatomy.body(); self.o = o
        self.skin = mats.glass("skin7", "35e6d0", power=2.45, k=.48, fill=.0065, dense=.93, rim2="4aa8ff", spec=.10, skin=True)
        anatomy.paint([o], self.skin)
        before = set(bpy.data.objects); self.eyes = Eyes(); self.eye_objs = [x for x in bpy.data.objects if x not in before]
        org = anatomy.respiratory()
        self.lung_m = mats.glass("lung7", "49aef2", power=1.7, k=.30, fill=.012, dense=.95)
        anatomy.paint(org["lungs"], self.lung_m)
        self.air_m = mats.glass("air7", "8ad8ff", power=1.6, k=.18, fill=.004)
        for k in ("larynx", "rings", "mucosa"): anatomy.paint(org[k], self.air_m)
        self.organs = [x for v in org.values() for x in v]
        self.ribs(); self.tree(); self.battery()

    def ribs(self):
        self.rib_m = mats.glass("rib7", "bfe4ff", power=1.4, k=.24, fill=.012); self.rib_o = []
        for i in range(8):
            z = 1.375 - i * .030; wx = .080 + .052 * math.sin(min(1, (i + 1.2) / 6.5) * 1.57)
            wy = .070 + .024 * math.sin(min(1, (i + 1) / 6) * 1.57)
            for side in (1, -1):
                pts = []
                for k in range(9):
                    a = k / 8 * 2.75
                    pts.append((side * max(.012, wx * math.sin(a) if a < 2.4 else wx * math.sin(a) * .8),
                                .008 + wy * math.cos(a), z - .045 * (1 - math.cos(a)) / 2))
                self.rib_o.append(geo.tube("rib", pts, .0030, self.rib_m, segs=8, n=40,
                                           taper=lambda u: min(1, .4 + u * 5, (1 - u) * 5 + .3)))

    def tree(self):
        """Động mạch đi khắp người, sáng lan dần từ tim ra."""
        self.art = mats.flow("artery", "ff5a50", 1.0, soft=1.0, freq=46.0)
        self.core = mats.glass("artery_c", "ff5060", power=1.0, k=.35, fill=.10)
        H = heart.W; top = H((.010, -.016, .562)); low = H((.026, .022, .40))
        paths_ = [[top, (.000, -.030, 1.40), (-.030, -.030, 1.47), (-.038, -.040, 1.535), (-.045, -.030, 1.60), (-.020, -.02, 1.66)],
                  [top, (.020, -.030, 1.41), (.032, -.030, 1.47), (.040, -.040, 1.535), (.047, -.030, 1.60), (.022, -.02, 1.66)],
                  [low, (.012, .004, 1.16), (.012, -.002, 1.09)],
                  [(.012, .004, 1.16), (.045, -.02, 1.135), (.070, -.02, 1.12)],
                  [(.012, .004, 1.16), (-.045, -.02, 1.135), (-.070, -.02, 1.12)]]
        for s in (1, -1):
            paths_.append([top, (s * .070, -.030, 1.425), (s * .140, -.010, 1.400), (s * .185, .000, 1.340),
                           (s * .232, .008, 1.230)])
        for pts in paths_:
            geo.tube("art", pts, .0030, self.core, segs=8, n=90, taper=lambda u: 1 - .55 * u)
            geo.tube("artf", pts, .0048, self.art, segs=10, n=90, taper=lambda u: 1 - .55 * u)
        self.art_o = [x for x in bpy.data.objects if x.name.startswith("art")]

    def battery(self):
        cab = common.lit("cable", "20304a", "8aa4c8", "f0f8ff", "bfe0ff", .95)
        case = common.lit("batt", "0e1a30", "36507a", "bcd8ff", "8ac8ff", 1.0)
        led = mats.glow("led", "7affc8", 2.0)
        start = heart.W((.052, -.056, .440))
        pts = [start, (.072, -.070, 1.17), (.082, -.098, 1.13), (.115, -.125, 1.11), (.165, -.130, 1.145),
               (.195, -.110, 1.165), (.200, -.090, 1.150)]
        self.bat = [geo.tube("cable", pts, .0035, cab, segs=10, n=140)]
        me = bpy.data.meshes.new("bx"); v = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        me.from_pydata([(a * .034, b * .016, c * .050) for a, b, c in v], [],
                       [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        me.materials.append(case); box = common.inst("battery", me, (.205, -.090, 1.105))
        m = box.modifiers.new("b", "BEVEL"); m.width = .012; m.segments = 5
        for p in me.polygons: p.use_smooth = True
        self.bat.append(box)
        for k in range(3):
            self.bat.append(geo.sphere("led", (.190 + .015 * k, -.108, 1.128), .0038, led))

    def set(self, s):
        hide = s["wrist"]
        for x in [self.o] + self.organs + self.rib_o + self.art_o: x.hide_render = hide
        self.eyes.set(s)
        for x in self.eye_objs: x.hide_render = hide or x.name.startswith("dream")
        for x in self.bat: x.hide_render = hide or s["battery"] < .5
        close = max(0.0, min(1.0, (s["cam"]["h"] - .12) / .3))
        knob(self.skin, "gain", .55 + .5 * close)
        knob(self.lung_m, "gain", s["lung_glow"] * (.45 + .55 * close)); knob(self.air_m, "gain", .5 * close)
        knob(self.rib_m, "gain", .35 + .65 * close); knob(self.core, "gain", s["tree"] * (.3 + .7 * close))
        knob(self.art, "amp", s["tree"] * (.35 + .65 * close) * (1.0 + .5 * s["amp"]))
        knob(self.art, "head", s["body_head"] if 0 < s["body_head"] < 1.2 else 2.0); knob(self.art, "phase", s["t"] * 12)
