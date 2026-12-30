"""Cảnh mẹ và bé: mẹ nhìn nghiêng, cúi áp môi - má vào đỉnh đầu bé; bé sơ sinh quay lưng về máy (chỉ thấy gáy,
chỏm đầu có tóc tơ), đầu lún trong khăn dày cuộn mềm như chiếc nôi. Đốm sáng đi từ môi mẹ sang đầu bé chỗ chạm. Khăn và tóc tơ ở wrap.py."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import common, mats, geo, wrap
from face import load, crop, close_lids, smooth_eyes, glass, place, surface
from shape import ss
from timeline import MOM

SIZE = .635                  # đầu bé cao chừng 57% đầu mẹ

def newborn_head():
    """Đầu người thật (cùng lưới với mẹ) theo tỉ lệ sơ sinh: sọ to tròn, mặt ngắn, má phúng, tai nhỏ, cổ rất ngắn.
    Gốc ở giữa đầu, mặt quay -Y."""
    me = load("GEO-body_female_realistic", 2)
    c = Vector((.033, -.1216, 1.5344))
    close_lids(me, c.x, c.z, -.09); crop(me, 1.44)
    bm = bmesh.new(); bm.from_mesh(me)
    BROW = 1.549
    for v in bm.verts:
        x, y, z = v.co
        cheek = math.exp(-((abs(x) - .044) / .024) ** 2 - ((z - 1.488) / .026) ** 2) * ss((-y - .04) / .03)
        nose = math.exp(-(x / .022) ** 2 - ((z - 1.500) / .026) ** 2) * ss((-y - .105) / .02)
        y -= .016 * cheek; x *= 1 + .30 * cheek                 # má phúng, lộ đường cong nhìn từ sau
        y += max(0.0, -y - .110) * .7 * nose
        x *= 1 + .07 * ss((z - BROW) / .05)
        d = z - BROW; up = ss((d + .030) / .060)                 # đổi tỉ lệ dần qua trán, không để lại gờ
        z = BROW + d * (.66 + .44 * up); y = -.02 + (y + .02) * (1 + .05 * up)
        if abs(x) > .066: x = math.copysign(.066 + (abs(x) - .066) * .8, x)
        v.co = (x, y, z)
    skin = [v for v in bm.verts if abs(v.co.x) < .060]          # làm trơn nếp người lớn, chừa vành tai
    for _ in range(16): bmesh.ops.smooth_vert(bm, verts=skin, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    face = [v for v in bm.verts if v.co.y < -.062 and v.co.z < 1.56]      # không để lộ mắt mũi miệng: chỉ còn đường má
    for _ in range(90): bmesh.ops.smooth_vert(bm, verts=face, factor=.65, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for v in bm.verts:                                              # ép mũi - môi - cằm vào, mờ dần lên trán
        x, y, z = v.co
        if y < -.066:
            k = (1 - (.30 + .55 * ss((abs(x) - .022) / .020))) * ss((1.60 - z) / .06)
            v.co.y = y - (y + .066) * k
    for _ in range(70): bmesh.ops.smooth_vert(bm, verts=skin, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for v in bm.verts: v.co.z += .024 * ss((abs(v.co.x) - .052) / .014) * ss((1.60 - v.co.z) / .03)    # nâng tai
    for v in bm.verts: v.co = (Vector(v.co) - Vector((0, -.022, 1.548))) * SIZE
    skull = [Vector((max(-.0385, min(.0385, v.co.x)), v.co.y, v.co.z)) for v in bm.verts]   # vỏ lồi: hết mặt, hốc trong
    bm.free()
    me = smooth_hull(skull)
    mid = sum((v.co for v in me.vertices), Vector()) / len(me.vertices)
    for v in me.vertices:                                    # đầu trứng: dài về phía chẩm, không tròn vo
        d = v.co - mid
        v.co = mid + Vector((d.x * .97, d.y * (1.20 if d.y > 0 else 1.02), d.z * .93))
    return me

def smooth_hull(points):
    bm = bmesh.new()
    for p in points: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts[:])
    bmesh.ops.delete(bm, geom=[v for v in r["geom_interior"] if isinstance(v, bmesh.types.BMVert)], context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new("hull"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("hull", me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = .0016
    m = o.modifiers.new("s", "SMOOTH"); m.iterations = 90; m.factor = .7
    bpy.context.view_layer.update()
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    lo = [min(v.co[i] for v in out.vertices) for i in range(3)]; hi = [max(v.co[i] for v in out.vertices) for i in range(3)]
    mid = Vector([(a + b) / 2 for a, b in zip(lo, hi)]); rad = Vector([(b - a) / 2 for a, b in zip(lo, hi)])
    for v in out.vertices:                                       # kéo về gần hình trứng cho sọ tròn, má còn phồng
        d = v.co - mid; q = math.sqrt(sum((d[i] / rad[i]) ** 2 for i in range(3)))
        if q > 1e-4: v.co = mid + d * (1 + (.96 / q - 1) * .6)
    for p in out.polygons: p.use_smooth = True
    return out

class Mother:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        rng = random.Random(4)
        mum = load("GEO-body_female_realistic")
        c = Vector((.033, -.1216, 1.5344))                  # tâm mắt đầu nữ (đo từ vật mắt của bộ mô hình)
        close_lids(mum, c.x, c.z, -.09); smooth_eyes(mum, c.x, c.z, -.08, 12); crop(mum, c.z - .30)
        self.mm = glass("mumM", "140c34", "4a3c96", "c8d4ff", "d060c0")
        self.mum = place("mum", mum, self.mm, c.z - .28, c.z - .14)
        pivot = Vector((0, -.02, c.z - .06))
        rot = Matrix.Rotation(math.radians(29), 3, "Y") @ Matrix.Rotation(math.radians(66), 3, "Z")
        loc = Vector((MOM - .045, .02, c.z - .045)) - rot @ pivot
        self.mum.matrix_world = Matrix.Translation(loc) @ rot.to_4x4()
        bpy.context.view_layer.update()
        mw = self.mum.matrix_world
        tree = BVHTree.FromPolygons([mw @ v.co for v in mum.vertices], [p.vertices for p in mum.polygons])
        head = newborn_head()
        turn = Matrix.Rotation(math.radians(-14), 3, "Y") @ Matrix.Rotation(math.radians(-132), 3, "Z")
        pts = [turn @ v.co for v in head.vertices if v.co.z > -.035]
        def depth(center):
            worst = 0.0
            for p in pts[::3]:
                q = center + p
                hit, hn = tree.find_nearest(q)[:2]
                d = (q - hit).length
                if d < .02 and (q - hit).dot(hn) < 0: worst = max(worst, d)
            return worst
        lips = mw @ Vector((0, -.128, c.z - .058))           # môi mẹ: đặt đỉnh đầu bé chạm ngay dưới môi
        way = Vector((.52, 0, -.855))
        center = Vector((lips.x, -.040, lips.z)) + way * .030
        for _ in range(120):                                  # lùi dần khỏi môi tới khi chỉ còn chạm
            if depth(center) <= .0022: break
            center += way * .001
        near = min((center + p for p in pts), key=lambda q: (q - tree.find_nearest(q)[0]).length)
        self.bm = glass("babyM", "2c1430", "b4686c", "ffe0c0", "ff9a60")
        self.head = place("baby", head, self.bm, -1.0, -.9)
        self.head.matrix_world = Matrix.Translation(center) @ turn.to_4x4()
        verts = [turn @ v.co for v in head.vertices]; polys = [list(p.vertices) for p in head.polygons]
        lean = Matrix.Rotation(math.radians(23), 3, "Y") @ Matrix.Rotation(math.radians(-20), 3, "Z")
        self.wm = common.lit("cloth", "241c44", "6e6494", "b4a8c4", "e4d4e4", 1.0, .42)          # vải mờ, không bóng nhựa
        hairm = common.lit("babyhair", "d88868", "ffc4a0", "fff0e0", "ffe8d8", 1.05, .5)
        for o in wrap.swaddle(verts, polys, self.wm, lean) + [wrap.hair(verts, polys, hairm)]:
            o.location = center
        bpy.context.view_layer.update()
        print("MA", tuple(round(x, 4) for x in near - Vector((MOM, 0, 0))),
              "bé", tuple(round(x, 4) for x in center - Vector((MOM, 0, 0))), flush=True)
        self.dots(mum, head, near, rng)
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def dots(self, mum, head, cheek, rng):
        def pts(o, me, n, ok):
            return [o.matrix_world @ (p + nn * .0012) for p, nn in surface(me, rng, n, ok)]
        mw, hw = self.mum.matrix_world, self.head.matrix_world
        cam = Vector((0, -1, 0))
        src = pts(self.mum, mum, 22, lambda p, n: (mw @ p - cheek).length < .060 and (mw.to_3x3() @ n).dot(cam) > .3)
        dst = pts(self.head, head, 22, lambda p, n: (hw @ p - cheek).length < .050 and (hw.to_3x3() @ n).dot(cam) > .3)
        dot = mats.glow("mdot", "ffd27a", 2.4); halo = mats.glow("mhalo", "ffb050", .5, soft=2.0)
        a, b = common.ico("mdot", 2, 1.0, dot), common.ico("mhalo", 2, 1.0, halo)
        self.move = []
        for i, (p, q) in enumerate(zip(src, dst)):
            o, h = common.inst(f"md{i}", a), common.inst(f"mh{i}", b)
            self.move.append((o, h, p, q, i / 22, rng.uniform(0, 6.3)))

    def set(self, s):
        t = s["t"]
        for o, h, p, q, order, ph in self.move:
            u = ss((s["pass"] - order * 1.9) / 1.0)
            pos = p.lerp(q, u); pos.y -= .022 * math.sin(math.pi * u); pos.z += .008 * math.sin(math.pi * u)
            o.location = h.location = pos
            k = (.00075 + .00025 * math.sin(math.pi * u)) * (.75 + .25 * math.sin(t * 4 + ph))
            o.scale = (k,) * 3; h.scale = (k * 3.0,) * 3
