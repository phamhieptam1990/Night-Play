"""Vi khuẩn: cầu khuẩn mọc chùm như chùm nho (màng trong, nhân sáng, có đôi đang phân chia). Không mắt miệng.
Ba vai: 'ban' xanh lá · 'benh' đỏ cam (mầm bệnh, màng sần) · 'mohoi' tím xanh, xếp bộ bốn (ăn mồ hôi)."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, noise
import geo, matsm

ROLE = dict(ban=("7dff6a", "12a060", "eaffc0"), benh=("ff6a2c", "c01c20", "ffd090"), mohoi=("b08cff", "4a18d8", "e8b8ff"))

class Kit:
    """Chất liệu + lưới dùng chung cho một vai; mỗi chùm có bản chất liệu riêng nếu cần chỉnh sáng riêng."""
    def __init__(self, role, tag=""):
        rim, inner, core = ROLE[role]; self.role = role
        self.mem = matsm.membrane(f"mem-{role}{tag}", rim, inner, mott=3.2 if role == "benh" else 2.6)
        self.core = matsm.glowm(f"core-{role}{tag}", core, 1.05, soft=1.6)
        self.halo = matsm.glowm(f"halo-{role}{tag}", rim, .10, soft=3.0)
        self.me_mem = self.ball(f"mm-{role}{tag}", 1.0, 4, self.mem, .10 if role == "benh" else .025)
        self.me_core = self.ball(f"mc-{role}{tag}", .34, 3, self.core, .22)
        self.me_dot = self.ball(f"md-{role}{tag}", .085, 1, self.core, 0)
        self.me_halo = self.ball(f"mh-{role}{tag}", 1.55, 3, self.halo, 0)

    def ball(self, name, r, sub, mat, bump):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        if bump:
            for v in bm.verts:
                v.co *= 1 + bump * noise.noise(v.co * (4.2 / r if self.role == "benh" else 2.0 / r))
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for f in me.polygons: f.use_smooth = True
        me.materials.append(mat)
        return me

def inst(name, me, parent, loc=(0, 0, 0), scale=1.0):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.parent = parent; o.location = loc; o.scale = (scale,) * 3
    return o

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.parent = parent
    return o

def coccus(kit, parent, loc, r, rnd, halo=True):
    e = empty("coc", loc, parent); e.scale = (r,) * 3
    e.rotation_euler = (rnd.random() * 6, rnd.random() * 6, rnd.random() * 6)
    inst("m", kit.me_mem, e); inst("c", kit.me_core, e, (rnd.uniform(-.18, .18), rnd.uniform(-.18, .18), 0))
    for _ in range(5):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * rnd.uniform(.35, .7)
        inst("d", kit.me_dot, e, v, rnd.uniform(.5, 1.2))
    if halo: inst("h", kit.me_halo, e)
    return e

class Dividing:
    """Một tế bào đang tách đôi: hai nửa rời nhau dần, vách sáng ở giữa."""
    def __init__(self, kit, parent, loc, r, rnd, axis=None):
        self.root = empty("div", loc, parent); self.r = r
        a = axis or (rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.2, .4))
        self.a = Vector(a).normalized()
        self.two = [coccus(kit, self.root, (0, 0, 0), r * .93, rnd, False) for _ in range(2)]
        ring = [Vector((math.cos(k / 40 * 6.2832), math.sin(k / 40 * 6.2832), 0)) * r * .72 for k in range(41)]
        q = self.a.to_track_quat("Z", "Y")
        self.sep = geo.tube("sept", [tuple(q @ p) for p in ring], r * .035, kit.core, segs=6, n=80)
        self.sep.parent = self.root
        self.set(.5)

    def set(self, p):
        d = self.r * (.30 + .65 * p)
        for o, s in zip(self.two, (1, -1)): o.location = self.a * d * s
        self.sep.scale = (max(.05, 1 - p * .9),) * 3

def cluster(kit, name, center, n, r, seed, flat=.6, halo=True):
    """Chùm nho: cầu mới bám sát một cầu cũ; flat ép dẹt theo phương đứng. Trả về (gốc, [cầu])."""
    rnd = random.Random(seed); root = empty(name, center); pts = [Vector((0, 0, 0))]
    tries = 0
    while len(pts) < n and tries < 3000:
        tries += 1
        base = pts[rnd.randrange(max(0, len(pts) - 6), len(pts))] if rnd.random() < .5 else rnd.choice(pts)
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1) * flat)).normalized() * r * 1.72
        p = base + v
        if p.z < -r * .2 or any((p - q).length < r * 1.55 for q in pts): continue
        pts.append(p)
    cells = [coccus(kit, root, p, r * rnd.uniform(.82, 1.1), rnd, halo and i % 3 == 0) for i, p in enumerate(pts)]
    return root, cells

def tetrads(kit, name, center, n, r, seed, spread):
    """Cầu khuẩn bộ bốn (kiểu Staphylococcus hominis) rải thành đám."""
    rnd = random.Random(seed); root = empty(name, center); groups = []
    spots = []
    while len(spots) < n:
        p = Vector((rnd.uniform(-spread, spread), rnd.uniform(-spread * .7, spread * .7), rnd.uniform(0, r * 2.2)))
        if all((p - q).length > r * 3.3 for q in spots): spots.append(p)
    for p in spots:
        g = empty("tet", p, root); g.rotation_euler = (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.random() * 6)
        for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            coccus(kit, g, (dx * r * .78, dy * r * .78, 0), r * rnd.uniform(.9, 1.05), rnd, dx == dy == 1)
        groups.append(g)
    return root, groups
