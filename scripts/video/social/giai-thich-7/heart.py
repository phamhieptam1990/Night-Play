"""Quả tim (HuBMAP/HRA heart-male, CC BY 4.0): vỏ ngoài liền khối, động mạch vành, mạch lớn, hạt tan/tụ."""
import paths, bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
import mats, geo, common
from mats import knob
import timeline

GLB = paths.BASE + "/mo-hinh/hra-heart/3d-vh-m-heart.glb"
CF, CS = Vector((.019, -.0375, .476)), Vector(timeline.HEART)
def W(p): return Vector(p) - CF + CS

def load():
    """dict tên -> (verts Nx3 trong cảnh, faces)."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=GLB)
    new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update(); out = {}
    for o in new:
        if o.type == "MESH":
            out[o.name.replace("VH_M_", "")] = ([W(o.matrix_world @ v.co) for v in o.data.vertices],
                                                [list(p.vertices) for p in o.data.polygons])
    for o in new: bpy.data.objects.remove(o)
    return out

def shell(name, parts, voxel=.0011):
    """Gộp các khối rồi remesh voxel, chỉ giữ mặt ngoài lớn nhất."""
    vs, fs = [], []
    for v, f in parts:
        n = len(vs); vs += v; fs += [[i + n for i in p] for p in f]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm = bmesh.new(); bm.from_mesh(out); bm.verts.ensure_lookup_table(); seen, groups = set(), []
    for v in bm.verts:
        if v in seen: continue
        g, stack = [], [v]; seen.add(v)
        while stack:
            a = stack.pop(); g.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b not in seen: seen.add(b); stack.append(b)
        groups.append(g)
    keep = set(max(groups, key=len))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in keep], context="VERTS")
    for _ in range(6): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update(); bm.to_mesh(out); bm.free()
    bpy.data.objects.remove(o)
    for p in out.polygons: p.use_smooth = True
    return out

def dissolving(name, core, mid, rim, a0, a1):
    """Thạch thủy tinh đỏ; phần có d < cut biến mất, mép đang tan cháy sáng. Núm cut, gain, alpha."""
    g = mats.G(name); f = g.facing(); d = g.attr("d"); cut = g.val("cut", 0.0)
    col = g.mix(core, mid, g.range(f, .0, .55)); col = g.mix(col, rim, g.math("POWER", f, 2.4))
    lam = g.lambert((-.55, -.65, .55)); col = g.mix("2a0008", col, g.range(lam, -.1, .75, .25, 1.0))
    spec = g.math("POWER", lam, 26.0); col = g.mix(col, "ffe8e0", g.mul(spec, .6))
    tc = g.n("ShaderNodeTexCoord"); nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 95.0
    g.link(tc.outputs["Object"], nz.inputs["Vector"])
    col = g.mix(col, "ff5a40", g.mul(g.range(nz.outputs["Fac"], .55, .75), .28))
    left = g.math("SUBTRACT", d, cut)
    edge = g.mul(g.range(left, 0.0, .07, 1, 0), g.range(cut, 0.0, .06))
    col = g.mix(col, "fff0c0", edge)
    al = g.add(g.range(g.math("POWER", f, 1.5), 0.0, .85, a0, a1), g.add(g.mul(spec, .4), edge))
    al = g.mul(g.math("MINIMUM", al, 1.0), g.math("GREATER_THAN", left, 0.0), g.val("alpha", 1.0))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    g.link(g.mul(g.val("gain", 1.0), g.add(1.0, g.mul(edge, 1.6))), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(al, mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

def set_d(me, d): me.attributes.new("d", "FLOAT", "POINT").data.foreach_set("value", np.asarray(d, np.float32))

def trim(o, base, cut):
    """Xoá hẳn các mặt đã tan: mặt trong suốt hoàn toàn vẫn ghi chiều sâu và che đen phía sau."""
    if abs(o.get("cut", -1.0) - cut) < 1e-4: return
    bm = bmesh.new(); bm.from_mesh(base); lay = bm.verts.layers.float["d"]
    if cut > 0:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(v[lay] for v in f.verts) <= cut], context="FACES")
    old = o.data; me = bpy.data.meshes.new(o.name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    for m in base.materials: me.materials.append(m)
    o.data = me; o["cut"] = cut
    if old != base: bpy.data.meshes.remove(old)

class Heart:
    def __init__(self):
        P = load()
        atr = ["left_cardiac_atrium", "right_cardiac_atrium"]
        me = shell("heart", list(P.values()))
        def tree(names):
            vs, fs = [], []
            for k in names:
                v, f = P[k]; n = len(vs); vs += v; fs += [[i + n for i in p] for p in f]
            return BVHTree.FromPolygons(vs, fs)
        ta = tree(atr); tv = tree([k for k in P if "ventric" in k])
        apex = max(P["heart_left_ventricle"][0], key=lambda p: p.x - p.z - p.y * .5)
        # phần tâm nhĩ (giữ lại): làm mượt ranh giới để mép không rách nham nhở
        n = len(me.vertices); ev = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ev)
        i, j = ev[0::2], ev[1::2]
        side = np.array([tv.find_nearest(v.co)[3] - ta.find_nearest(v.co)[3] - .002 for v in me.vertices], np.float64)
        side = np.clip(side, -.008, .008)
        deg = np.bincount(i, minlength=n) + np.bincount(j, minlength=n)
        for _ in range(160):
            side = .4 * side + .6 * (np.bincount(i, side[j], n) + np.bincount(j, side[i], n)) / np.maximum(deg, 1)
        kd = KDTree(n)
        for k, v in enumerate(me.vertices): kd.insert(v.co, k)
        kd.balance()
        def order(p):
            """0 ở mỏm tim, 1 sát tâm nhĩ; phần trên (tâm nhĩ) = 9 (giữ lại)."""
            if side[kd.find(p)[1]] > 0: return 9.0
            return max(.02, min(.98, (p - apex).length / .112 + .06 * noise.noise(p * 90)))
        set_d(me, [order(v.co) for v in me.vertices])
        self.mat = dissolving("heart7", "780414", "cc0a20", "ff6450", .68, 1.0); me.materials.clear(); me.materials.append(self.mat)
        self.o = common.inst("heart", me); self.me = me
        self.tree = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons])
        self.coronary(order); self.ghost(me); self.particles(me, order)
        self.bases = [(o, o.data) for o in [self.o] + self.cors]

    def coronary(self, order):
        """Động mạch vành bám mặt ngoài: rãnh trước, rãnh nhĩ thất và các nhánh."""
        self.cor = dissolving("coronary", "c8302a", "ff6a50", "ffd0a8", .9, 1.0); self.cors = []
        front = lambda x, z: (x, -.12, z)
        paths_ = [
            [front(.012, .515), front(.022, .497), front(.032, .478), front(.043, .462), front(.054, .448)],
            [front(.027, .488), front(.042, .484), front(.056, .473), front(.064, .46)],
            [front(.034, .475), front(.048, .463), front(.058, .452)],
            [front(.004, .505), front(-.008, .488), front(-.010, .470), front(-.002, .452), front(.016, .440)],
            [front(-.009, .475), front(.006, .466), front(.018, .452)],
            [front(.022, .497), front(.010, .480), front(.012, .462)]]
        for n, pts in enumerate(paths_):
            fine = geo.spline([W(p) + Vector((0, -.02, 0)) for p in pts], 14)
            surf = []
            for i, p in enumerate(fine):
                wob = Vector((noise.noise(p * 260), 0, noise.noise(p * 260 + Vector((5, 1, 2))))) * .0016
                hit = self.tree.ray_cast(p + wob + Vector((0, -.05, 0)), Vector((0, 1, 0)))
                if hit[0] is None: continue
                surf.append(hit[0] + hit[1] * .0005)
            if len(surf) < 4: continue
            o = geo.tube(f"cor{n}", surf[::3] + [surf[-1]], .00125 if n in (0, 3) else .0008, self.cor, segs=8, n=60,
                         taper=lambda u: 1 - .65 * u)
            set_d(o.data, [order(v.co) for v in o.data.vertices]); self.cors.append(o)

    def ghost(self, me):
        """Bóng mờ quả tim cũ (lúc 'cơ thể chờ một nhịp tim')."""
        self.gm = mats.glass("ghost", "ff6a78", power=1.8, k=.55, fill=.004)
        g = me.copy(); g.materials.clear(); g.materials.append(self.gm); self.go = common.inst("ghost", g)

    def particles(self, me, order, n=5200):
        rng = np.random.default_rng(7)
        polys = [p for p in me.polygons]; area = np.array([p.area for p in polys]); area /= area.sum()
        pts, nor, d = [], [], []
        for i in rng.choice(len(polys), n * 2, p=area):
            p = polys[i]; c = p.center + Vector(rng.uniform(-.0006, .0006, 3).tolist()); o = order(c)
            if o < 1.5: pts.append(c.copy()); nor.append(p.normal.copy()); d.append(o)
            if len(pts) == n: break
        self.pp = np.array(pts, np.float32); self.pn = np.array(nor, np.float32); self.pd = np.array(d, np.float32)
        m = len(pts); self.rnd = rng.uniform(0, 1, (m, 4)).astype(np.float32)
        self.oct = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32)
        faces = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
        allf = [tuple(i * 6 + k for k in f) for i in range(m) for f in faces]
        self.sp = [mats.glow("spark_a", "ff5a48", 1.5), mats.glow("spark_b", "ffc870", 2.2)]
        pm = bpy.data.meshes.new("sparks"); pm.from_pydata([(0, 0, 0)] * (m * 6), [], allf)
        for mt in self.sp: pm.materials.append(mt)
        for i, f in enumerate(pm.polygons): f.material_index = 1 if (i // 8) % 4 == 0 else 0
        self.po = common.inst("sparks", pm)

    def scatter(self, cut, t, dust, born):
        age = np.clip((cut * 1.45 - self.pd) , 0, 1.2); r = self.rnd
        live = (age > 0) & (age < .55 + .5 * r[:, 3])
        k = age ** .8
        swirl = np.stack([np.sin(r[:, 0] * 6.28 + age * 6 + t * 2), np.cos(r[:, 1] * 6.28 + age * 5),
                          np.sin(r[:, 2] * 6.28 + age * 4 + t)], 1)
        far = 1.0 + .9 * born
        pos = self.pp + self.pn * (far * k * (.012 + .05 * r[:, 0]))[:, None] + swirl * (far * k * .016)[:, None]
        pos[:, 2] += k * k * .035; pos[:, 1] -= k * .012
        size = (1.0 + .6 * born) * dust * np.where(live, (.00035 + .0009 * r[:, 1] ** 3) * np.clip(1 - age / 1.1, 0, 1) * np.clip(age * 14, 0, 1), 0)
        co = pos[:, None, :] + self.oct[None] * size[:, None, None]
        self.po.data.vertices.foreach_set("co", co.astype(np.float32).ravel()); self.po.data.update()
        self.po.hide_render = not live.any()

    def set(self, s):
        cut = s["cut"]; b = s["beat"]; show = not s["wrist"]
        for m in (self.mat, self.cor):
            knob(m, "cut", cut * 1.06 if cut > .001 else 0.0); knob(m, "gain", 1.05 + .45 * b)
            knob(m, "alpha", .55 if s["shot"] in (2, 3, 7) else 1.0)
        k = 1 - .07 * b if cut < .5 else 1.0
        for o, base in self.bases:
            trim(o, base, cut * 1.06 if cut > .001 else 0.0)
            o.scale = (k, k, k); o.location = CS * (1 - k); o.hide_render = not show or s["shot"] == 3
        self.scatter(cut, s["t"], s["dust"], s["born"]); self.po.hide_render |= not show
        self.go.hide_render = not show or s["ghost"] < .02
        g = 1.16 - .13 * max(0.0, math.sin(s["t"] * 6.2832)) ** 6
        self.go.scale = (g, g, g); self.go.location = CS * (1 - g); knob(self.gm, "gain", s["ghost"] * (2.2 + 4.0 * (1 - g)))

class Vessels:
    """Động mạch chủ, động mạch phổi, hai tĩnh mạch chủ: phần còn lại nối vào máy."""
    def __init__(self):
        red = common.jelly("aorta", "6a0a18", "c42034", "ff9a86", .42, .95)
        pink = common.jelly("pulm", "17306e", "3a66c8", "a8d4ff", .42, .95)
        vein = common.jelly("cava", "141e58", "30489a", "90b0f0", .36, .9)
        self.objs = []
        def tube(n, pts, r, m, taper=None):
            self.objs.append(geo.tube(n, [W(p) for p in pts], r, m, segs=24, n=90, taper=taper))
        tube("aorta", [(.010, -.030, .492), (.000, -.036, .522), (-.003, -.032, .548), (.010, -.016, .562),
                       (.024, .002, .552), (.030, .014, .522), (.030, .020, .47), (.026, .022, .40)], .0115, red)
        for n, (a, b, c) in enumerate([((-.002, -.028, .556), (-.014, -.022, .59), (-.020, -.018, .64)),
                                       ((.009, -.016, .563), (.012, -.012, .60), (.014, -.008, .65)),
                                       ((.020, -.004, .558), (.040, .000, .59), (.062, .004, .615))]):
            tube(f"br{n}", [a, b, c], .0042, red, lambda u: 1 - .35 * u)
        tube("pt", [(.018, -.042, .502), (.024, -.034, .524), (.028, -.018, .534)], .0110, pink)
        tube("pl", [(.026, -.020, .533), (.046, -.008, .536), (.074, -.002, .530)], .0075, pink, lambda u: 1 - .3 * u)
        tube("pr", [(.026, -.020, .533), (.004, .000, .528), (-.022, .002, .522), (-.050, .000, .512)], .0070, pink,
             lambda u: 1 - .3 * u)
        tube("svc", [(-.022, -.030, .505), (-.024, -.028, .545), (-.026, -.022, .60)], .0085, vein)
        tube("ivc", [(-.016, -.022, .455), (-.016, -.016, .42), (-.014, -.010, .37)], .0100, vein)

    def set(self, s):
        for o in self.objs: o.hide_render = s["wrist"]
