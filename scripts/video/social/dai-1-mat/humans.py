"""Người thủy tinh: mắt mở thật (mống mắt chi tiết trong khe mí), mặt cận một mắt mở, người trước gương."""
import paths, bpy, bmesh, math
from mathutils import Matrix, Vector
import geo, mats, bl, anatomy, eye, figures

ES = .012                                   # 1 đơn vị mắt = 12 mm
LID = lambda x: .60 * max(0.0, 1 - (x / 1.2) ** 2)

def empty(name, loc=(0, 0, 0), scale=1.0, rz=0.0, parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.scale = (scale,) * 3; o.rotation_euler = (0, 0, rz); o.parent = parent
    return o

def grouped(fn, parent):
    """Gọi fn() dựng vật quanh gốc rồi gắn tất cả vào parent; trả về (vật, chất liệu)."""
    before = set(bpy.data.objects); fn()
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.parent is None: o.parent = parent
    ms = {m for o in new if getattr(o, "data", None) and hasattr(o.data, "materials") for m in o.data.materials if m}
    return new, ms

def open_eye(center, rz=0.0, dim=1.0, lid=True):
    """Mắt mở trong khe mí: lòng trắng (đục), mống mắt + đồng tử, mí và lông mi. -> (empty mống mắt, vật, chất liệu)."""
    root = empty("eyeroot", center, ES, rz)
    inner = empty("iris", parent=root)
    def sclera():
        nx, nz = 48, 16; verts, faces = [], []
        X = 1.2 if lid else 1.65                       # da đục: lòng trắng rộng hơn khe mí, phần thừa bị che
        for i in range(nx + 1):
            x = -X + 2 * X * i / nx
            for j in range(nz + 1):
                z = (LID(x) if lid else 1.0) * (-1 + 2 * j / nz)
                R = 1.55 if lid else 3.2
                verts.append(Vector((x, R - 1.02 - math.sqrt(max(.05, R * R - x * x - z * z)), z)))
        for i in range(nx):
            for j in range(nz):
                a = i * (nz + 1) + j
                faces.append((a, a + nz + 1, a + nz + 2, a + 1))
        geo.mesh_from("scl", verts, faces, bl.lit("sclw", "143448", "4a86a0", "cdeef8", "123450", .90 * dim, .75))
    def lids():
        up = [Vector((x, .50 - math.sqrt(max(0, 1.58 ** 2 - x * x - LID(x) ** 2)), LID(x))) for x in
              [-1.2 + .08 * i for i in range(31)]]
        lo = [Vector((p.x, p.y, -p.z * .92)) for p in up]
        bl.curve(up, .045, bl.lit("lash", "010610", "041222", "0c2a44", "1a5070", dim, .4))
        bl.curve([p + Vector((0, -.02, .05)) for p in up], .012, mats.glow("lidu", "9fe0ff", .38 * dim))
        bl.curve(lo, .022, mats.glow("lidl", "8ad0ff", .24 * dim))
    def iris():
        old = eye.IRIS_Y; eye.IRIS_Y = -1.035
        eye.iris(gain=.85 * dim); eye.IRIS_Y = old
        for p, r, k in (((.11, -1.14, .14), .040, 1.3), ((-.09, -1.12, -.07), .016, .8)):
            geo.sphere("catch", p, r, mats.glow("catch", "ffffff", k * dim))
    objs, ms = grouped(sclera, root)
    for fn, par in ((lids, root), (iris, inner)) if lid else ((iris, inner),):
        o, m = grouped(fn, par); objs += o; ms |= m
    return inner, objs, ms

def hollow(me):
    """Bỏ mặt bên trong đầu (như anatomy.hollow) nhưng KHÔNG mở hốc mắt: mắt nhắm giữ nguyên da."""
    tree = anatomy.bvh(me); g = (1 + 5 ** .5) / 2
    dirs = [Vector((math.cos(6.2832 * i / g) * math.sin(a), math.sin(6.2832 * i / g) * math.sin(a), math.cos(a)))
            for i, a in enumerate(math.acos(1 - 2 * (i + .5) / 48) for i in range(48))]
    inside = []
    for p in me.polygons:
        c, n = p.center, p.normal
        if not (1.45 < c.z < 1.64 and abs(c.x) < .065 and c.y < -.01): continue
        start = c + n * .0006
        if sum(1 for d in dirs if d.dot(n) > .15 and tree.ray_cast(start, d)[0] is None) <= 2: inside.append(p.index)
    anatomy.drop(me, inside)

def head_mesh(levels=3):
    with bpy.data.libraries.load(anatomy.BODY, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(levels, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    return me

def face_mesh():
    """Mặt da liền (mắt nhắm), rồi khoét đúng khe mí mắt trái của người (x>0). -> (lưới, cây tia của mặt liền)."""
    me = head_mesh()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 1.28], context="VERTS"); bm.to_mesh(me); bm.free()
    anatomy.close_eyes(me)
    bm = bmesh.new(); bm.from_mesh(me)                        # chia mịn vùng mắt rồi xoá nếp mí nhắm
    oval = lambda p, a, b: p.y < -.06 and ((p.x - anatomy.EYE_X) / (a * ES)) ** 2 + ((p.z - anatomy.EYE_Z) / (b * ES)) ** 2 < 1
    es = [e for e in bm.edges if oval((e.verts[0].co + e.verts[1].co) / 2, 2.1, 1.4)]
    bmesh.ops.subdivide_edges(bm, edges=es, cuts=2, use_grid_fill=True)
    near = [v for v in bm.verts if oval(v.co, 2.0, 1.3)]
    for _ in range(120): bmesh.ops.smooth_vert(bm, verts=near, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    base = anatomy.bvh(me)                                    # mặt liền, lấy độ sâu cho mí
    ids = [p.index for p in me.polygons if p.center.y < -.03 and abs(p.center.x - anatomy.EYE_X) < 1.2 * ES
           and abs(p.center.z - anatomy.EYE_Z) < LID((p.center.x - anatomy.EYE_X) / ES) * ES]
    anatomy.drop(me, ids)
    bm = bmesh.new(); bm.from_mesh(me)                        # nắn mép khe mắt theo đúng đường mí
    for v in {v for e in bm.edges if e.is_boundary for v in e.verts}:
        dx = (v.co.x - anatomy.EYE_X) / ES; dz = (v.co.z - anatomy.EYE_Z) / ES
        if v.co.y < -.085 and abs(dx) < 1.45 and abs(dz) < .9:
            x = max(-1.2, min(1.2, dx))
            v.co.x = anatomy.EYE_X + x * ES; v.co.z = anatomy.EYE_Z + math.copysign(LID(x), dz) * ES
            v.co.y = front_y(base, v.co.x, v.co.z, v.co.y)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True; p.material_index = 0
    return me, base

def front_y(tree, x, z, default=-.108):
    h = tree.ray_cast(Vector((x, -.3, z)), Vector((0, 1, 0)))[0]
    return h.y if h is not None and h.y < -.07 else default

def lid_rim(tree, mat):
    """Bờ mí: từ mép khe mắt cuộn vào sát lòng trắng."""
    C = Vector((anatomy.EYE_X, -.0995, anatomy.EYE_Z)); na = 240
    verts, faces = [], []
    for i in range(na):
        a = i / na * 6.283185; cs, sn = math.cos(a), math.sin(a)
        x, z = 1.2 * cs, math.copysign(.6 * sn * sn, sn)
        sy = C.y + (2.18 - math.sqrt(max(.05, 10.24 - x * x - z * z))) * ES      # mặt lòng trắng
        px, pz = C.x + x * ES, C.z + z * ES
        verts.append(Vector((px, min(front_y(tree, px, pz), sy - .0004), pz)))
        verts.append(Vector((C.x + x * .985 * ES, sy - .00012, C.z + z * .985 * ES)))
    for i in range(na):
        p, q = i * 2, (i + 1) % na * 2
        faces.append((p, p + 1, q + 1, q))
    me = bpy.data.meshes.new("rim"); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    return geo.obj("lidrim", me, mat)

def skin_lids(tree):
    """Mí và hàng mi đặt sát trên da (bắn tia vào mặt) quanh hốc mắt mở."""
    C = Vector((anatomy.EYE_X, 0, anatomy.EYE_Z))
    def path(sign, off, k=1.0):
        out = []
        for i in range(41):
            x = -1.2 + .06 * i; p = C + Vector((x * ES * k, 0, sign * (LID(x) + off) * ES))
            hits = [tree.ray_cast(Vector((p.x, -.3, p.z + d * ES)), Vector((0, 1, 0)))[0] for d in (sign * .08, sign * .2)]
            ys = [h.y for h in hits if h is not None and h.y < -.085]
            out.append(Vector((p.x, (min(ys) if ys else -.108) - .0009, p.z)))
        for _ in range(3):
            out = [out[0]] + [(out[i - 1] + out[i] * 2 + out[i + 1]) / 4 for i in range(1, 40)] + [out[-1]]
        return out
    taper = [max(0.0, min(1.0, i / 7, (40 - i) / 7)) for i in range(41)]
    a = bl.curve(path(1, .05), .075 * ES, bl.lit("lash2", "010610", "03101e", "0a2238", "16486a", 1.0, .4), taper)
    b = bl.curve(path(1, .12), .014 * ES, mats.glow("lidu2", "9fe8ff", .55), taper)
    c = bl.curve(path(-1, .05), .028 * ES, mats.glow("lidl2", "8ad8ff", .30), taper)
    d = bl.curve(path(1, .42, 1.05), .012 * ES, mats.glow("crease2", "7ac8ff", .20), taper)
    return [a, b, c, d]

def mirror(plane=-.46):
    """Người trước gương: CHỈ hình trong gương có mắt. -> (mống mắt của hình, điểm giữa hai mắt)."""
    near = figures.body_mesh()                                    # mắt nhắm + da đục: không lộ gì qua gáy
    geo.obj("body", near, bl.lit("nearskin", "030c18", "0a2a48", "17546e", "46b8dc", .95, .9))
    me = figures.body_mesh(eyes_open=True)
    ref = me.copy(); ref.transform(Matrix.Diagonal((1, -1, 1, 1))); ref.flip_normals()
    o = geo.obj("reflect", ref, figures.skin("refskin", 1.0)); o.location = (0, 2 * plane, 0)
    bpy.data.meshes.remove(me)
    irises = []
    for s in (1, -1):
        c = Vector((s * anatomy.EYE_X, 2 * plane + .0995, anatomy.EYE_Z))
        irises.append(open_eye(c, math.pi, 1.0)[0])
    frame = [(x, plane, z) for x, z in ((-.40, 1.02), (.34, 1.02), (.34, 1.86), (-.40, 1.86))]
    bl.curve(frame, .0075, mats.glow("frame", "9fdcff", .65), closed=True)
    bl.curve([(x * 1.035, plane, 1.44 + (z - 1.44) * 1.03) for x, _, z in frame], .003,
             mats.glow("frame2", "5ab0ff", .40), closed=True)
    geo.mesh_from("pane", frame, [(0, 1, 2, 3)], mats.glow("pane", "6ab8ff", .008))
    return irises, Vector((0, 2 * plane + .11, anatomy.EYE_Z))
