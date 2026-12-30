"""Đầu người thủy tinh (Blender Human Base Meshes, CC0): người lớn ở cảnh đầu/cuối, mẹ và bé; đốm sáng li ti
là dấu hiệu nơi ve ở. Chỉ lấy từ vai trở lên. Cảnh mẹ và bé ở baby.py."""
import paths, bpy, bmesh, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import common, shaders, mats, anatomy, geo
from mats import knob
from shape import ss, gauss
from timeline import ALA

def load(name, level=3):
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = [name]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(level, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); bpy.data.objects.remove(o)
    return me

def crop(me, zmin):
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < zmin or abs(v.co.x) > .27], context="VERTS")
    bm.to_mesh(me); bm.free()

def close_lids(me, ex, ez, front):
    """Khép mí thành đường cong; mép vùng kéo giãn khớp đúng vị trí cũ nên không để lại gờ vuông."""
    H, R = .019, .022
    for v in me.vertices:
        x, y, z = v.co; dx = abs(x) - ex; d = z - ez
        if y > front or abs(dx) >= R or abs(d) >= H: continue
        fade = ss((R - abs(dx)) / .007)
        h = .0085 * math.sqrt(max(0.0, 1 - (dx / .0205) ** 2))
        zl = ez - (.0012 + .0026 * max(0.0, 1 - (dx / .019) ** 2)) * fade
        if abs(d) <= h: new = zl
        else:
            k = (abs(d) - h) / (H - h)
            new = zl + (ez + math.copysign(H, d) - zl) * k
        v.co.z = z + (new - z) * fade

def smooth_eyes(me, ex, ez, front, n=14):
    """Xoa gờ vuông quanh mí đã khép (nhìn như gọng kính)."""
    bm = bmesh.new(); bm.from_mesh(me)
    near = [v for v in bm.verts if v.co.y < front and ((abs(v.co.x) - ex) / .028) ** 2 + ((v.co.z - ez) / .019) ** 2 < 1]
    for _ in range(n): bmesh.ops.smooth_vert(bm, verts=near, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()

def glass(name, dark, mid, rim, rim2, gain=1.0):
    """Mặt kính xanh đêm: khối rõ, viền sáng mảnh, ô da li ti, mờ dần dưới vai (thuộc tính 'u')."""
    g = mats.G(name); f = g.facing()
    lam = g.range(g.lambert((-.55, -.62, .56)), .0, 1.0)
    col = g.mix(dark, mid, g.math("POWER", lam, 1.5))
    back = g.math("POWER", g.lambert((.85, .1, .5)), 2.0)
    col = shaders.add_col(g, col, rim2, g.mul(back, .42))
    col = shaders.add_col(g, col, rim, g.mul(g.math("POWER", f, 3.0), .8))
    col = shaders.add_col(g, col, "f0fbff", shaders.spec(g, (-.45, -.7, .55), 46, .38))
    col = shaders.add_col(g, col, "bfe8ff", shaders.spec(g, (.3, -.9, .3), 90, .16))
    tc = g.n("ShaderNodeTexCoord")
    vo = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.inputs["Scale"].default_value = 800
    g.link(tc.outputs["Object"], vo.inputs["Vector"])
    cd = g.n("ShaderNodeCameraData")
    near = g.range(cd.outputs["View Distance"], .10, .55, 1.0, 0.0)
    col = shaders.add_col(g, col, "7ac8ff", g.mul(g.range(vo.outputs["Distance"], 0.0, .09, 1.0, 0.0), near, .09))
    col = g.mix("000000", col, g.mul(g.attr("u"), g.val("gain", gain)))
    return shaders.finish(g, col)

def place(name, me, mat, lo, hi):
    a = me.attributes.new("u", "FLOAT", "POINT")
    a.data.foreach_set("value", [ss((v.co.z - lo) / (hi - lo)) for v in me.vertices])
    me.materials.clear(); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def adult_male(level=3):
    me = load("GEO-body_male_realistic", level)
    anatomy.hollow(me); close_lids(me, anatomy.EYE_X, anatomy.EYE_Z, -.095); smooth_eyes(me, anatomy.EYE_X, anatomy.EYE_Z, -.085, 8); crop(me, 1.27)
    return me

def surface(me, rng, n, ok):
    """Điểm ngẫu nhiên trên lưới thỏa 'ok(p, pháp tuyến)', có trọng số theo diện tích."""
    cand = [p for p in me.polygons if ok(p.center, p.normal)]
    pick = rng.choices(cand, weights=[p.area for p in cand], k=n)
    return [(Vector(p.center), Vector(p.normal)) for p in pick]

def speck_zone(c, n):
    """Mũi, hai cánh mũi, má trong, trán giữa."""
    if n.y > -.15 or c.y > -.06: return False
    nose = abs(c.x) < .022 and 1.512 < c.z < 1.575 and c.y < -.108
    brow = abs(c.x) < .045 and 1.610 < c.z < 1.650
    cheek = .018 < abs(c.x) < .046 and 1.515 < c.z < 1.552
    return nose or brow or cheek

class Face:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        me = adult_male()
        rng = random.Random(8)
        pts = surface(me, rng, 150, speck_zone)
        self.mat = glass("faceM", "040a20", "183a72", "7fe4ff", "6a5cf0")
        self.head = place("faceHead", me, self.mat, 1.30, 1.43)
        self.head.data = me
        dot = mats.glow("speck", "ffd27a", 2.2); halo = mats.glow("speckh", "ffb050", .55, soft=2.0)
        a, b = common.ico("speck", 2, 1.0, dot), common.ico("speckh", 2, 1.0, halo)
        self.dot, self.halo = dot, halo; self.specks = []
        anchor = Vector(ALA)
        for i, (p, n) in enumerate(pts):
            o = common.inst(f"sp{i}", a); h = common.inst(f"sph{i}", b)
            o.location = h.location = p + n * .0007
            self.specks.append((o, h, rng.uniform(.00045, .00085), rng.uniform(0, 6.3), (p - anchor).length))
        # miệng một lỗ chân lông ở cánh mũi: nơi máy lao vào
        hit, nor, _, _ = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons]).find_nearest(anchor)
        self.ringm = mats.glow("alar", "8ae0ff", 1.0, soft=1.6)
        q = nor.to_track_quat("Z", "Y")
        ring = [hit + nor * .0006 + q @ Vector((math.cos(k / 24 * 6.2832) * .0021, math.sin(k / 24 * 6.2832) * .0021, 0))
                for k in range(27)]
        self.ring = geo.tube("alaring", ring, .00022, self.ringm, segs=8, n=64)
        hole = common.lit("alahole", "010414", "020820", "0a1840", "2a60a0", 1.0, .2)
        self.hole = geo.sphere("alapore", hit + nor * .0001, .0018, hole, 3, (1, 1, 1))
        self.hole.rotation_mode = "QUATERNION"; self.hole.rotation_quaternion = q; self.hole.scale = (1, 1, .22)
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t, spread = s["t"], s["spread"]
        for o, h, r, ph, d in self.specks:
            tw = .72 + .28 * math.sin(t * 3.1 + ph)
            reach = ss((spread * .12 - d + .022) / .02)       # đốm xa cánh mũi chỉ hiện khi "lan khắp"
            k = r * s["dots"] * tw * (.45 + .55 * reach)
            o.scale = (k,) * 3; h.scale = (k * 2.8,) * 3
        for o in (self.ring, self.hole): o.hide_render = s["ala"] < .02
        knob(self.ringm, "gain", 1.0 * s["ala"])
