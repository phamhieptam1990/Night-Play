"""Nạp thân người (Blender Human Base Meshes, CC0) và hệ hô hấp (NIH 3DPX-013408, CC BY 4.0)."""
import bpy, bmesh, math
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import mats, geo

BASE = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/mo-hinh"
BODY = BASE + "/human-base-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend"
RESP = BASE + "/013408/1032356.fbx"
FIT = Matrix.Translation((0, -0.008, 1.292)) @ Matrix.Diagonal((0.9, 0.85, 1.0, 1.0))  # hô hấp -> thân (mặt nhìn -Y)
EYE_X, EYE_Z = 0.034, 1.575

def bvh(me):
    return BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons])

def body():
    """Trả về (object, BVH để áp vành ống lên da)."""
    with bpy.data.libraries.load(BODY, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o)
    o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 2
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    hollow(me); close_eyes(me)
    me.materials.clear()
    me.materials.append(mats.glass("skin", "35e6d0", power=2.6, k=.44, fill=.005, dense=.93,
                                   rim2="4aa8ff", spec=.11, skin=True))
    for p in me.polygons: p.use_smooth = True
    return o, bvh(me)

def drop(me, indices):
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in indices], context="FACES"); bm.to_mesh(me); bm.free()

def hollow(me):
    """Bỏ mặt bên trong đầu (khoang miệng, hốc mắt): kính trong suốt sẽ lộ thành khối rối."""
    tree = bvh(me); g = (1 + 5 ** .5) / 2
    dirs = [Vector((math.cos(6.2832 * i / g) * math.sin(a), math.sin(6.2832 * i / g) * math.sin(a), math.cos(a)))
            for i, a in enumerate(math.acos(1 - 2 * (i + .5) / 48) for i in range(48))]
    inside = []
    for p in me.polygons:
        c, n = p.center, p.normal
        if not (1.45 < c.z < 1.64 and abs(c.x) < .065 and c.y < -.01): continue
        eye = ((abs(c.x) - EYE_X) / .019) ** 2 + ((c.z - EYE_Z) / .011) ** 2 < 1 and c.y > -.117
        start = c + n * .0006
        if eye or sum(1 for d in dirs if d.dot(n) > .15 and tree.ray_cast(start, d)[0] is None) <= 2:
            inside.append(p.index)
    drop(me, inside)

def lash_z(dx):
    return EYE_Z - .0012 - .0026 * max(0.0, 1 - (dx / .019) ** 2)

def close_eyes(me):
    """Khép mí: ép khe mắt thành một đường cong, da xung quanh giãn ra lấp kín."""
    H = .019
    for v in me.vertices:
        x, y, z = v.co
        dx = abs(x) - EYE_X; d = z - EYE_Z
        if y > -.095 or abs(dx) > .021 or abs(d) > H: continue
        h = .0085 * math.sqrt(max(0.0, 1 - (dx / .0205) ** 2))
        w = min(1, max(0, abs(dx) - .015) / .006)
        zl = lash_z(dx) * (1 - w) + EYE_Z * w
        v.co.z = zl if abs(d) <= h else zl + math.copysign((abs(d) - h) * H / (H - h), d)
    bm = bmesh.new(); bm.from_mesh(me)  # làm mượt đường mí
    near = [v for v in bm.verts if v.co.y < -.095 and abs(abs(v.co.x) - EYE_X) < .022 and abs(v.co.z - EYE_Z + .003) < .007]
    for _ in range(8): bmesh.ops.smooth_vert(bm, verts=near, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()

def respiratory():
    """dict: lungs, larynx, mucosa, rings (danh sách object), đã tỉa nhánh phế quản ra ngoài phổi."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=RESP)
    new = [o for o in bpy.data.objects if o not in before]
    out = {"lungs": [], "larynx": [], "mucosa": [], "rings": []}
    hilum = Vector((0, -.015, 1.29))
    bpy.context.view_layer.update()
    for o in new:
        if o.type != "MESH": continue
        mw = o.matrix_world.copy(); o.parent = None
        o.data.transform(FIT @ mw); o.matrix_world = Matrix.Identity(4); o.animation_data_clear()
        for p in o.data.polygons: p.use_smooth = True
        n = o.name
        key = "lungs" if "Lung" in n else "rings" if "Tracheal_Cartilage" in n else \
              "mucosa" if "Mucosa" in n or "Trachealis" in n else "larynx"
        out[key].append(o)
        if key in ("rings", "mucosa"):
            cut = [p.index for p in o.data.polygons if abs(p.center.x) > .074 or p.center.z < 1.218
                   or (p.center.z < 1.27 and abs(p.center.y + .012) > .05)]
            if cut: drop(o.data, cut)
        if key == "lungs":
            o.data.transform(Matrix.Translation(-hilum)); o.location = hilum
    return out

def paint(objs, mat):
    for o in objs:
        o.data.materials.clear(); o.data.materials.append(mat)
        for p in o.data.polygons: p.material_index = 0

def centerline(mucosa):
    """Tâm lòng khí quản theo cao độ."""
    vs = [v.co.copy() for o in mucosa if "Mucosa" in o.name for v in o.data.vertices]
    def at(z):
        s = [v for v in vs if abs(v.z - z) < 0.006 and abs(v.x) < 0.022]
        if not s: return Vector((0, -0.02, z))
        return Vector(((min(v.x for v in s) + max(v.x for v in s)) / 2,
                       (min(v.y for v in s) + max(v.y for v in s)) / 2, z))
    return at
