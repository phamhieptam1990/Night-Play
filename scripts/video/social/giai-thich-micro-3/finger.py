"""Một ngón trỏ thủy tinh cắt từ bàn tay Blender Studio Human Base Meshes (CC0)."""
import paths, bpy, bmesh
from mathutils import Matrix, Vector
import shaders

LINE = [(-.032, .027), (-.075, .040), (-.130, .047), (-.168, .050), (-.20, .051)]
SCALE = 37.0

def xline(z):
    for (z0, x0), (z1, x1) in zip(LINE, LINE[1:]):
        if z0 >= z >= z1: return x0 + (x1 - x0) * (z0 - z) / (z0 - z1)
    return LINE[0][1] if z > LINE[0][0] else LINE[-1][1]

def build():
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["Hand  - Realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(4, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -.114), plane_no=(0, 0, 1),
                           clear_outer=True)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs(v.co.x - xline(v.co.z)) > .016], context="VERTS")
    # chỉ giữ mảnh liền chứa đầu ngón
    seen, stack = set(), [min(bm.verts, key=lambda v: v.co.z)]
    while stack:
        v = stack.pop()
        if v in seen: continue
        seen.add(v); stack += [e.other_vert(v) for e in v.link_edges]
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in seen], context="VERTS")
    # kéo dài gốc ngón ra khỏi khung theo trục ngón
    axis = Vector((xline(-.10) - xline(-.168), 0, .068)).normalized()
    edges = [e for e in bm.edges if e.is_boundary]
    for step in range(7):
        ext = bmesh.ops.extrude_edge_only(bm, edges=edges)
        vs = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
        mid = sum((v.co for v in vs), Vector()) / len(vs)
        flats = {v: (v.co - mid) - axis * (v.co - mid).dot(axis) for v in vs}
        for v in vs:
            flat = flats[v]
            if step == 0 and v is vs[0]: girth = 1.04 * sum(f.length for f in flats.values()) / len(vs)
            v.co = mid + flat.normalized() * girth + axis * .022
        edges = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMEdge)]
    ring = [v for v in bm.verts if v.co.z > -.1141]
    for _ in range(14): bmesh.ops.smooth_vert(bm, verts=ring, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=False)
    bm.normal_update()
    # nắn đoạn gốc về ống tròn đều (hết gờ ở chỗ nối)
    cut = [v for v in bm.verts if abs(v.co.z + .114) < 1e-4]
    P0 = sum((v.co for v in cut), Vector()) / len(cut)
    R = sum(((v.co - P0) - axis * (v.co - P0).dot(axis)).length for v in cut) / len(cut)
    for v in bm.verts:
        s = (v.co - P0).dot(axis)
        if s <= -.026: continue
        w = min(1.0, (s + .026) / .026); w = w * w * (3 - 2 * w)
        c = P0 + axis * s; rad = v.co - c; rad -= axis * rad.dot(axis)
        v.co = v.co - rad + rad.lerp(rad.normalized() * R * 1.03, w)
    bm.normal_update()
    tip = min(bm.verts, key=lambda v: v.co.z).co.copy()
    tip.x = xline(tip.z)
    nail_dir = Vector((0, -1, 0))
    nail_dir = (nail_dir - axis * nail_dir.dot(axis)).normalized()
    side = nail_dir.cross(axis)
    to_local = Matrix((side, nail_dir, axis))                    # trục ngón -> +Z, móng -> +Y
    for v in bm.verts: v.co = to_local @ (v.co - tip) * SCALE
    bm.normal_update()
    fade, nail = [], []
    ring = [v.co.x for v in bm.verts if .3 < v.co.z < .55]
    mx = (min(ring) + max(ring)) / 2
    for v in bm.verts:
        z = v.co.z
        fade.append(max(0.0, min(1.0, (5.4 - z) / 2.0)))
        nail.append(max(0.0, min(1.0, (v.normal.y - .15) / .35)))     # phía lưng ngón; hình móng vẽ trong shader
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.attributes.new("u", "FLOAT", "POINT").data.foreach_set("value", fade)
    me.attributes.new("r", "FLOAT", "POINT").data.foreach_set("value", nail)
    me.materials.clear(); me.materials.append(shaders.finger("finger", mx))
    return me

_MESH = []

class Finger:
    def __init__(self, name):
        if not _MESH: _MESH.append(build())
        self.o = bpy.data.objects.new(name, _MESH[0]); bpy.context.scene.collection.objects.link(self.o)
        self.o.rotation_mode = "QUATERNION"

    def pose(self, tip, back, up=(0, -.35, 1.0)):
        """tip = đầu ngón, back = hướng từ đầu ngón về bàn tay, up = phía móng."""
        a = Vector(back).normalized(); n = Vector(up); n = (n - a * n.dot(a)).normalized()
        s = n.cross(a)
        self.o.location = tip
        self.o.rotation_quaternion = Matrix((s, n, a)).transposed().to_quaternion()

def pair(tag): return Finger(tag + "L"), Finger(tag + "R")

def press(pair_, ox, sq, away=0.0, z=.30, reach=.76):
    """Hai ngón ép nốt phồng từ hai bên (dọc trục x)."""
    for f, side in zip(pair_, (-1, 1)):
        x = ox + side * (reach - .34 * sq + away * 2.4)
        f.pose((x, -.05 - .1 * away, z - .08 * sq + away * 1.6), (side * .40, -.02, .92), (side * .45, -.86, .25))
