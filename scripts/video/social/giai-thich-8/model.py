"""Dựng một lần mô hình từ BodyParts3D (CC BY 4.0) -> human-8/model.blend: da có mí khép, áo len thủy tinh, quần,
cơ (có hướng thớ), xương, não, vùng dưới đồi, thận, tuyến thượng thận, tim, cơ lưng rộng dựng thêm.
  Blender -b --factory-startup --python model.py"""
import bpy, bmesh, json, math, os, sys, collections, re
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import paths, parts, sheets

B = paths.BASE + "/mo-hinh/bp3d/"
OBJ = B + "obj/isa_BP3D_4.0_obj_99/"

def rows(f): return [l.rstrip("\n").split("\t") for l in open(B + f)][1:]

def load(ids):
    """Nạp nhiều tệp obj -> [(mã, đỉnh (N,3) mét, mặt)]."""
    out = []
    for f in ids:
        path = OBJ + f + ".obj"
        if not os.path.exists(path): continue
        v, faces = [], []
        for l in open(path):
            if l.startswith("v "): v.append(l.split()[1:4])
            elif l.startswith("f "): faces.append([int(x.split("/")[0]) - 1 for x in l.split()[1:]])
        out.append((f, np.array(v, np.float64) * .001, faces))
    return out

def make(name, verts, faces):
    me = bpy.data.meshes.new(name); me.from_pydata(verts.tolist(), [], faces); me.validate()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def merge(name, parts):
    verts, faces, n = [], [], 0
    for _, v, f in parts:
        verts.append(v); faces += [[i + n for i in face] for face in f]; n += len(v)
    return make(name, np.concatenate(verts), faces)

def decimate(o, ratio):
    if ratio >= 1: return o
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = ratio
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    old = o.data; o.modifiers.clear(); o.data = me; bpy.data.meshes.remove(old)
    return o

def coords(me):
    a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", a); return a.reshape(-1, 3).astype(float)

def put(me, a): me.vertices.foreach_set("co", a.astype(np.float32).ravel()); me.update()

# ---------- da: lấp hốc mắt, làm phẳng chỗ kín, làm mượt
def skin():
    o = merge("skin", load(json.load(open(B + "sel.json"))["skin"]))
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.00002)
    # da BodyParts3D là vỏ hai lớp: bỏ lớp trong (tia từ mặt không thoát được ra ngoài)
    bm.normal_update(); bm.faces.ensure_lookup_table()
    tree = BVHTree.FromBMesh(bm); g = (1 + 5 ** .5) / 2
    dirs = [Vector((math.cos(6.2832 * i / g) * math.sin(a), math.sin(6.2832 * i / g) * math.sin(a), math.cos(a)))
            for i, a in enumerate(math.acos(1 - 2 * (i + .5) / 40) for i in range(40))]
    inner = []
    for f in bm.faces:
        n = f.normal; start = f.calc_center_median() + n * .0004; free = 0
        for d in dirs:
            if d.dot(n) > .2 and tree.ray_cast(start, d)[0] is None:
                free += 1
                if free > 1: break
        if free <= 1: inner.append(f)
    bmesh.ops.delete(bm, geom=inner, context="FACES")
    print("bỏ mặt trong", len(inner))
    seen, comps = set(), []
    for v in bm.verts:
        if v in seen: continue
        stack, comp = [v], [v]; seen.add(v)
        while stack:
            a = stack.pop()
            for e in a.link_edges:
                b = e.other_vert(a)
                if b not in seen: seen.add(b); stack.append(b); comp.append(b)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    bmesh.ops.delete(bm, geom=[v for c in comps[1:] for v in c], context="VERTS")
    edges = [e for e in bm.edges if e.is_boundary]
    eyes = []
    for sgn in (1, -1):
        vs = {v for e in edges for v in e.verts if v.co.x * sgn > .008 and v.co.z > 1.50 and v.co.y < -.12}
        if vs:
            c = sum((v.co for v in vs), Vector()) / len(vs)
            eyes.append((list(c), max(v.co.x for v in vs) - min(v.co.x for v in vs),
                         [list(v.co) for v in vs]))
    filled = bmesh.ops.holes_fill(bm, edges=edges, sides=0)["faces"]
    tri = bmesh.ops.triangulate(bm, faces=filled)["faces"]
    inner = list({e for f in tri for e in f.edges if not all(len(v.link_edges) == 0 for v in e.verts)})
    bmesh.ops.subdivide_edges(bm, edges=inner, cuts=2, use_grid_fill=True)
    near = [v for v in bm.verts if any((v.co - Vector(e[0])).length < .024 for e in eyes)]
    for _ in range(34): bmesh.ops.smooth_vert(bm, verts=near, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    groin = [v for v in bm.verts if abs(v.co.x) < .085 and .66 < v.co.z < .93 and v.co.y < -.09]
    for v in groin: v.co.y = max(v.co.y, -.135 + .03 * abs(v.co.x) / .085)
    for _ in range(25): bmesh.ops.smooth_vert(bm, verts=groin, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mids = parts.lids(bm, [e[0] for e in eyes])
    eyes = [(m, e[1], e[2]) for m, e in zip(mids, eyes)]
    bm.to_mesh(me); bm.free()
    parts.weld(o); me = o.data
    for p in me.polygons: p.use_smooth = True
    json.dump([(e[0], e[1], e[2]) for e in eyes], open(paths.WORK + "/eyes.json", "w"))
    return o

def shell(src, name, keep, offset, smooth_n):
    """Mảnh vải: lấy vùng da thoả keep(toạ độ), đẩy ra theo pháp tuyến và làm mượt."""
    bm = bmesh.new(); bm.from_mesh(src.data)
    k = keep(np.array([v.co for v in bm.verts]))
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[v for v, ok in zip(bm.verts, k) if not ok], context="VERTS")
    for _ in range(160):      # viền vải (cổ, gấu, cổ tay) cho trơn, không răng cưa theo mặt lưới
        new = {}
        for v in bm.verts:
            nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
            if len(nb) == 2: new[v] = v.co * .4 + (nb[0].co + nb[1].co) * .3
        for v, c in new.items(): v.co = c
    for _ in range(smooth_n):
        inner = [v for v in bm.verts if not v.is_boundary]
        bmesh.ops.smooth_vert(bm, verts=inner, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for _ in range(12):       # gọt tai nhọn: mặt có từ hai cạnh biên
        ears = [f for f in bm.faces if sum(e.is_boundary for e in f.edges) >= 2]
        if not ears: break
        bmesh.ops.delete(bm, geom=ears, context="FACES")
    todo = {e for e in bm.edges if e.is_boundary}   # vá lỗ nhỏ (vòng biên ngắn), giữ cổ áo/gấu
    while todo:
        e = todo.pop(); loop, stack = [e], [e]
        while stack:
            for v in stack.pop().verts:
                for f in v.link_edges:
                    if f in todo: todo.remove(f); loop.append(f); stack.append(f)
        if len(loop) < 90: bmesh.ops.holes_fill(bm, edges=loop, sides=0)
    seen = set()                                   # bỏ mảnh vụn rời
    for v in list(bm.verts):
        if v in seen: continue
        stack, comp = [v], [v]; seen.add(v)
        while stack:
            for e in stack.pop().link_edges:
                for b in e.verts:
                    if b not in seen: seen.add(b); stack.append(b); comp.append(b)
        if len(comp) < 1500: bmesh.ops.delete(bm, geom=comp, context="VERTS")
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * offset
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def shirt_keep(p):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    d = np.sqrt((p[:, 0] / .072) ** 2 + ((y + .074) / .080) ** 2)      # cổ áo tròn liền, không góc nhọn
    top = 1.335 + .080 * np.clip((d - .85) / .8, 0, 1)
    hole = np.interp(z, [.93, 1.18, 1.26, 1.33, 1.40], [.162, .150, .126, .136, .152])      # lỗ tay áo trơn
    return (z > .93) & (x < hole) & (z < top)

def pants_keep(p): return (p[:, 2] > .40) & (p[:, 2] < .945) & (np.abs(p[:, 0]) < .178)

# ---------- cơ
def muscles():
    d = collections.defaultdict(set); names = collections.defaultdict(list)
    for c, n, f in rows("isa_element_parts.txt"): d[n].add(f); names[f].append(n)
    ids = sorted(set(json.load(open(B + "sel.json"))["muscle"]) | d.get("head of muscle organ", set()))
    groups = collections.defaultdict(list)
    for f, v, faces in load(ids):
        name = min(names[f], key=lambda n: (len(d[n]), -len(n)))
        if name.startswith("zone of"): continue
        c = v.mean(0)
        if c[2] < .50 or (abs(c[0]) > .2 and c[2] < .80): continue
        if re.search("pectoralis major", name): g = "pec"
        elif "pectoralis" in name: g = "deep"
        elif "trapezius" in name: g = "trap"
        elif re.search("external oblique|serratus anterior|intercostal|transversus thor", name): g = "trunk"
        elif re.search("rhomboid|spinalis|longissimus|iliocostalis|teres major|teres minor|infraspinatus|serratus posterior|levator scap", name):
            g = "back"
        elif re.search("deltoid", name): g = "delt"
        elif abs(c[0]) > .17 and c[2] < 1.29: g = "fore" if c[2] < 1.03 else "upper"
        elif c[2] > 1.44: continue
        elif c[2] > 1.42: g = "face"
        elif c[2] > 1.33: g = "neck"
        elif c[2] < .88: g = "leg"
        else: g = "deep"
        if g in ("upper", "fore"): g += "_l" if c[0] > 0 else "_r"
        # hướng thớ: trục chính của từng bó
        q = v - c; _, _, vt = np.linalg.svd(q[:: max(1, len(q) // 1500)], full_matrices=False)
        fib = q @ vt.T
        groups[g].append((f, v, faces, fib, name))
    for n in ("pec", "trap", "delt"): groups.pop(n, None)          # ba cơ này dựng tấm trơn trong sheets.py
    out = []
    for g, group in groups.items():
        o = merge("mus_" + g, [(p[0], p[1], p[2]) for p in group])
        fib = np.concatenate([p[3] * np.array((14.0, 420.0, 420.0)) + i * 7.3 for i, p in enumerate(group)])
        a = o.data.attributes.new("fib", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", fib.astype(np.float32).ravel())
        u = np.concatenate([(p[3][:, 0] - p[3][:, 0].min()) / max(1e-6, np.ptp(p[3][:, 0])) for p in group])
        a = o.data.attributes.new("u", "FLOAT", "POINT"); a.data.foreach_set("value", u.astype(np.float32))
        rest = o.data.attributes.new("part", "FLOAT", "POINT")
        rest.data.foreach_set("value", np.concatenate([np.full(len(p[1]), i, np.float32) for i, p in enumerate(group)]))
        target = {"pec": 90000, "trunk": 130000, "back": 110000}.get(g, 30000)
        decimate(o, target / len(o.data.polygons))
        out.append(o); print("cơ", g, len(group), len(o.data.polygons))
    return out

def lats(sk):
    """BodyParts3D 4.0 không có cơ lưng rộng: dựng tấm cơ hình quạt nằm ngay dưới da lưng, hai bên."""
    tree = BVHTree.FromPolygons([v.co for v in sk.data.vertices], [p.vertices for p in sk.data.polygons])
    def back(x, z):
        hit = tree.ray_cast(Vector((x, .4, z)), Vector((0, -1, 0)))[0]
        return (hit.y - .011) if hit else -.02
    out = []
    for s in (1, -1):
        nu, nv = 60, 70; verts = np.zeros((nv * nu, 3)); fib = np.zeros((nv * nu, 3)); us = np.zeros(nv * nu); faces = []
        for j in range(nv):
            a = j / (nv - 1)          # 0 mép trên (đốt ngực 7) .. 1 mép dưới (mào chậu)
            if a < .7: ox, oz = .012, 1.185 - a / .7 * .185
            else: ox, oz = .012 + (a - .7) / .3 * .095, 1.000 - (a - .7) / .3 * .030
            for i in range(nu):
                u = i / (nu - 1); e = u ** .8
                tx, tz = .158 - .006 * a, 1.252 - .035 * a
                x = ox + (tx - ox) * e + .030 * math.sin(math.pi * u) * a
                z = oz + (tz - oz) * (u ** 1.5)
                verts[j * nu + i] = (s * x, back(s * min(x, .150), z) - .004 * (u > .85), z)
                fib[j * nu + i] = (u * 3.0, a * 75, 0); us[j * nu + i] = u
        for j in range(nv - 1):
            for i in range(nu - 1):
                a = j * nu + i; q = (a, a + 1, a + nu + 1, a + nu); faces.append(q if s < 0 else q[::-1])
        g = verts.reshape(nv, nu, 3).copy()
        for _ in range(30): g[1:-1, 1:-1] = (g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]) / 4
        verts = g.reshape(-1, 3)
        uu, aa = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv))
        soft = np.clip(np.minimum.reduce([uu / .25, (1 - uu) / .2, aa / .22, (1 - aa) / .3]), 0, 1)
        o = make(f"mus_lats{'_l' if s > 0 else '_r'}", verts, faces)
        parts.attr(o, "soft", soft.ravel())
        at = o.data.attributes.new("fib", "FLOAT_VECTOR", "POINT"); at.data.foreach_set("vector", fib.astype(np.float32).ravel())
        at = o.data.attributes.new("u", "FLOAT", "POINT"); at.data.foreach_set("value", us.astype(np.float32))
        out.append(o)
    return out

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = json.load(open(B + "sel.json"))
    sk = skin()
    w = parts.arm_weights(sk); parts.attr(sk, "armw", w)
    c = parts.coords(sk); parts.attr(sk, "hand", w * np.clip((.875 - c[:, 2]) / .04, 0, 1))
    shell(sk, "shirt", shirt_keep, .0075, 14); shell(sk, "pants", pants_keep, .0065, 10)   # áo thừa hưởng 'armw'
    mus = muscles() + lats(sk) + [sheets.build(n, sk, make, parts.attr) for n in ("pec", "trap", "delt")]
    parts.spread(sk, w, [o for o in mus if o.name.startswith("mus_delt")])
    pants = bpy.data.objects["pants"]; pants.data.attributes["armw"].data.foreach_set("value", np.zeros(len(pants.data.vertices), np.float32))
    for o in mus:
        if o.name.startswith(("mus_upper", "mus_fore")): parts.attr(o, "armw", np.ones(len(o.data.vertices)))
    for name, ids, target in (("brain", S["brain"], 160000), ("bone", S["bone"], 140000), ("hypo", S["hypo"], 9000),
                              ("kidney", S["kidney"], 20000), ("adrenal", S["adrenal"], 14000)):
        o = merge(name, load(ids)); decimate(o, target / max(1, len(o.data.polygons)))
        print(name, len(o.data.polygons))
    low = ["FJ%d" % k for k in list(range(1253, 1261)) + list(range(1268, 1275))] + ["FJ3289"]
    high = ["FJ1252"] + ["FJ%d" % k for k in list(range(1261, 1268)) + list(range(1275, 1282))]
    for name, ids in (("teeth_lo", low), ("teeth_up", high)):
        o = merge(name, load(ids)); decimate(o, 24000 / len(o.data.polygons)); print(name, len(o.data.polygons))
    heart = [r[2] for r in rows("partof_element_parts.txt") if r[1] == "heart"]
    o = merge("heart", load(heart)); decimate(o, 60000 / len(o.data.polygons))
    for n in ("skin", "shirt"): parts.smooth_pose(bpy.data.objects[n])
    bpy.ops.wm.save_as_mainfile(filepath=paths.WORK + "/model.blend", compress=True)
    print("XONG model", [(o.name, len(o.data.vertices)) for o in bpy.data.objects][:3])

main()
