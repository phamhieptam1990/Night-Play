"""Máy bơm hình đĩa (thiết kế minh hoạ riêng): vỏ trong, đĩa có cánh hai mặt nổi lơ lửng, vòng nam châm, dòng máu."""
import paths, bpy, bmesh, math
from mathutils import Vector
import mats, geo, common
from mats import knob
import timeline

P = Vector(timeline.PUMP)
AXIS = Vector((.72, -.68, .12)).normalized()          # +trục = mặt đẩy ra khắp người
QUAT = Vector((0, 0, 1)).rotation_difference(AXIS)
def L(x, y, z): return P + QUAT @ Vector((x, y, z))

def revolve(name, profile, mat, segs=96):
    verts = [(r * math.cos(k / segs * 6.2832), r * math.sin(k / segs * 6.2832), z) for r, z in profile for k in range(segs)]
    faces = []
    for i in range(len(profile) - 1):
        for k in range(segs):
            a, b = i * segs + k, i * segs + (k + 1) % segs
            faces.append((a, b, b + segs, a + segs))
    return geo.mesh_from(name, verts, faces, mat)

def ring(name, r, z, th, mat):
    return geo.tube(name, [(r * math.cos(i / 32 * 6.2832), r * math.sin(i / 32 * 6.2832), z) for i in range(33)],
                    th, mat, segs=12, n=128)

class Pump:
    def __init__(self):
        self.root = bpy.data.objects.new("pump", None); bpy.context.scene.collection.objects.link(self.root)
        self.root.location = P; self.root.rotation_mode = "QUATERNION"; self.root.rotation_quaternion = QUAT; self.root.scale = (1.12,) * 3
        self.rotor = bpy.data.objects.new("rotor", None); bpy.context.scene.collection.objects.link(self.rotor)
        self.rotor.parent = self.root
        self.static, self.moving = [], []
        shellm = mats.glass("case", "bfe8ff", power=1.9, k=.55, fill=.015, rim2="7ac8ff", spec=.18)
        metal = common.lit("steel", "1c2a44", "6a86a8", "e8f4ff", "bfe6ff", .95)
        disc = common.lit("disc", "33415c", "a4bcd8", "ffffff", "d8f4ff", 1.0)
        vane_b = common.lit("vane_b", "7a1420", "ff5a50", "ffe0c0", "ffb090", 1.05)
        vane_l = common.lit("vane_l", "102a78", "3a8cff", "d8f0ff", "90d0ff", 1.05)
        self.mag = common.lit("magnet", "7a4a08", "ffb830", "fff4c0", "ffe090", 1.0)
        R, H = .0300, .0128
        prof = [(.0085, -H - .002), (.012, -H), (R - .007, -H), (R - .002, -H + .003), (R, -H + .008), (R, H - .008),
                (R - .002, H - .003), (R - .007, H), (.012, H), (.0085, H + .002)]
        self.add(revolve("case", prof, shellm))
        wall = common.jelly("casewall", "0a2448", "2a6ab0", "d0f0ff", .01, .42, grain=0)
        self.casew = revolve("casew", [(r * 1.012, z) for r, z in prof], wall); self.add(self.casew); self.disc_m = disc
        for z in (-H + .001, H - .001): self.add(ring("band", R - .0035, z, .00125, metal))
        for z in (-H - .002, H + .002): self.add(ring("port", .0088, z, .0014, metal))
        for k in range(12):
            a = k / 12 * 6.2832
            for z in (-H + .0012, H - .0012):
                o = geo.sphere("coil", (.0232 * math.cos(a), .0232 * math.sin(a), z), .0019, metal, sub=2,
                               scale=(1.4, 1.4, .55)); self.add(o)
        d = revolve("disc", [(0, -.0030), (.0045, -.0025), (.019, -.0022), (.0212, 0), (.019, .0022), (.0045, .0025),
                             (0, .0030)], disc)
        self.add(d, True)
        self.add(geo.sphere("hub", (0, 0, 0), .0042, disc, scale=(1, 1, 1.15)), True)
        for n, z, mat, h in ((7, .0030, vane_b, .0015), (5, -.0028, vane_l, .0012)):
            for k in range(n):
                a0 = k / n * 6.2832
                pts = [((r := .0045 + u * .0148) * math.cos(a0 + u * 1.25), r * math.sin(a0 + u * 1.25), z)
                       for u in (0, .25, .5, .75, 1.0)]
                self.add(geo.tube("vane", pts, h, mat, segs=10, n=24, taper=lambda u: .5 + .5 * math.sin(3.14 * u) ** .6), True)
        for k in range(8):
            a = k / 8 * 6.2832
            pts = [(.0212 * math.cos(a + u), .0212 * math.sin(a + u), 0) for u in (0, .17, .34, .5)]
            self.add(geo.tube("mg", pts, .00125, self.mag, segs=8, n=12), True)
        self.streak = mats.glow("streak", "cfeeff", 1.0, soft=1.5)
        for k in range(4):
            a = k / 4 * 6.2832
            pts = [(.0245 * math.cos(a - u), .0245 * math.sin(a - u), 0) for u in (0, .28, .56, .84, 1.1)]
            self.add(geo.tube("sk", pts, .00055, self.streak, segs=8, n=40, taper=lambda u: 1 - .92 * u), True)
        self.field = mats.flow("field", "c8a8ff", 1.3, soft=.3, freq=40.0)
        self.fields = []
        for k in range(14):
            a = k / 14 * 6.2832; c, s = math.cos(a), math.sin(a)
            for z in (1, -1):
                pts = [(r * c, r * s, z * h) for r, h in ((.0232, .0115), (.0262, .0080), (.0236, .0046), (.0196, .0030))]
                o = geo.tube("fl", pts, .00065, self.field, segs=6, n=28); self.add(o); self.fields.append(o)
        self.pipes(metal); self.glowm = mats.glow("core", "9fdcff", 1.0, soft=3.0)
        self.add(geo.sphere("core", (0, 0, 0), .026, self.glowm, scale=(1, 1, .42)))

    def add(self, o, moving=False):
        o.parent = self.rotor if moving else self.root; (self.moving if moving else self.static).append(o)

    def pipes(self, metal):
        """Ống nối (toạ độ cảnh) + dòng máu chảy: đỏ ra động mạch chủ, xanh ra động mạch phổi."""
        first = len(self.static)
        import heart
        red = common.jelly("out_r", "5a0814", "c02438", "ffb0a0", .45, .95, grain=0)
        blue = common.jelly("out_b", "0c2464", "2c62c8", "bfe0ff", .45, .95, grain=0)
        H = heart.W
        self.fb = mats.flow("flow_body", "ff6a58", 1.5, soft=1.1, freq=60.0)
        self.fl = mats.flow("flow_lung", "58b0ff", 1.5, soft=1.1, freq=60.0)
        self.inr = mats.flow("in_r", "ff8a78", 1.0, soft=1.4, freq=50.0)
        self.inb = mats.flow("in_b", "70c0ff", 1.0, soft=1.4, freq=50.0)
        body = [L(.0, .024, .006), L(-.004, .036, .010), H((.006, -.040, .486)), H((.008, -.031, .502))]
        lung = [L(.012, -.022, -.006), H((.012, -.066, .488)), H((.018, -.048, .500)), H((.020, -.040, .510))]
        ina = [H((.014, -.006, .488)), H((.046, -.022, .484)), L(.0, .0, .030), L(0, 0, .0135)]
        inv = [H((-.018, -.034, .480)), H((-.008, -.050, .472)), L(0, 0, -.028), L(0, 0, -.0135)]
        for n, pts, r, m, f in (("po_b", body, .0075, red, self.fb), ("po_l", lung, .0068, blue, self.fl),
                                ("pi_b", ina, .0068, red, self.inr), ("pi_l", inv, .0068, blue, self.inb)):
            self.static.append(geo.tube(n, pts, r, m, segs=20, n=80))
            self.static.append(geo.tube(n + "f", pts, r * .55, f, segs=12, n=80))
            self.static.append(geo.tube(n + "c", [pts[0], pts[0].lerp(pts[1], .12)], r * 1.18, metal, segs=20, n=8))
        # dòng chạy tiếp trong mạch lớn
        for n, pts, m in (("ab", [(.010, -.030, .492), (.000, -.036, .522), (-.003, -.032, .548), (.010, -.016, .562),
                                  (.024, .002, .552), (.030, .014, .522), (.030, .020, .47), (.026, .022, .40)], self.fb),
                          ("al", [(.018, -.042, .502), (.024, -.034, .524), (.027, -.020, .533), (.046, -.008, .536),
                                  (.074, -.002, .530)], self.fl),
                          ("ar", [(.018, -.042, .502), (.026, -.022, .533), (.004, .000, .528), (-.022, .002, .522),
                                  (-.050, .000, .512)], self.fl)):
            self.static.append(geo.tube(n, [H(p) for p in pts], .0062, m, segs=12, n=100))

        self.tubes = self.static[first:]

    def set(self, s):
        hide = s["wrist"] or s["pump"] < .5
        for o in self.static + self.moving: o.hide_render = hide
        for o in self.tubes: o.hide_render |= s["shot"] == 3      # soi khe hở: bỏ ống che trước đĩa
        for o in self.tubes:
            if o.name.startswith("pi_b"): o.hide_render |= s["shot"] in (2, 7)      # ống giữa mặt đĩa che cánh
        gap = s["shot"] == 3
        self.casew.hide_render |= gap; knob(self.disc_m, "gain", .72 if gap else 1.0)
        k = max(.02, s["pscale"]); self.root.scale = (1.12 * k,) * 3
        a = math.radians(s["angle"]); self.rotor.rotation_euler = (0, 0, a)
        self.rotor.location = (0, 0, .00075 * math.sin(s["t"] * 5.3) * s["field"])
        t, fast = s["t"], s["fast"]
        knob(self.streak, "gain", .25 + (.4 if s["shot"] == 3 else 1.3) * fast)
        knob(self.glowm, "gain", 0 if s["shot"] == 3 else .03 + .22 * fast + .9 * max(0.0, min(1.0, (s["cam"]["h"] - .45) / .5)))
        knob(self.mag, "gain" if "gain" in self.mag.node_tree.nodes else "gain", 1.0 + .2 * fast - .32 * s["field"])
        knob(self.field, "amp", s["field"]); knob(self.field, "phase", t * 14); knob(self.field, "head", 2.0)
        for o in self.fields: o.hide_render |= s["field"] < .02
        beat = .75 + .7 * fast
        for m, amp, head in ((self.fb, s["to_body"], s["body_head"]), (self.fl, s["to_lung"], s["lung_head"])):
            knob(m, "amp", max(.12, amp) * beat); knob(m, "head", head if amp < .99 or head < 1.2 else 2.0)
            knob(m, "phase", s["angle"] / 22)
        for m in (self.inr, self.inb):
            knob(m, "amp", .7); knob(m, "phase", s["angle"] / 26); knob(m, "head", 2.0)
