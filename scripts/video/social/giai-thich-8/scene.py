"""Cảnh Video 8: nạp model.blend, tư thế co ro, mỗi khung đặt lại lưới (run, co cơ), vật liệu và máy theo state."""
import paths, bpy, bmesh, json, math, random
import numpy as np
from mathutils import Vector, Quaternion
from mathutils.bvhtree import BVHTree
import mats, geo, mats8, rig, timeline
from mats import knob

ADR = {1: (.051, -.073, 1.086), -1: (-.047, -.089, 1.067)}

def coords(me):
    a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", a); return a.reshape(-1, 3).astype(float)

def put(me, a): me.vertices.foreach_set("co", a.astype(np.float32).ravel()); me.update()

def paint(o, m):
    if o.data.materials: o.data.materials[0] = m
    else: o.data.materials.append(m)

class Body:
    """Một lưới: toạ độ đứng -> co ro (một lần) -> rung và co mỗi khung."""
    def __init__(self, o, armw=None):
        self.o = o; rest = coords(o.data); self.rest = rest
        if armw is None and "armw" in o.data.attributes:
            armw = np.empty(len(rest), np.float32); o.data.attributes["armw"].data.foreach_get("value", armw)
        curled, arm = rig.pose(rest, 1.0, armw)
        if "dpose" in o.data.attributes:
            d = np.empty(len(rest) * 3, np.float32); o.data.attributes["dpose"].data.foreach_get("vector", d)
            curled = rest + d.reshape(-1, 3)
        self.open = rig.pose(rest, .06, armw)[0].astype(np.float32)
        self.curled = curled.astype(np.float32); self.base = self.curled
        self.reg = rig.regions(rest, arm); self.sq = None

    def squeeze_data(self):
        """Mỗi bó cơ: tâm và trục dọc (sau tư thế) để co ngắn và phình ra."""
        a = self.o.data.attributes["part"]; part = np.empty(len(self.rest), np.float32); a.data.foreach_get("value", part)
        d = np.zeros_like(self.base)
        for k in np.unique(np.round(part)):
            ids = np.nonzero(np.abs(part - k) < .5)[0]; p = self.base[ids].astype(float); c = p.mean(0); q = p - c
            _, _, vt = np.linalg.svd(q[:: max(1, len(q) // 1200)], full_matrices=False)
            ax = vt[0]; along = q @ ax; perp = q - np.outer(along, ax)
            d[ids] = -np.outer(along, ax) * .09 + perp * .085 + np.array((0, -.004, 0))
        self.sq = d

    def set(self, t, shiver, squeeze=0.0, curl=1.0, boost=1.0):
        self.base = self.open + (self.curled - self.open) * curl
        p = rig.shaken(self.base, self.reg, t, shiver, boost)
        if squeeze > 0 and self.sq is not None: p = p + self.sq * squeeze
        put(self.o.data, p)

def edge_attr(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.index_update()
    val = np.zeros(len(bm.verts)); todo = {e for e in bm.edges if e.is_boundary}
    while todo:
        e = todo.pop(); loop, stack = [e], [e]
        while stack:
            for v in stack.pop().verts:
                for f in v.link_edges:
                    if f in todo: todo.remove(f); loop.append(f); stack.append(f)
        if len(loop) >= 90:
            for f in loop:
                for v in f.verts: val[v.index] = 1.0
    ev = np.array([(e.verts[0].index, e.verts[1].index) for e in bm.edges]); bm.free()
    for _ in range(2):
        nxt = val.copy(); np.maximum.at(nxt, ev[:, 0], val[ev[:, 1]] * .7); np.maximum.at(nxt, ev[:, 1], val[ev[:, 0]] * .7); val = nxt
    at = o.data.attributes.new("edge", "FLOAT", "POINT"); at.data.foreach_set("value", val.astype(np.float32))

class Scene:
    def __init__(self):
        with bpy.data.libraries.load(paths.WORK + "/model.blend", link=False) as (src, dst): dst.objects = src.objects
        self.ob = {}
        for o in dst.objects: bpy.context.scene.collection.objects.link(o); self.ob[o.name] = o
        self.m = {}; self.body = {}
        self.build_skin(); self.build_muscles(); self.build_organs(); self.build_nerves(); self.build_teeth()
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.clip_start = .004
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def build_skin(self):
        self.m["skin"] = mats8.glass_temp("skin8", "49c6f0", "5f8cff", "ff8434", "e84058", power=2.4, k=.50, fill=.007,
                                          frost=.45, spec=.13, ear=True, hand=.55)
        self.m["shirt"] = mats8.glass_temp("shirt8", "5aa8ff", "8a7cff", "ffa038", "f05058", power=1.7, k=.34, fill=.020,
                                           frost=1.0, spec=.05, edge=.2)
        self.m["pants"] = mats8.glass_temp("pants8", "3c6ad8", "5a55c8", "e06a58", "b04a78", power=1.6, k=.28, fill=.026,
                                           frost=.5, spec=.03, edge=.4)
        for n in ("skin", "shirt", "pants"):
            if n != "skin": edge_attr(self.ob[n])
            paint(self.ob[n], self.m[n]); self.body[n] = Body(self.ob[n])
        self.eyes()

    def eyes(self):
        """Mí khép: chỉ một nếp cong mảnh, mờ, mềm (không viền sáng, không mi)."""
        me = self.ob["skin"].data
        tree = BVHTree.FromPolygons([tuple(v) for v in self.body["skin"].rest], [p.vertices for p in me.polygons])
        def face(x, z):
            hit = tree.ray_cast(Vector((x, -.5, z)), Vector((0, 1, 0)))[0]
            return hit.y if hit and hit.y < -.14 else tree.find_nearest(Vector((x, -.165, z)))[0].y
        line = mats.glow("lidline", "7cc4f0", 1.0, soft=1.4); self.m["lid"] = line; self.eye_obj = []
        for c, width, _ in json.load(open(paths.WORK + "/eyes.json")):
            half = width * .50
            def lid(d):
                z = c[2] + .0004 - .0036 * max(0.0, 1 - (d / half) ** 2); x = c[0] + d
                return Vector((x, face(x, z) - .0003, z))
            pts = [lid(half * (i / 6 - 1)) for i in range(13)]
            o = geo.tube("lidline", pts, .0009, line, segs=10, n=48, taper=lambda u: math.sin(math.pi * u) ** .8)
            self.body[o.name] = Body(o); self.eye_obj.append(o)

    def build_muscles(self):
        self.mus = [n for n in self.ob if n.startswith("mus_")]
        for n in self.mus: self.body[n] = Body(self.ob[n])
        for n in ("pec", "trap", "delt", "trunk", "back", "lats", "arm", "other", "head"):
            self.m["s_" + n] = mats8.muscle("solid_" + n, soft=n in ("pec", "trap", "delt", "lats"))
            self.m["g_" + n] = mats8.ghost("ghost_" + n)
        for n in self.mus:
            me = self.ob[n].data
            if "soft" not in me.attributes: me.attributes.new("soft", "FLOAT", "POINT").data.foreach_set("value", np.ones(len(me.vertices), np.float32))
        for n in ("mus_pec", "mus_trap", "mus_trunk", "mus_back"): self.body[n].squeeze_data()

    @staticmethod
    def family(name):
        g = name[4:]
        if g in ("pec", "trap", "delt", "trunk", "back"): return g
        if g.startswith("lats"): return "lats"
        if g.startswith(("upper", "fore")): return "arm"
        return "head" if g in ("face", "neck") else "other"

    def build_organs(self):
        for n in ("brain", "bone", "hypo", "kidney", "adrenal", "heart"):
            self.body[n] = Body(self.ob[n]); put(self.ob[n].data, self.body[n].base)
        self.m["brain"] = mats8.ghost("brain_m", "7a8cff", "c090ff", power=1.3, k=.22, fill=.012)
        self.m["bone"] = mats8.ghost("bone_m", "bfe4ff", "ffd8b0", power=1.5, k=.20, fill=.006)
        self.m["hypo"] = mats.glass("hypo_m", "ffd070", power=1.3, k=.85, fill=.16, rim2="ff8a50", spec=.45)
        self.m["kidney"] = mats8.ghost("kid_m", "c06080", "ff8060", power=1.4, k=.40, fill=.07)
        self.m["adrenal"] = mats.glow("adr_m", "ffd060", 1.0, soft=.7)
        self.m["heart"] = mats8.muscle("heart_m", "3a0618", "c02848", "ff8a90", "ffb0c0")
        for n in ("brain", "bone", "hypo", "kidney", "adrenal", "heart"): paint(self.ob[n], self.m[n])
        me = self.ob["heart"].data
        n = len(me.vertices)
        for name, val in (("u", np.full(n, .5)),): me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", val.astype(np.float32))
        a = me.attributes.new("fib", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", (self.body["heart"].rest * (30, 30, 260)).astype(np.float32).ravel())
        self.heart_c = self.body["heart"].base.mean(0)
        c = self.body["hypo"].base.mean(0); self.hypo_c = c
        self.m["halo"] = mats.glow("halo", "ff9030", 1.0, soft=3.2)
        self.halo = geo.sphere("halo", Vector(c), .014, self.m["halo"])
        self.m["core"] = mats.glow("core", "fff0c0", 1.0, soft=1.5)
        self.core = geo.sphere("core", Vector(c), .0022, self.m["core"])

    def build_teeth(self):
        self.m["teeth"] = mats8.glass_temp("teeth_m", "bfeaff", "a8d8ff", "ffe0c0", "ffd0b0", power=1.2, k=.55, fill=.10, spec=.3)
        self.m["jawbone"] = mats8.glass_temp("jaw_m", "7ac8ff", "6aa8ff", "ffc090", "ffb090", power=1.6, k=.30, fill=.012)
        for n, jaw in (("teeth_lo", 1.0), ("teeth_up", 0.0)):
            o = self.ob[n]; paint(o, self.m["teeth"]); b = Body(o); self.body[n] = b
            b.reg = np.tile(np.array((jaw * 1.25, 0.0, 1.0), np.float32), (len(b.rest), 1))
        o = self.ob["teeth_lo"]; o.data.materials.append(self.m["jawbone"])
        low = self.body["teeth_lo"].rest[:, 2]
        for p in o.data.polygons:          # xương hàm mờ hơn răng
            if np.mean([low[i] for i in p.vertices]) < 1.452: p.material_index = 1

    def spine_path(self):
        rest = self.body["bone"].rest
        mid = rest[np.abs(rest[:, 0]) < .012]
        pts = []
        for z in np.arange(1.00, 1.47, .045):
            s = mid[np.abs(mid[:, 2] - z) < .024]
            s = s[s[:, 1] > -.09]
            y = float(np.percentile(s[:, 1], 5) * .5 + np.percentile(s[:, 1], 95) * .5) if len(s) else -.03
            pts.append([0.0, y, float(z)])
        ys = np.array([p[1] for p in pts])
        for i in range(len(pts)): pts[i][1] = float(ys[max(0, i - 2):i + 3].mean())
        c = self.hypo_c
        return [(0, c[1] + .026, 1.512), (0, pts[-1][1] - .012, 1.488)] + [tuple(p) for p in pts[::-1]]

    def build_nerves(self):
        path = self.spine_path()
        self.m["cord"] = mats.flow("cord", "ffd27a", 1.0, soft=1.2, freq=60.0)
        self.m["cordg"] = mats.glass("cordg", "ffb860", power=1.0, k=.30, fill=.07)
        self.nerve = [geo.tube("cordg", path, .0052, self.m["cordg"], segs=10, n=160),
                      geo.tube("cord", path, .0095, self.m["cord"], segs=12, n=160)]
        self.m["ner"] = mats.flow("ner", "ffc860", 1.0, soft=1.3, freq=30.0)
        def at(z): return min(path, key=lambda p: abs(p[2] - z))
        for z in (1.33, 1.27, 1.21, 1.15, 1.09):
            for s in (1, -1):
                y = at(z)[1]
                pts = [(0, y, z), (s * .045, y + .012, z - .004), (s * .110, -.040, z - .020), (s * .128, -.105, z - .035),
                       (s * .095, -.168, z - .045), (s * .045, -.190, z - .048)]
                self.nerve.append(geo.tube("ner", pts, .0026, self.m["ner"], segs=8, n=70, taper=lambda u: 1 - .55 * u))
        self.m["vein"] = mats.flow("horm", "d080ff", 1.0, soft=1.0, freq=26.0)
        self.veins = []
        for s in (1, -1):
            a = ADR[s]
            for pts in ([a, (s * .060, -.135, 1.165), (s * .078, -.168, 1.235), (s * .120, -.150, 1.275)],
                        [a, (s * .075, -.15, 1.06), (s * .065, -.19, 1.00), (s * .08, -.15, .90), (s * .095, -.12, .76)],
                        [a, (s * .072, -.045, 1.145), (s * .085, -.028, 1.245), (s * .055, -.035, 1.335), (s * .028, -.06, 1.43)]):
                self.veins.append(geo.tube("horm", pts, .0038, self.m["vein"], segs=10, n=90, taper=lambda u: 1 - .5 * u))

    def show(self, o, k): o.hide_render = k <= .01

    def apply(self, s):
        r = bpy.context.scene.render          # mép cơ trong mờ kiểu hạt cần nhiều mẫu hơn
        if r.resolution_percentage >= 100: bpy.context.scene.eevee.taa_render_samples = 64 if s["solid"] > .5 else 32
        c = s["cam"]; t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        q = (t - pos).to_track_quat("-Z", "Y")
        self.cam.location = pos; self.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), c["roll"] * math.pi / 180)
        self.cam.data.shift_y = -(0.5 - c["at"]); self.cam.data.lens = c["lens"]
        time, sh, sq, cu = s["t"], s["shiver"], s["squeeze"], s["curl"]
        tau, ab = s["tau"], s["boost"]
        for n in ("skin", "shirt", "pants"):
            self.show(self.ob[n], s[n]); knob(self.m[n], "gain", s[n]); knob(self.m[n], "warm", s["warm"])
            if s[n] > .01: self.body[n].set(tau, sh, curl=cu, boost=ab)
        for o in self.eye_obj:
            self.show(o, s["eyes"])
            if s["eyes"] > .01: self.body[o.name].set(tau, sh, curl=cu, boost=ab)
        knob(self.m["lid"], "gain", .5 * s["eyes"])
        for n in self.mus:
            fam = self.family(n); k = s["m_" + fam]; solid = s["solid"] > .5 and fam in s["solid_set"]
            self.show(self.ob[n], k)
            if k <= .01: continue
            m = self.m[("s_" if solid else "g_") + fam]; paint(self.ob[n], m)
            knob(m, "gain", k); knob(m, "warm", s["mwarm"])
            if fam in ("trap", "lats") and m.name.startswith("solid"):     # làm mờ bằng độ trong, không làm tối
                knob(m, "alpha", .96 * min(1.0, k)); knob(m, "gain", 1.0)
            knob(m, "flash", s["ff"].get(fam, s["flash"] * s["fw"].get(fam, 1.0)))
            if solid: knob(m, "head", s["head"]); knob(m, "wave", s["wave"] * s["fw"].get(fam, 1.0))
            self.body[n].set(tau, sh, sq * s["fw"].get(fam, 1.0), cu, ab)
        for n, key in (("brain", "brain"), ("bone", "bone"), ("hypo", "hypo"), ("kidney", "kidney"), ("adrenal", "adrenal"),
                       ("heart", "heart")):
            self.show(self.ob[n], s[key])
            if n in ("brain", "bone", "kidney"): knob(self.m[n], "gain", s[key]); knob(self.m[n], "warm", s["owarm"])
            elif n == "heart": knob(self.m[n], "gain", s[key]); knob(self.m[n], "flash", .35 * s["beat"])
            else: knob(self.m[n], "gain", s[key] * (1.0 + .6 * s["beat"]))
        if s["heart"] > .01:
            b = self.body["heart"].base; k = 1.0 + .085 * s["beat"]
            put(self.ob["heart"].data, self.heart_c + (b - self.heart_c) * k)
        for n in ("teeth_lo", "teeth_up"):
            self.show(self.ob[n], s["teeth"])
            if s["teeth"] > .01: self.body[n].set(tau, sh, curl=cu)
        knob(self.m["teeth"], "gain", s["teeth"]); knob(self.m["jawbone"], "gain", s["teeth"] * .8)
        h = s["halo"]
        for o in (self.halo, self.core): self.show(o, h)
        knob(self.m["halo"], "gain", h * .75); knob(self.m["core"], "gain", h)
        for o in self.nerve: self.show(o, s["cord"])
        knob(self.m["cordg"], "gain", s["cord"] * .8)
        for n, lag in (("cord", 0.0), ("ner", .45)):
            knob(self.m[n], "amp", s["cord"] * (1.0 if n == "cord" else s["nerve"])); knob(self.m[n], "phase", time * 16)
            knob(self.m[n], "head", s["sig"] - lag)
        for o in self.veins: self.show(o, s["horm"])
        knob(self.m["vein"], "amp", s["horm"] * 1.9); knob(self.m["vein"], "phase", time * 14); knob(self.m["vein"], "head", s["hhead"])
