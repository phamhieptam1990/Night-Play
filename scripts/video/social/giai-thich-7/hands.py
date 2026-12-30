"""Bàn tay người thật (Blender Studio Human Base Meshes "Hand - Realistic", CC0): gập ngón, móng, kéo dài cẳng tay.
Toạ độ gốc: ngón chỉ xuống -Z, lòng bàn tay +Y, ngón cái phía +X."""
import paths, bpy, bmesh, math
import numpy as np

BLEND = paths.BASE + "/mo-hinh/human-base-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend"
# ngón: (gốc (x,z), đầu (x,z))
LINES = {"index": ((.033, -.085), (.052, -.186)), "middle": ((.014, -.088), (.019, -.206)),
         "ring": ((-.005, -.086), (-.013, -.191)), "pinky": ((-.022, -.078), (-.050, -.166)),
         "thumb": ((.040, -.025), (.090, -.118))}

def load():
    with bpy.data.libraries.load(BLEND, link=False) as (src, dst): dst.objects = ["Hand  - Realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(3, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me)                       # kéo cẳng tay ra ngoài khung
    top = max(v.co.z for v in bm.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.z > top - .006 for v in f.verts)], context="FACES")
    edges = [e for e in bm.edges if e.is_boundary]
    for step in range(12):
        ext = bmesh.ops.extrude_edge_only(bm, edges=edges)
        vs = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
        cx = sum(v.co.x for v in vs) / len(vs); cy = sum(v.co.y for v in vs) / len(vs)
        for v in vs:
            k = 1.045 if step < 9 else 1.0
            v.co.z = top + .025 * (step + 1); v.co.x = cx + (v.co.x - cx) * k; v.co.y = cy + (v.co.y - cy) * k
        edges = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMEdge)]
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True, smooth=1.0)
    for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.45, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me

def arrays(me):
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co)
    nor = np.empty(n * 3, np.float32); me.vertices.foreach_get("normal", nor)
    return co.reshape(-1, 3).astype(np.float64), nor.reshape(-1, 3)

def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def members(co):
    """Với mỗi ngón: (khoảng cách dọc s, độ dài L, lệch ngang, trọng số thuộc ngón)."""
    d, s, L, lat = {}, {}, {}, {}
    for k, (a, b) in LINES.items():
        a, b = np.array(a), np.array(b); v = b - a; L[k] = np.linalg.norm(v); v = v / L[k]
        p = co[:, (0, 2)] - a; s[k] = p @ v; lat[k] = p @ np.array((-v[1], v[0]))
        d[k] = np.linalg.norm(p - v * np.clip(s[k], 0, L[k])[:, None], axis=1)
    best = np.min(np.stack(list(d.values())), 0)
    return {k: (s[k], L[k], lat[k], ((d[k] <= best + 1e-9) & (d[k] < .022) & (co[:, 2] < .0)).astype(float)) for k in d}

def pose(me, flex):
    """flex = {ngón: (độ gập khớp gốc, khớp giữa)}; gập về phía lòng bàn tay. Ghi thuộc tính 'nail'."""
    co, nor = arrays(me); m = members(co); out = co.copy(); nail = np.zeros(len(co))
    for k, (s, L, lat, w) in m.items():
        if k != "thumb":
            e = ((s - (L - .0105)) / .0085) ** 2 + (lat / .0068) ** 2
            nail = np.maximum(nail, w * smooth(-e, -1.15, -.75) * smooth(-nor[:, 1], .25, .55))
    ev = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ev); i, j = ev[0::2], ev[1::2]
    deg = np.maximum(np.bincount(i, minlength=len(co)) + np.bincount(j, minlength=len(co)), 1)
    def relax(w):                                         # làm mượt trọng số để kẽ ngón không bị kéo rách
        for _ in range(14): w = .5 * w + .5 * (np.bincount(i, w[j], len(co)) + np.bincount(j, w[i], len(co))) / deg
        return w
    for k, (j1, j2) in flex.items():
        s, L, lat, w = m[k]; w = relax(w); a, b = map(np.array, LINES[k]); v = (b - a) / L
        for frac, deg in ((.50, j2), (.04, j1)):              # khớp xa trước, khớp gốc sau
            ww = w * smooth(s - L * frac, -.008, .008)
            c2 = a + (b - a) * frac
            c = np.array((c2[0], float(np.median(co[(w > 0) & (np.abs(s - L * frac) < .006), 1])), c2[1]))
            axis = np.cross(np.array((v[0], 0, v[1])), np.array((0, 1.0, 0))); axis /= np.linalg.norm(axis)
            th = np.radians(deg) * ww; p = out - c
            out = c + p * np.cos(th)[:, None] + np.cross(axis, p) * np.sin(th)[:, None] \
                + axis * (p @ axis)[:, None] * (1 - np.cos(th))[:, None]
    me.vertices.foreach_set("co", out.astype(np.float32).ravel()); me.update()
    me.attributes.new("nail", "FLOAT", "POINT").data.foreach_set("value", nail.astype(np.float32))
    return out, m

def pad(out, m, k):
    """Điểm đệm thịt ở đầu ngón (phía lòng bàn tay) sau khi gập."""
    s, L, lat, w = m[k]
    ids = np.nonzero((w > 0) & (np.abs(s - (L - .010)) < .005) & (np.abs(lat) < .004))[0]
    return out[ids[np.argmax(out[ids, 1])]]
