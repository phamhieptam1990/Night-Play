"""Đồ dùng Blender của Video 9: chất liệu mô (sáng theo hướng + viền + chìm dần theo chiều sâu), lưới loft/ống/cầu."""
import paths, bpy, bmesh, math
from mathutils import Vector, noise
import mats

def V(*a): return Vector(a)

def tissue(name, dark, mid, light, rim, rimk=.7, spec=.35, fog=None, fogc="07102a", alpha=False, pit=None, mottle=0.0, rimp=2.6, spot=None, lipc=None, lipk=.34):
    """fog = (y0, y1): chìm vào màu sâu theo trục Y thế giới. pit: màu cho chỗ lõm (thuộc tính 'pit'). Núm: gain, alpha."""
    g = mats.G(name); lam = g.lambert((-.45, -.75, .55))
    col = g.mix(dark, mid, g.range(lam, 0.0, .75))
    col = g.mix(col, light, g.mul(g.math("POWER", lam, 5.0), .75))
    if mottle:
        tc = g.n("ShaderNodeNewGeometry"); nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = mottle
        nz.inputs["Detail"].default_value = 3.0; g.link(tc.outputs["Position"], nz.inputs["Vector"])
        col = g.mix(col, dark, g.range(nz.outputs["Fac"], .46, .66, 0.0, .5))
    if spot: col = g.mix(col, spot, g.mul(g.attr("fol"), .62))
    if lipc: col = g.mix(col, lipc, g.mul(g.attr("lipv"), lipk))
    if pit: col = g.mix(col, pit, g.math("MINIMUM", g.attr("pit"), 1.0))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), rimp), rimk))
    hi = g.math("POWER", g.lambert((-.35, -.85, .4)), 40.0)
    if pit: hi = g.mul(hi, g.math("SUBTRACT", 1.0, g.math("MINIMUM", g.attr("pit"), 1.0)))
    col = g.mix(col, "ffffff", g.mul(hi, spec))
    if fog:
        y = g.position()["Y"]
        col = g.mix(col, fogc, g.range(y, fog[0], fog[1], 0.0, .9))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", 1.0), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial")
    if not alpha:
        g.link(em.outputs[0], out.inputs["Surface"]); g.m.use_backface_culling = True; return g.m
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.val("alpha", 1.0), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    g.link(mix.outputs[0], out.inputs["Surface"]); g.m.surface_render_method = "DITHERED"; return g.m

def group(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c

def put(o, col):
    (col or bpy.context.scene.collection).objects.link(o); return o

def mesh(name, verts, faces, mat, col=None, smooth=True, attrs=None, sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces)
    for f in me.polygons: f.use_smooth = smooth
    for k, v in (attrs or {}).items():
        a = me.attributes.new(k, "FLOAT", "POINT"); a.data.foreach_set("value", [float(x) for x in v])
    if mat: me.materials.append(mat)
    o = put(bpy.data.objects.new(name, me), col)
    if sub:
        m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = sub
    return o

def loft(name, rings, mat, col=None, flip=False, cap=False, **kw):
    """rings: danh sách vòng cùng số điểm -> ống lưới."""
    n = len(rings[0]); verts = [p for r in rings for p in r]; faces = []
    for i in range(len(rings) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            f = (a, b, b + n, a + n)
            faces.append(f[::-1] if flip else f)
    if cap:
        for base, rev in ((0, True), ((len(rings) - 1) * n, False)):
            f = tuple(base + k for k in range(n)); faces.append(f[::-1] if rev != flip else f)
    return mesh(name, verts, faces, mat, col, **kw)

def smooth_path(pts, per=12):
    p = [Vector(x) for x in pts]; p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(per):
            t = s / per
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(p[-2]); return out

def tube(name, pts, rad, mat, col=None, segs=14, per=12, caps=True):
    """Ống đầu tròn; rad: số hoặc hàm(u)."""
    path = smooth_path(pts, per); n = len(path); rings = []; prev = None
    for i, p in enumerate(path):
        t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        a = prev - t * prev.dot(t) if prev is not None else t.orthogonal()
        a.normalize(); prev = a; b = t.cross(a)
        r = rad(i / (n - 1)) if callable(rad) else rad
        rings.append([p + (a * math.cos(k / segs * 6.2832) + b * math.sin(k / segs * 6.2832)) * r for k in range(segs)])
    return loft(name, rings, mat, col, cap=caps)

def blob_mesh(name, r, mat, sub=4, bump=0.0, freq=1.6, scale=(1, 1, 1), seed=0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    off = Vector((seed * 3.1, seed * 1.7, seed * 5.3))
    for v in bm.verts:
        k = 1 + bump * noise.noise(v.co * freq + off) + bump * .45 * noise.noise(v.co * freq * 2.7 + off)
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) * r * k
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def capsule(name, r, half, mat, seg=18, cap=6):
    """Viên nang dọc trục X: hai đầu bán cầu trơn."""
    prof = [(-half - r * math.cos(i / cap * 1.5708), r * math.sin(i / cap * 1.5708)) for i in range(cap + 1)]
    prof += [(-x, rr) for x, rr in reversed(prof)]
    prof[0] = (prof[0][0], r * .001); prof[-1] = (prof[-1][0], r * .001)
    n = len(prof); verts = [(x, rr * math.cos(k / seg * 6.2832), rr * math.sin(k / seg * 6.2832)) for x, rr in prof for k in range(seg)]
    faces = [(i * seg + k, (i + 1) * seg + k, (i + 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg)
             for i in range(n - 1) for k in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(mat)
    for f in me.polygons: f.use_smooth = True
    return me

def inst(name, me, col=None, loc=(0, 0, 0), scale=1.0, rot=(0, 0, 0)):
    o = put(bpy.data.objects.new(name, me), col); o.location = loc
    o.scale = scale if hasattr(scale, "__len__") else (scale,) * 3; o.rotation_euler = rot
    return o
