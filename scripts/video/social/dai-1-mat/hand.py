"""Bàn tay người thật (Human Base Meshes "Hand - Realistic", CC0) giơ ngón cái, nhìn góc thứ nhất."""
import paths, bpy, bmesh, math, importlib.util, os
import numpy as np
from mathutils import Matrix, Vector
import geo, mats, bl

spec = importlib.util.spec_from_file_location("hands7", os.path.join(paths.SOCIAL, "giai-thich-7", "hands.py"))
H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)

def abduct(me, deg):
    """Dạng ngón cái ra gần vuông góc với các ngón (xoay quanh gốc trong mặt XZ)."""
    co, _ = H.arrays(me); s, L, lat, w = H.members(co)["thumb"]
    ev = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ev); i, j = ev[0::2], ev[1::2]
    n = len(co); deg_n = np.maximum(np.bincount(i, minlength=n) + np.bincount(j, minlength=n), 1)
    for _ in range(60): w = .5 * w + .5 * (np.bincount(i, w[j], n) + np.bincount(j, w[i], n)) / deg_n
    a = np.array(H.LINES["thumb"][0])
    th = np.radians(deg) * w * H.smooth(s, -.012, .045)
    x, z = co[:, 0] - a[0], co[:, 2] - a[1]
    co[:, 0] = a[0] + x * np.cos(th) - z * np.sin(th); co[:, 2] = a[1] + x * np.sin(th) + z * np.cos(th)
    me.vertices.foreach_set("co", co.astype(np.float32).ravel()); me.update()

ORIG = dict(H.LINES)

def gather(me):
    """Khép bốn ngón lại cho song song (mô hình gốc xoè)."""
    H.LINES.update(ORIG)
    co, _ = H.arrays(me); m = H.members(co); n = len(co)
    ev = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ev); i, j = ev[0::2], ev[1::2]
    deg_n = np.maximum(np.bincount(i, minlength=n) + np.bincount(j, minlength=n), 1)
    out = co.copy()
    for k in ("index", "middle", "ring", "pinky"):
        s, L, lat, w = m[k]
        for _ in range(14): w = .5 * w + .5 * (np.bincount(i, w[j], n) + np.bincount(j, w[i], n)) / deg_n
        a, b = np.array(H.LINES[k][0]), np.array(H.LINES[k][1]); v = b - a
        th = -.60 * np.arctan2(v[0], -v[1]) * w * H.smooth(s, -.008, .030)
        x, z = out[:, 0] - a[0], out[:, 2] - a[1]
        a1 = -.60 * np.arctan2(v[0], -v[1])
        H.LINES[k] = (tuple(a), tuple(a + np.array((v[0] * np.cos(a1) - v[1] * np.sin(a1), v[0] * np.sin(a1) + v[1] * np.cos(a1)))))
        nx, nz = x * np.cos(th) - z * np.sin(th), x * np.sin(th) + z * np.cos(th)
        out[:, 0] = a[0] + nx; out[:, 2] = a[1] + nz
    me.vertices.foreach_set("co", out.astype(np.float32).ravel()); me.update()

def thumbs_up(wrist):
    """Dựng tay tại cổ tay `wrist`; ngón cái lên +Z, cẳng tay chạy về phía máy quay (-Y), hơi xuống phải."""
    me = H.load()
    gather(me)                                              # khép ngón trước rồi mới gập
    for k, f in (("index", (72, 92)), ("middle", (86, 105)), ("ring", (86, 105)), ("pinky", (84, 102))):
        H.pose(me, {k: f})                                   # từng ngón một: pose() nhiều ngón một lượt bị lỗi trọng số
    abduct(me, 55)
    bm = bmesh.new(); bm.from_mesh(me)                       # bịt đầu cẳng tay để remesh
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bm.to_mesh(me); bm.free()
    tmp = geo.obj("tmp", me, None)                           # nắn lại thành một mặt liền, hết sợi rách kẽ ngón
    def mod(kind, **kw):
        m = tmp.modifiers.new(kind, kind)
        for k, v in kw.items(): setattr(m, k, v)
    mod("REMESH", mode="VOXEL", voxel_size=.0016)           # phình ra, hàn khe, co lại: hết gai và gợn ở kẽ ngón
    mod("DISPLACE", strength=.0013, mid_level=0.0)
    mod("REMESH", mode="VOXEL", voxel_size=.0022, use_smooth_shade=True)
    mod("SMOOTH", factor=.6, iterations=10)
    mod("DISPLACE", strength=-.0013, mid_level=0.0)
    mod("SMOOTH", factor=.6, iterations=34)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    for p in me.polygons: p.use_smooth = True
    mat = bl.lit("hand", "072432", "11606e", "62cfd2", "9ff8f0", .78, .72)
    me.materials.clear(); me.materials.append(mat)
    R = Matrix(((0, -1, 0), (0, 0, -1), (1, 0, 0)))        # ex->+Z, ey->-X, ez->-Y
    fore = Vector((.30, -.88, -.36)).normalized()
    tilt = Vector((0, -1, 0)).rotation_difference(fore).to_matrix()
    M = Matrix.Translation(wrist) @ (tilt @ R).to_4x4()
    me.transform(M); me.update()
    o = geo.obj("hand", me, mat)
    tip = max((v.co for v in me.vertices if (v.co - wrist).length < .16), key=lambda c: c.z).copy()
    return o, tip
