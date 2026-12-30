"""Bàn tay thủy tinh thả lỏng (Blender Studio Human Base Meshes, CC0): đầu ngón chạm NHẸ mặt ngoài trước cổ,
không phần nào lấn qua đường viền trước họng; cổ tay - cẳng tay mờ dần vào nền tối."""
import bpy, bmesh, math
from mathutils import Matrix, Vector
import paths, mats

def mesh():
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["Hand  - Realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(3, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    # nối dài cẳng tay: phần này mờ hẳn trước khi tới chỗ cắt
    bm = bmesh.new(); bm.from_mesh(me)
    top = max(v.co.z for v in bm.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.z > top - .006 for v in f.verts)], context="FACES")
    ext = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])
    new = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
    cx = sum(v.co.x for v in new) / len(new); cy = sum(v.co.y for v in new) / len(new)
    for v in new: v.co.z = top + .12; v.co.x = cx + (v.co.x - cx) * 1.2; v.co.y = cy + (v.co.y - cy) * 1.2
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > .06], cuts=10)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    fade = []
    for v in me.vertices:  # 1 ở bàn tay, 0 từ giữa cẳng tay
        x = max(0.0, min(1.0, (v.co.z + .075) / .12)); fade.append(1 - x * x * (3 - 2 * x))
    me.attributes.new("fade", "FLOAT", "POINT").data.foreach_set("value", fade)
    return me

def hand_mat():
    """Cùng kiểu thủy tinh viền sáng với thân người, dịu hơn."""
    m = mats.glass("handg", "9fe4ff", power=2.3, k=.46, fill=.010, dense=.93, rim2="8fa8ff", spec=.09, shade=.020)
    g = mats.G.__new__(mats.G); g.m, g.t = m, m.node_tree
    em = next(n for n in g.t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    fade = g.attr("fade")
    g.link(g.mul(old, fade), em.inputs["Strength"])
    tr = next(n for n in g.t.nodes if n.type == "BSDF_TRANSPARENT")  # chỗ đã mờ thì không làm tối nền
    g.link(g.mix("ffffff", "f4f4f4", fade), tr.inputs["Color"])
    return m

class Hand:
    """contact: chỗ đầu ngón chạm trên da; skin_tree: BVH thân."""
    def __init__(self, contact, skin, skin_tree):
        me = mesh()
        vs = [v.co.copy() for v in me.vertices]
        tip = min(vs, key=lambda v: v.z)  # ngón giữa; gốc: ngón -Z, mu tay -Y, ngón cái +X
        wrist = [v for v in vs if -.03 < v.z < -.01]
        wrist = sum(wrist, Vector()) / len(wrist)
        src_d = (tip - wrist).normalized()
        src_n = Vector((0, 1, 0)); src_n = (src_n - src_d * src_n.dot(src_d)).normalized()
        d = Vector((-.12, .70, .70)).normalized()  # ngón chỉ lên - ra sau
        n = Vector((-.55, .55, -.62)); n = (n - d * n.dot(d)).normalized()  # lòng tay quay vào cổ
        frame = lambda a, b: Matrix((a, b, a.cross(b))).transposed()
        me.transform((frame(d, n) @ frame(src_d, src_n).inverted()).to_4x4() @ Matrix.Translation(-tip))
        # đường viền trước cổ (mặt cắt giữa): không đỉnh nào của tay được lấn ra sau nó
        front = {}
        for v in skin.data.vertices:
            c = v.co
            if abs(c.x) < .012 and 1.30 < c.z < 1.462 and c.y < 0:
                k = int(c.z * 200); front[k] = min(front.get(k, 0), c.y)
        pts = [v.co.copy() for v in me.vertices if v.co.length < .16]
        self.rest = None
        for i in range(160):
            pos = contact + Vector((0, -.0005 * i + .004, 0))
            over = 0.0
            for v in pts:
                p = pos + v; k = int(p.z * 200)
                if k in front: over = max(over, p.y - front[k])
            if over <= .0012: self.rest = pos; break
        self.d = d
        self.mat = hand_mat()
        me.materials.clear(); me.materials.append(self.mat)
        self.o = bpy.data.objects.new("hand", me); bpy.context.scene.collection.objects.link(self.o)
        self.glow_mat = mats.glow("touch", "ffe9b0", .1, soft=2.6)
        import geo
        self.glow = geo.sphere("touch", contact, .0045, self.glow_mat, 3, (1, .5, 1))
        self.contact = contact
        print(f"TAY đầu ngón {tuple(round(x, 4) for x in self.rest)}", flush=True)

    def set(self, show, lift):
        self.o.hide_render = self.glow.hide_render = show < .02
        away = (1 - show) * .08
        off = Vector((0, -.003, .018)) * lift
        self.o.location = self.rest + off + Vector((0, -away, -away * .6))
        mats.knob(self.mat, "gain", min(1.0, show * 1.3) * .85)
        mats.knob(self.glow_mat, "gain", .14 * max(0, show - .8) * 5)
        self.glow.location = self.contact + off
