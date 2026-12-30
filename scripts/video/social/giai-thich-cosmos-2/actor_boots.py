"""Ủng phi hành gia: thay bàn chân trần bằng vỏ ủng trơn (bao lồi của bàn chân, làm mịn) + viền sáng cổ ủng và đế."""
import math, bpy, bmesh
import numpy as np
from mathutils import Vector
import geo

CUT = .098                                     # lưới người/bộ đồ bị cắt dưới mức này (mét)

def cut_feet(bm):
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < CUT], context="FACES")

def _apply(o):
    bpy.context.view_layer.update()
    o.data = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear()

def boot(co, side, mat, link):
    foot = co[(co[:, 2] < .128) & (co[:, 0] * side > 0)]
    bm = bmesh.new()
    mid = foot.mean(0)
    for p in foot:                                       # nới quanh tâm ~1 cm, đế phẳng
        d = p - mid; d[2] = 0; n = np.linalg.norm(d)
        q = p + d / (n + 1e-6) * .011
        bm.verts.new((float(q[0]), float(q[1]), float(max(q[2], .004))))
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=[v for v in set(res["geom_interior"]) if isinstance(v, bmesh.types.BMVert)], context="VERTS")
    me = bpy.data.meshes.new("boot"); bm.to_mesh(me); bm.free()
    o = link("boot", me, mat)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = .0055; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.factor = .7; s.iterations = 14
    _apply(o)
    return o

def rings(mesh, z, mat, radius):
    """Viền sáng nằm đúng trên mặt ủng: cắt lưới ủng bằng mặt phẳng ngang, đi theo vòng cắt."""
    bm = bmesh.new(); bm.from_mesh(mesh)
    res = bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=(0, 0, z), plane_no=(0, 0, 1))
    near = {}
    for e in res["geom_cut"]:
        if isinstance(e, bmesh.types.BMEdge):
            a, b = e.verts
            near.setdefault(a, []).append(b); near.setdefault(b, []).append(a)
    start = max(near, key=lambda v: v.co.x)
    loop, prev, cur = [start], None, start
    for _ in range(len(near)):
        nxt = next((v for v in near[cur] if v is not prev and v not in loop), None)
        if nxt is None: break
        loop.append(nxt); prev, cur = cur, nxt
    pts = [(v.co.x, v.co.y, v.co.z) for v in loop]
    bm.free()
    return geo.tube("brim", pts + pts[:2], radius, mat, segs=8, n=140)
