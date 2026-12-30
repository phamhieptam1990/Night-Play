"""Đầu người thủy tinh (Blender Human Base Meshes, CC0) đơn vị cm, gốc ở khe môi; 'jaw' 0..1 mở hàm."""
import paths, bpy, bmesh, math
import numpy as np
from mathutils import Vector
import anatomy, mats

SEAM = Vector((0, -.151, 1.5005))
PIVOT = np.array((0.0, 8.0, 1.0))          # khớp thái dương hàm (cm, so với khe môi)

def base_mesh():
    with bpy.data.libraries.load(anatomy.BODY, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 2
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 1.27 or abs(v.co.x) > .24], context="VERTS")
    bm.to_mesh(me); bm.free()
    ex = anatomy.EYE_X; anatomy.EYE_X = 9.0; anatomy.hollow(me); anatomy.EYE_X = ex
    smooth_eyes(me)
    a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", a)
    a = (a.reshape(-1, 3) - np.array(SEAM, np.float32)) * 100
    me.vertices.foreach_set("co", a.astype(np.float32).ravel()); me.update()
    return me, a.astype(float)

def tps(src, val, at, lam=2e-4):
    """Mặt trơn (thin-plate) y = f(x, z) qua các điểm mẫu."""
    def k(a, b):
        r = np.linalg.norm(a[:, None] - b[None], axis=2); return r * r * np.log(r + 1e-9)
    n = len(src); P = np.c_[np.ones(n), src]
    A = np.block([[k(src, src) + lam * np.eye(n), P], [P.T, np.zeros((3, 3))]])
    w = np.linalg.solve(A, np.r_[val, np.zeros(3)])
    return k(at, src) @ w[:n] + np.c_[np.ones(len(at)), at] @ w[n:]

def smooth_eyes(me):
    """Thay vùng mí (lưới gốc nhiều nếp, nhìn qua kính thành vệt đứt) bằng mảng trơn khép kín, hơi phồng như mí đang nhắm."""
    cz = anatomy.EYE_Z - .0012
    def q(c, s=1.0): return ((abs(c.x) - anatomy.EYE_X) / (.0205 * s)) ** 2 + ((c.z - cz) / (.0120 * s)) ** 2
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < -.06 and q(f.calc_center_median()) < 1], context="FACES")
    for side in (-1, 1):
        def mine(c, s): return c.x * side > 0 and c.y < -.06 and q(c, s) < 1
        edges = [e for e in bm.edges if e.is_boundary and all(mine(v.co, 1.6) for v in e.verts)]
        rim = {v for e in edges for v in e.verts}
        faces = [f for f in bmesh.ops.triangle_fill(bm, edges=edges, use_beauty=True)["geom"] if isinstance(f, bmesh.types.BMFace)]
        made = set(faces)
        for _ in range(4):
            inner = list({e for f in made for e in f.edges if len(e.link_faces) == 2 and all(g in made for g in e.link_faces)
                          and e.calc_length() > .0011})
            if not inner: break
            old = set(bm.faces) - made
            bmesh.ops.subdivide_edges(bm, edges=inner, cuts=1)
            made = set(bm.faces) - old
            bmesh.ops.triangulate(bm, faces=list(made)); made = set(bm.faces) - old
            es = list({e for f in made for e in f.edges if len(e.link_faces) == 2 and all(g in made for g in e.link_faces)})
            bmesh.ops.beautify_fill(bm, faces=list(made), edges=es); made = set(bm.faces) - old
        verts = [v for v in {v for f in made for v in f.verts} if v not in rim]
        for _ in range(12): bmesh.ops.smooth_vert(bm, verts=verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        ring = [v for v in bm.verts if v.co.x * side > 0 and v.co.y < -.085 and 1.25 < q(v.co) < 3.2 and v not in set(verts)]
        ring = ring[:: max(1, len(ring) // 420)]
        near = [v for v in bm.verts if mine(v.co, 1.5)]
        src = np.array([(v.co.x, v.co.z) for v in ring]) * 100; val = np.array([v.co.y for v in ring]) * 100
        fit = tps(src, val, np.array([(v.co.x, v.co.z) for v in near]) * 100, .5) / 100
        for v, y in zip(near, fit):
            w = min(1.0, max(0.0, (2.25 - q(v.co)) / 1.25))       # trong mí theo mặt trơn, ra ngoài chuyển dần về lưới gốc
            v.co.y += (float(y) - v.co.y) * w
            dx = (abs(v.co.x) - anatomy.EYE_X) / .019
            v.co.y -= .0030 * max(0.0, 1 - q(v.co)) ** .7         # nhãn cầu phồng nhẹ
            if abs(dx) < 1:                                       # một nếp khép mí cong, mềm
                z = anatomy.EYE_Z - .0008 - .0042 * (1 - dx * dx)
                v.co.y += .0011 * (1 - dx * dx) ** .5 * math.exp(-((v.co.z - z) / .0012) ** 2)
        print("MẮT", side, len(edges), len(verts))
    holes = [e for e in bm.edges if e.is_boundary and all(v.co.y < 0 and v.co.z > cz - .02 for v in e.verts)]
    if holes: bmesh.ops.holes_fill(bm, edges=holes, sides=24)          # bịt lỗ kim ở đuôi mắt
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])              # hết tam giác lật (chấm đen ở đuôi mắt)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True

def jaw_weight(me, a):
    """Trọng số hàm dưới: giải điều hoà trên lưới (khe môi đã hở nên hai môi tách nhau)."""
    x, y, z = a[:, 0], a[:, 1], a[:, 2]
    low = (z < -1.3) & (z > -5.5) & (y < 2.6) & (np.abs(x) < 3.0)
    low |= (z < -.12) & (z > -1.3) & (y < 1.2) & (np.abs(x) < 1.7)
    high = (z > 2.6) | (y > 9.0) | (z < -13.0) | ((z > .12) & (y < 1.5) & (np.abs(x) < 1.9))
    w = np.where(low, 1.0, 0.0); free = ~(low | high)
    ev = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ev); e = ev.reshape(-1, 2)
    i = np.concatenate([e[:, 0], e[:, 1]]); j = np.concatenate([e[:, 1], e[:, 0]])
    deg = np.maximum(np.bincount(i, minlength=len(a)), 1)
    for _ in range(1400):
        nw = np.bincount(i, weights=w[j], minlength=len(a)) / deg
        w[free] = nw[free]
    return w

class Head:
    def __init__(self, col):
        me, self.rest = base_mesh(); self.w = jaw_weight(me, self.rest)
        self.me = me; self.last = None; self.open_lips(me)
        x, y, z = self.rest.T
        lip = np.exp(-((x / 2.7) ** 4)) * np.exp(-((z + .05) / .72) ** 4) * np.clip((1.9 - y) / 1.2, 0, 1)
        at = me.attributes.new("lip", "FLOAT", "POINT"); at.data.foreach_set("value", lip.astype(np.float32))
        self.mat = self.material(); me.materials.clear(); me.materials.append(self.mat)
        for p in me.polygons: p.use_smooth = True
        self.me = me; self.o = bpy.data.objects.new("head", me); col.objects.link(self.o)
        bpy.context.scene.collection.objects.unlink(self.o) if self.o.name in bpy.context.scene.collection.objects else None
        self.last = None; self.set_jaw(1.0)

    def open_lips(self, me):
        """Bỏ mặt còn nối hai môi (nếu không sẽ kéo thành màng chắn miệng), giữ nguyên số đỉnh."""
        a = self.rest; self.set_jaw(1.0)
        cur = np.empty(len(a) * 3, np.float32); me.vertices.foreach_get("co", cur); cur = cur.reshape(-1, 3)
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        kill = []
        for f in bm.faces:
            ids = [v.index for v in f.verts]; c = cur[ids].mean(0); r = a[ids].mean(0)
            wide = self.w[ids].max() - self.w[ids].min()
            if c[1] < 6.0 and (c[0] / 2.6) ** 2 + ((c[2] + 1.65) / (2.22 if c[2] > -1.65 else 1.95)) ** 2 < 1: kill.append(f)
            elif abs(r[0]) < 2.9 and r[1] < 4.0 and -1.8 < r[2] < 1.6 and wide > .12: kill.append(f)
        bmesh.ops.delete(bm, geom=kill, context="FACES_ONLY"); bm.faces.ensure_lookup_table()
        seen, junk = set(), []                                  # bỏ mảnh vụn rời còn sót quanh miệng
        for f0 in bm.faces:
            if f0 in seen: continue
            part, todo = [f0], [f0]; seen.add(f0)
            while todo:
                for e in todo.pop().edges:
                    for g in e.link_faces:
                        if g not in seen: seen.add(g); part.append(g); todo.append(g)
            if len(part) < 400: junk += part
        bmesh.ops.delete(bm, geom=junk, context="FACES_ONLY"); bm.verts.ensure_lookup_table()
        edge = {}                                               # viền miệng: đỉnh -> hai đỉnh kề trên viền
        for e in bm.edges:
            if e.is_boundary:
                i, j = e.verts[0].index, e.verts[1].index
                if abs(a[i][0]) < 3.6 and a[i][1] < 6 and -3 < a[i][2] < 2:
                    edge.setdefault(i, []).append(j); edge.setdefault(j, []).append(i)
        ids = [i for i, n in edge.items() if len(n) == 2]
        self.rim = (np.array(ids, int), np.array([edge[i][0] for i in ids], int), np.array([edge[i][1] for i in ids], int))
        bm.to_mesh(me); bm.free()
        self.last = None
        me.vertices.foreach_set("co", a.astype(np.float32).ravel())

    def material(self, name="skin9"):
        g = mats.G(name); f = g.facing(); n = g.position(normal=True)
        col = g.mix("40d8e8", "6c8cff", g.range(n["X"], -.6, .6))
        total = g.add(g.mul(g.math("POWER", f, 2.3), .52), .010)
        for d, sharp, s in (((-.55, -.62, .56), 24, .16), ((.72, -.45, .2), 55, .10)):
            total = g.add(total, g.mul(g.math("POWER", g.lambert(d), sharp), s))
        lip = g.attr("lip")                                     # môi: đậm, hồng tím, để luôn đọc ra là miệng
        col = g.mix(col, g.mix("b060c0", "ffc4e8", g.math("POWER", f, 1.6)), g.math("MINIMUM", lip, 1.0))
        total = g.add(total, g.mul(lip, g.add(g.mul(g.math("POWER", g.lambert((-.3, -.7, .6)), 3.0), .34), .13)))
        p = g.position()
        low = g.range(p["Z"], -24.0, -13.0)
        # quanh miệng: da đặc dần (che phần trong, chỉ thấy miệng qua khe hai môi); núm 'solid'
        qx = g.math("DIVIDE", p["X"], 6.0); qz = g.math("DIVIDE", g.math("SUBTRACT", p["Z"], -1.8), 5.2)
        r = g.math("SQRT", g.add(g.mul(qx, qx), g.mul(qz, qz)))
        front = g.range(p["Y"], 3.0, 6.0, 1.0, 0.0)
        near = g.mul(g.range(r, .65, 1.25, 1.0, 0.0), front, g.val("solid", 1.0))
        near = g.math("MAXIMUM", near, g.mul(lip, g.val("solid", 1.0)))
        base = g.mix("0a1438", "1a2a68", g.range(g.lambert((-.4, -.8, .4)), 0.0, 1.0))
        glass = g.mix("000000", col, g.math("MINIMUM", g.mul(total, low, g.val("gain", 1.0)), 1.0))
        em = g.n("ShaderNodeEmission")
        # màu = kính (cộng sáng) + nền da đặc theo độ 'near'
        solidc = g.mix("000000", base, near)
        summ = g.n("ShaderNodeMix", data_type="RGBA", blend_type="ADD"); summ.inputs[0].default_value = 1.0
        g.link(glass, summ.inputs[6]); g.link(solidc, summ.inputs[7]); g.link(summ.outputs[2], em.inputs["Color"])
        tr = g.n("ShaderNodeBsdfTransparent"); g.link(g.mix("f4f4f4", "000000", near), tr.inputs["Color"])
        add = g.n("ShaderNodeAddShader"); g.link(tr.outputs[0], add.inputs[0]); g.link(em.outputs[0], add.inputs[1])
        out = g.n("ShaderNodeOutputMaterial"); g.link(add.outputs[0], out.inputs["Surface"])
        g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True
        g.m.use_transparency_overlap = False
        return g.m

    def set_jaw(self, k):
        k = round(k, 3)
        if k == self.last: return
        self.last = k
        ang = self.w * math.radians(27.0) * k
        q = self.rest - PIVOT; c, s = np.cos(ang), np.sin(ang)
        out = q.copy()
        out[:, 1] = q[:, 1] * c - q[:, 2] * s
        out[:, 2] = q[:, 1] * s + q[:, 2] * c
        out += PIVOT
        x, y, z = self.rest.T        # môi trên nhấc nhẹ, khoé kéo ra
        up = np.exp(-((x / 2.6) ** 4)) * np.exp(-((z - .7) / 1.1) ** 2) * (y < 2.5) * (1 - self.w)
        out[:, 2] += .55 * up * k
        lipk = np.exp(-((z / 1.4) ** 2)) * np.exp(-(((np.abs(x) - 2.3) / 1.1) ** 2)) * (y < 3.5)
        out[:, 0] += np.sign(x) * .45 * lipk * k
        rim = getattr(self, "rim", None)
        if rim is not None:                                     # làm mượt đường viền răng cưa
            i, p, n = rim
            for _ in range(40): out[i] = out[i] * .5 + (out[p] + out[n]) * .25
        self.me.vertices.foreach_set("co", out.astype(np.float32).ravel()); self.me.update()
