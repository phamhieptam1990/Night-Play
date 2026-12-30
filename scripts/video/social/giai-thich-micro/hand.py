"""Cảnh bàn tay thủy tinh (Blender Studio Human Base Meshes, CC0) với ô sáng 1 cm trên mu bàn tay."""
import paths, bpy, bmesh, math, random
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import geo, mats, fx
from mats import knob

def load():
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["Hand  - Realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(3, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    # kéo dài cẳng tay (đầu cắt của mô hình) để tay đi ra ngoài khung
    bm = bmesh.new(); bm.from_mesh(me)
    top = max(v.co.z for v in bm.verts)
    cap = [f for f in bm.faces if all(v.co.z > top - .006 for v in f.verts)]
    bmesh.ops.delete(bm, geom=cap, context="FACES")
    edges = [e for e in bm.edges if e.is_boundary]
    ext = bmesh.ops.extrude_edge_only(bm, edges=edges)
    new = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
    cx = sum(v.co.x for v in new) / len(new); cy = sum(v.co.y for v in new) / len(new)
    for v in new: v.co.z = top + .22; v.co.x = cx + (v.co.x - cx) * 1.3; v.co.y = cy + (v.co.y - cy) * 1.3
    bm.to_mesh(me); bm.free()
    turn = Matrix.Rotation(math.radians(-16), 4, "Y") @ Matrix.Rotation(math.pi, 4, "Y")
    me.transform(turn)
    for p in me.polygons: p.use_smooth = True
    return o, turn

def glass_skin():
    """Da thủy tinh: mép xanh lá -> tím, mờ dần ở cuối cẳng tay."""
    m = mats.glass("handskin", "3dffa4", power=2.3, k=.62, fill=.012, dense=.93, rim2="8f6bff", spec=.14, shade=.02)
    t = m.node_tree
    em = next(n for n in t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    g = mats.G.__new__(mats.G); g.m, g.t = m, t
    z = g.position()["Z"]
    # vân da li ti (thấy rõ khi máy lao sát), cùng kiểu đa giác với vùng da phóng to
    cells = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); cells.inputs["Scale"].default_value = 640
    pos = g.n("ShaderNodeNewGeometry"); t.links.new(pos.outputs["Position"], cells.inputs["Vector"])
    line = g.range(cells.outputs["Distance"], 0.0, .09, 1.0, 0.0)
    old = g.add(old, g.mul(line, .085))
    t.links.new(g.mul(old, g.range(z, -.20, -.06, 0.0, 1.0)), em.inputs["Strength"])
    return m

class Hand:
    def __init__(self):
        o, turn = load()
        o.data.materials.clear(); o.data.materials.append(glass_skin())
        tree = BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])
        def on_skin(x, z, lift=.0004):
            hit, n, _, _ = tree.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
            return (hit + n * lift) if hit else None
        mark = turn @ Vector((.012, 0, -.058))
        self.mark = on_skin(mark.x, mark.z)
        self.center = turn @ Vector((.012, 0, -.072))
        self.patch(on_skin)
        self.inner(turn, tree)
        self.ring_mat = mats.glow("ring", "8dffb0", 1.4)
        pts = [(math.cos(k / 48 * 6.2832) * .0085, 0, math.sin(k / 48 * 6.2832) * .0085) for k in range(49)]
        self.ring = geo.tube("ring", pts, .00028, self.ring_mat, segs=8, n=96)
        self.halo = geo.sphere("halo", self.mark, .012, mats.glow("halo", "3dff80", .08, soft=2.6), 3, (1, .25, 1))
        m = self.mark
        self.wisp = fx.Wisp("hw", [tuple(m + Vector(v)) for v in ((0, 0, 0), (-.004, -.014, .012), (.008, -.022, .040),
                                  (-.012, -.026, .075), (.004, -.030, .125), (-.01, -.03, .18))], .0075, 4, puffs=40)
        cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .005
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam

    def patch(self, on_skin):
        """Ô 1 x 1 cm ôm sát da: nền sáng, viền, vài trăm chấm (vi khuẩn)."""
        c, half, n = self.mark, .005, 14
        grid = [[on_skin(c.x - half + 2 * half * i / n, c.z - half + 2 * half * j / n, .00035) for i in range(n + 1)]
                for j in range(n + 1)]
        verts = [p for row in grid for p in row]
        faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i)
                 for j in range(n) for i in range(n)]
        self.fill = mats.glow("patch", "25e870", .24)
        geo.mesh_from("patch", verts, faces, self.fill)
        edge = grid[0] + [r[-1] for r in grid[1:]] + grid[-1][::-1][1:] + [r[0] for r in grid[::-1][1:]]
        geo.tube("border", [tuple(p) for p in edge], .00016, mats.glow("border", "c8ffd8", 1.7), segs=8, n=260)
        r = random.Random(8); self.dots = []
        for tag, color, strength, count in (("g", "8dff9a", 1.5, 260), ("v", "c7a8ff", 1.2, 90)):
            mat = mats.glow("pd" + tag, color, strength)
            me = None
            for i in range(count):
                p = on_skin(c.x + r.uniform(-.0047, .0047), c.z + r.uniform(-.0047, .0047), .0006)
                if me is None:
                    o = geo.sphere(f"pd{tag}{i}", p, 1.0, mat, 2); me = o.data
                else: o = geo.obj(f"pd{tag}{i}", me, None, p)
                s = r.uniform(.00007, .00020); o.scale = (s, s, s); self.dots.append((o, s))

    def inner(self, turn, tree):
        """Mạch nhỏ dưới da cho có chiều sâu kiểu người thủy tinh."""
        mat = mats.glass("vein", "8a63ff", power=1.0, k=.13, fill=.028)
        fingers = [[(.004, -.02), (-.022, -.075), (-.036, -.135), (-.043, -.178)],
                   [(.009, -.03), (-.002, -.085), (-.006, -.150), (-.007, -.192)],
                   [(.018, -.035), (.020, -.085), (.022, -.145), (.022, -.188)],
                   [(.027, -.032), (.040, -.075), (.047, -.130), (.050, -.168)],
                   [(.033, -.014), (.055, -.035), (.073, -.075), (.085, -.108)]]
        self.veins = []
        for i, line in enumerate(fingers):
            pts = []
            for x, z in line:
                q = turn @ Vector((x, 0, z))
                a = tree.ray_cast(Vector((q.x, -1, q.z)), Vector((0, 1, 0)))[0]
                if a is None: continue
                b = tree.ray_cast(a + Vector((0, .0006, 0)), Vector((0, 1, 0)))[0]
                pts.append(tuple(a.lerp(b, .38) if b else a + Vector((0, .006, 0))))
            if len(pts) > 2: self.veins.append(geo.tube(f"vein{i}", pts, .0011, mat, taper=lambda u: .25 + .9 * math.sin(3.14 * u), segs=10, n=60))

    def apply(self, s):
        w = s["w"]; t = self.center.lerp(self.mark, w); h = s["h"]; d = h * 85 / 36
        az = math.radians(16 * (1 - w) + 4 * s["sway"] * (1 - w) + 3 * w); el = math.radians(9 * (1 - w) + 3)
        pos = t + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d
        self.cam.location = pos; self.cam.rotation_euler = (t - pos).to_track_quat("-Z", "Y").to_euler()
        self.cam.data.shift_y = -(0.5 - .40)
        u = s["pulse"]; near = max(0.0, min(1.0, (h - .02) / .06))
        self.ring.location = self.mark + Vector((0, -.0015, 0)); k = .9 + 1.7 * u
        self.ring.scale = (k, 1, k); self.ring.hide_render = near < .02
        knob(self.ring_mat, "gain", 1.6 * (1 - u) ** 1.2 * near)
        knob(self.fill, "gain", .10 + .30 * near + .03 * math.sin(u * 6.2832))
        self.halo.hide_render = near < .02
        knob(self.halo.data.materials[0], "gain", .09 * near)
        q = .45 + .55 * max(0.0, min(1.0, (h - .022) / .06))  # lại gần thì chấm thu nhỏ
        for o, k in self.dots: o.scale = (k * q,) * 3
        for v in self.veins: v.hide_render = h < .09
        self.wisp.set(s["t"], s["wisp"][0], s["wisp"][1])
