"""Phần thêm cho Video 2: người thủy tinh trần (lớp da liền), đường rách ở vai, bọt hơi trong tay, phổi NIH."""
import math, os, importlib.util
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import paths, geo, mats, anatomy, actor_mats as am, actor_model as md, actor_rig as rig

TEAR = (.135, -.085, 1.372)               # vai (mét, tư thế gốc)

class Skin:
    """Thân người đầy đủ (có bàn chân): lớp kính + lớp viền da phát sáng bọc ngoài."""
    def __init__(self):
        o = md.base_body()
        anatomy.hollow(o.data); anatomy.close_eyes(o.data)
        bpy.context.view_layer.update()
        W = rig.auto_weights(o); md.modest(o.data)
        sh = o.data.copy()
        md.attr(o.data, "face", (md.coords(o.data)[:, 2] > 1.45).astype(np.float32))
        self.mat = am.glass("skin", "1d4f96", .13, tint="9fd4ff")
        self.body = md.Part(md.link("skin", o.data, self.mat), W)
        o.data.materials.clear(); o.data.materials.append(self.mat)
        for p in o.data.polygons: p.use_smooth = True
        bpy.data.objects.remove(o)
        md.inflate(sh, lambda c: np.full(len(c), .0015))
        self.shell_m = am.glow("shell", "ffc97a", 1.0, soft=4.2)
        self.shell = md.Part(md.link("shell", sh, self.shell_m), W)
        g = mats.G("shellrim")                          # khi mặc đồ: chỉ sáng ở VIỀN người (mặt nhìn thẳng để trong)
        self.rim_m = g.additive("ffcf80", g.mul(g.math("POWER", g.facing(), 3.2), g.val("gain", 1.0), g.attr("fade")))
        for p in (self.body, self.shell):        # pháp tuyến tư thế gốc: dùng để phồng tay (không lấy từ khung trước)
            no = np.empty(len(p.rest) * 3, np.float32); p.o.data.vertices.foreach_get("normal", no); p.normals = no.reshape(-1, 3)
        x = self.body.rest
        # vùng tay phải (x > 0) để phồng
        a, b = np.array(rig.BONES["fore.R"][1]), np.array(rig.BONES["fore.R"][2])
        self.armmask = (np.exp(-(np.linalg.norm(x - (a + b) / 2, axis=1) / .17) ** 4) * (x[:, 0] > .2)).astype(np.float32)

def solid(name, lo, hi, cull=False):
    """Chất liệu đặc (không trong): màu 'lo' ngả sang 'hi' ở mép nghiêng và phía đèn trắng-lam."""
    g = mats.G(name)
    k = g.add(g.mul(g.math("POWER", g.facing(), 1.6), .9), g.math("POWER", g.lambert((-.45, -.6, .65)), 6.0))
    em = g.n("ShaderNodeEmission"); g.link(g.mix(lo, hi, g.math("MINIMUM", k, 1.0)), em.inputs["Color"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "DITHERED"; g.m.use_backface_culling = cull
    return g.m

class Tear:
    """Khe rách thật ở vai: lòng khe tối, hai mép vải lật ra bắt sáng trắng-lam, sợi tua rung. Gắn cứng theo ngực."""
    N = 22
    def __init__(self, suit):
        tree = BVHTree.FromPolygons([Vector(v) for v in suit.rest], [p.vertices for p in suit.o.data.polygons])
        rng = np.random.default_rng(3)
        def snap(p, lift):
            q, n, _, _ = tree.find_nearest(Vector(p))
            if n.y > 0 and p.y < 0: n = -n
            return q + n * lift, n
        c = Vector(TEAR)
        p0, p1 = c + Vector((.055, -.02, -.052)), c + Vector((-.105, -.035, .040))
        side = (p1 - p0).cross(Vector((0, -1, 0))).normalized()
        if side.z < 0: side = -side
        n = self.N
        left, right, nl = [], [], []
        for i in range(n + 1):
            u = i / n
            mid = p0.lerp(p1, u) + side * (math.sin(u * 9.0) * .007 + rng.uniform(-.006, .006) * (0 < i < n))
            w = .026 * math.sin(math.pi * u) ** .65
            a, na = snap(mid + side * w * rng.uniform(.7, 1.3), .012)
            b, _ = snap(mid - side * w * rng.uniform(.7, 1.3), .012)
            left.append(a); right.append(b); nl.append(na)
        def mesh(name, verts, faces, mat):
            me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
            return md.rigid(md.link(name, me, mat), "chest")
        dark = solid("hole", "01030a", "0a1630")
        lip = solid("lipcloth", "6f9ed8", "ffffff")
        strip = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
        self.parts = [mesh("hole", [v for i in range(n + 1) for v in (left[i], right[i])], strip, dark)]
        self.flaps = []
        for edge, sgn in ((left, 1), (right, -1)):
            verts = []
            for i in range(n + 1):
                k = math.sin(math.pi * i / n) ** .5
                lift = (rng.uniform(.55, 1.15) if i % 2 else rng.uniform(.3, .75)) * k
                m = edge[i] + side * sgn * .016 * k + nl[i] * .018 * k
                t = edge[i] + side * sgn * .050 * lift + nl[i] * .034 * lift + Vector((rng.uniform(-.004, .004), 0, 0))
                verts += [edge[i], m, t]
            faces = [f for i in range(n) for f in ((3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4))]
            p = mesh("flap", verts, faces, lip); p.rest0 = p.rest.copy(); self.flaps.append(p); self.parts.append(p)
        white = solid("thread", "8fb4e8", "ffffff")
        for i in (3, 7, 12, 17):                                   # sợi vải đứt còn vắt qua khe
            a, b = left[i], right[min(n, i + int(rng.integers(1, 3)))]
            o = geo.tube("thr", [a, a.lerp(b, .5) + nl[i] * .014, a.lerp(b, .8) + nl[i] * .008], .0014, white, segs=6, n=16)
            self.parts.append(md.rigid(o, "chest"))
        self.mouth = np.array((left[n // 2] + right[n // 2]) / 2, np.float32)

    def flutter(self, t):
        for k, p in enumerate(self.flaps):
            q = p.rest0.copy()
            for i in range(self.N + 1):
                w = math.sin(t * 19 + i * 2.1 + k) * .6 + math.sin(t * 31 + i * .7) * .4
                q[3 * i + 2] += np.array((.003, -.007, .006), np.float32) * w * math.sin(math.pi * i / self.N)
            p.rest = q

class Gloves:
    """Găng: lấy phần bàn tay của bộ đồ, phồng thêm; vòng cổ tay sáng."""
    def __init__(self, suit):
        hw = suit.W[:, [rig.NAMES.index("hand.R"), rig.NAMES.index("hand.L")]].sum(1)
        me = suit.o.data.copy()
        no = np.empty(len(suit.rest) * 3, np.float32); suit.o.data.vertices.foreach_get("normal", no)
        co = suit.rest + no.reshape(-1, 3) * .0042
        me.vertices.foreach_set("co", co.astype(np.float32).ravel())
        keep = hw > .55
        bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context="VERTS")
        bm.to_mesh(me); bm.free()
        mat = am.glass("glove", "2a5296", .34, tint="c8e4ff")
        o = md.link("glove", me, mat)
        self.parts = [md.Part(o, suit.W[keep])]
        warm = am.glow("cuff", "ffc97a", 1.6)
        for s, t in ((1, ".R"), (-1, ".L")):
            a, b = Vector(rig.BONES["hand" + t][1]), Vector(rig.BONES["hand" + t][2])
            d = (b - a).normalized(); u = d.orthogonal().normalized(); v = d.cross(u)
            pts = [a + (u * math.cos(k / 24 * 6.2832) + v * math.sin(k / 24 * 6.2832)) * .037 for k in range(25)]
            self.parts.append(md.rigid(geo.tube("cuff", pts, .0030, warm, segs=8, n=64), "fore" + t))

class MouthOpen:
    """Môi hé: chỉ một khoảng tối nhỏ hình hạt; luồng hơi đi ra từ đây."""
    AT = (0, -.1555, 1.501)
    def __init__(self):
        c = Vector(self.AT)
        def edge(a, z): return c + Vector((math.cos(a) * .0125, abs(math.cos(a)) * .007, math.sin(a) * z))
        ang = [k / 24 * 6.2832 for k in range(24)]
        me = bpy.data.meshes.new("mouth")
        me.from_pydata([edge(a, .0042) for a in ang], [], [tuple(range(24))])
        self.parts = [md.rigid(md.link("mouth", me, solid("mouthdark", "02030a", "02030a")), "head")]

class Bubbles:
    """Bọt hơi tròn sáng nằm trong tay phải; lớn dần theo 'grow' 0..1."""
    def __init__(self, n=190):
        g = mats.G("bubble"); f = g.facing()
        s = g.add(g.mul(g.math("POWER", f, 2.6), 1.9), .05)
        s = g.add(s, g.mul(g.math("POWER", g.lambert((-.5, -.7, .5)), 40.0), 3.0))
        s = g.add(s, g.mul(g.math("POWER", g.lambert((.6, -.6, -.5)), 60.0), 1.2))
        self.mat = g.additive("dff4ff", g.mul(s, g.val("gain", 1.0)))
        rng = np.random.default_rng(21)
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
        uv = np.array([v.co for v in bm.verts], np.float32); faces = [[v.index for v in f_.verts] for f_ in bm.faces]; bm.free()
        cen, rad, born, bone = [], [], [], []
        segs = (("up.R", .62, 1.0, .040), ("fore.R", 0, 1.0, .034), ("hand.R", 0, .55, .022))
        while len(cen) < n:
            name, u0, u1, R = segs[rng.choice(3, p=(.18, .66, .16))]
            a, b = Vector(rig.BONES[name][1]), Vector(rig.BONES[name][2]); d = (b - a).normalized()
            s1 = d.orthogonal().normalized(); s2 = d.cross(s1)
            r = .0022 + .0090 * rng.random() ** 2.6
            ang, rr = rng.uniform(0, 6.283), math.sqrt(rng.random()) * (R - r) * .9
            p = a.lerp(b, rng.uniform(u0, u1)) + (s1 * math.cos(ang) + s2 * math.sin(ang)) * rr
            if any((p - Vector(q)).length < (r + rq) * .9 for q, rq in zip(cen, rad)): continue
            cen.append(tuple(p)); rad.append(r); born.append(rng.random()); bone.append(name)
        self.born = np.array(born)
        self.parts = []
        for name in ("up.R", "fore.R", "hand.R"):
            ids = [i for i in range(n) if bone[i] == name]
            me = bpy.data.meshes.new("bub")
            me.from_pydata([(0, 0, 0)] * (len(ids) * len(uv)), [], [[k * len(uv) + v for v in f_] for k in range(len(ids)) for f_ in faces])
            o = md.link("bub", me, self.mat)
            W = np.zeros((len(me.vertices), len(rig.NAMES)), np.float32); W[:, rig.NAMES.index(name)] = 1
            p = md.Part(o, W); p.c = np.array([cen[i] for i in ids], np.float32); p.r = np.array([rad[i] for i in ids], np.float32)
            p.ids = ids; p.uv = uv; self.parts.append(p)

    def set(self, grow):
        for p in self.parts:
            k = np.clip(grow * 1.6 - self.born[p.ids] * .6, 0, 1)
            p.rest = (p.c[:, None, :] + p.uv[None, :, :] * (p.r * k)[:, None, None]).reshape(-1, 3).astype(np.float32)

class Lungs:
    """Phổi + đường thở NIH 3DPX-013408 (CC BY 4.0), sườn và cơ hoành dùng lại của Glass Human 6."""
    def __init__(self):
        spec = importlib.util.spec_from_file_location("organs6", os.path.join(paths.SOCIAL, "giai-thich-6", "organs.py"))
        og = importlib.util.module_from_spec(spec); spec.loader.exec_module(og)
        org = anatomy.respiratory()
        self.lm = mats.glass("lung", "ffc489", power=1.5, k=.62, fill=.050, dense=.90, rim2="7fd0ff", spec=.20)
        self.am = mats.glass("airway", "bfeaff", power=1.6, k=.40, fill=.015)
        anatomy.paint(org["lungs"], self.lm)
        for k in ("larynx", "rings", "mucosa"): anatomy.paint(org[k], self.am)
        self.ribs = og.Ribs()
        self.lung_names = {o.name for o in org["lungs"]}
        self.objs = org["lungs"] + org["larynx"] + org["rings"] + org["mucosa"] + self.ribs.objs
        bpy.context.view_layer.update()
        for o in self.objs:
            o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)

    def set(self, M, gain, swell=1.0):
        S = M @ Matrix.Translation((0, 0, md.Z0)) @ Matrix.Scale(md.K, 4)
        h = Vector((0, -.015, 1.29))
        B = S @ Matrix.Translation(h) @ Matrix.Scale(swell, 4) @ Matrix.Translation(-h)      # phổi căng rồi xẹp
        for o in self.objs: o.matrix_world = B if o.name in self.lung_names else S; o.hide_render = False
        mats.knob(self.lm, "gain", gain); mats.knob(self.am, "gain", .8); mats.knob(self.ribs.mat, "gain", .9)

    def hide(self):
        for o in self.objs: o.hide_render = True
