"""Bàn tay thủy tinh (Blender Studio Human Base Meshes, CC0): một vạch sáng san hô ngắn ở đầu ngón trỏ, hạt sáng thưa dần."""
import paths, bpy, bmesh, math, random
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import geo, mats
import timeline as tl
from mats import knob

def load():
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["Hand  - Realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(3, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    bm = bmesh.new(); bm.from_mesh(me)  # kéo dài cẳng tay ra ngoài khung
    top = max(v.co.z for v in bm.verts)
    cap = [f for f in bm.faces if all(v.co.z > top - .006 for v in f.verts)]
    bmesh.ops.delete(bm, geom=cap, context="FACES")
    ext = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])
    new = [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]
    cx = sum(v.co.x for v in new) / len(new); cy = sum(v.co.y for v in new) / len(new)
    for v in new: v.co.z = top + .22; v.co.x = cx + (v.co.x - cx) * 1.3; v.co.y = cy + (v.co.y - cy) * 1.3
    bm.to_mesh(me); bm.free()
    turn = Matrix.Rotation(math.radians(-16), 4, "Y") @ Matrix.Rotation(math.pi, 4, "Y")
    me.transform(turn)
    for p in me.polygons: p.use_smooth = True
    return o, turn

def skin():
    m = mats.glass("handskin", "4fd8ff", power=2.3, k=.62, fill=.014, dense=.93, rim2="9a7cff", spec=.14, shade=.025)
    t = m.node_tree
    em = next(n for n in t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    g = mats.G.__new__(mats.G); g.m, g.t = m, t
    z = g.position()["Z"]
    cells = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); cells.inputs["Scale"].default_value = 620
    pos = g.n("ShaderNodeNewGeometry"); t.links.new(pos.outputs["Position"], cells.inputs["Vector"])
    old = g.add(old, g.mul(g.range(cells.outputs["Distance"], 0.0, .09, 1.0, 0.0), .06))
    t.links.new(g.mul(old, g.range(z, -.20, -.06, 0.0, 1.0)), em.inputs["Strength"])
    return m

class Hand:
    def __init__(self):
        o, turn = load()
        o.data.materials.clear(); o.data.materials.append(skin())
        tree = BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])
        def hit(x, z, lift=.0005):
            h, n, _, _ = tree.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
            return (h + n * lift) if h else None
        tip = turn @ Vector((.0475, 0, -.153))  # đốt đầu ngón trỏ
        xs = [tip.x - .02 + i * .0005 for i in range(81)]
        on = [x for x in xs if hit(x, tip.z)]
        runs = [[on[0]]]
        for x in on[1:]:
            if x - runs[-1][-1] > .0008: runs.append([])
            runs[-1].append(x)
        run = min(runs, key=lambda q: abs(sum(q) / len(q) - tip.x))
        mid = (run[0] + run[-1]) / 2; half = (run[-1] - run[0]) * .19
        axis = (turn @ Vector((.0485, 0, -.163)) - turn @ Vector((.040, 0, -.075))).normalized()
        across = Vector((axis.z, 0, -axis.x))
        if across.x < 0: across.negate()
        pts = []
        for i in range(17):
            v = i / 8 - 1  # -1..1: cong nhẹ về đầu ngón cho ra dáng ôm quanh ngón
            q = Vector((mid, 0, tip.z)) + across * (half * v) + axis * (.0007 * (1 - v * v) - .00035)
            p = hit(q.x, q.z, .00022)
            if p: pts.append(p)
        self.mark = pts[len(pts) // 2].copy()
        print("VẠCH", [round(c, 4) for c in self.mark], "rộng ngón", round(run[-1] - run[0], 4), len(pts))
        self.line = mats.glow("cut", "ff6a55", 1.5)
        taper = lambda u: .04 + math.sin(3.14159 * u) ** 1.3
        geo.tube("cut", pts, .00034, self.line, taper=taper, segs=10, n=64)
        geo.tube("cutcore", [p + Vector((0, -.0003, 0)) for p in pts[2:-2]], .00012, mats.glow("cutc", "ffd0b8", .7),
                 taper=taper, segs=8, n=48)
        self.halo = geo.sphere("halo", self.mark, .0042, mats.glow("halo", "ff6a50", .05, soft=4.0), 3, (1.1, .3, .8))
        dot = mats.glow("spark", "ffb89c", 1.5); r = random.Random(6); self.sparks = []
        for i in range(34):
            o2 = geo.sphere(f"sp{i}", self.mark, 1.0, dot, 2)
            self.sparks.append((o2, r.random(), r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(.0003, .00065)))
        self.center = turn @ Vector((.014, 0, -.085))
        self.inner(turn, tree)
        cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .005; cam.shift_y = -(0.5 - .40)
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam

    def inner(self, turn, tree):
        """Mạch nhỏ san hô dưới da."""
        mat = mats.glass("vein", "ff7f8a", power=1.0, k=.17, fill=.04)
        fingers = [[(.004, -.02), (-.022, -.075), (-.036, -.135), (-.043, -.178)],
                   [(.009, -.03), (-.002, -.085), (-.006, -.150), (-.007, -.192)],
                   [(.018, -.035), (.020, -.085), (.022, -.145), (.022, -.188)],
                   [(.027, -.032), (.040, -.075), (.047, -.130), (.0485, -.163)],
                   [(.033, -.014), (.055, -.035), (.073, -.075), (.085, -.108)]]
        for i, line in enumerate(fingers):
            pts = []
            for x, z in line:
                q = turn @ Vector((x, 0, z))
                a = tree.ray_cast(Vector((q.x, -1, q.z)), Vector((0, 1, 0)))[0]
                if a is None: continue
                b = tree.ray_cast(a + Vector((0, .0006, 0)), Vector((0, 1, 0)))[0]
                pts.append(tuple(a.lerp(b, .38) if b else a + Vector((0, .006, 0))))
            if len(pts) > 2:
                geo.tube(f"vein{i}", pts, .001, mat, taper=lambda u: .3 + .9 * math.sin(3.14 * u), segs=10, n=60)

    def apply(self, s):
        t, w, h = s["t"], s["w"], s["h"]; tgt = self.center.lerp(self.mark, w); d = h * 85 / 36
        az = math.radians(15 * (1 - w) + 4 * s["sway"] * (1 - w) + 3 * w); el = math.radians(9 * (1 - w) + 3)
        pos = tgt + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d
        self.cam.location = pos; self.cam.rotation_euler = (tgt - pos).to_track_quat("-Z", "Y").to_euler()
        beat = (t / tl.DUR * 36) % 1.0
        knob(self.line, "gain", 1.4 + .6 * (1 - beat) ** 2)
        k = 1 + .5 * beat; self.halo.scale = (1.1 * k, .3 * k, .8 * k)
        # hạt thoát ra: đầy ở khung đầu, thưa dần; cuối phim đầy lại để nối vòng
        amp = tl.track(t, [(0, 1.0), (1.0, .9), (tl.IN[1], .25), (tl.OUT[0], .5), (tl.DUR - .6, 1.0)])
        for i, (o, ph, a, b, size) in enumerate(self.sparks):
            vis = i < len(self.sparks) * amp; o.hide_render = not vis
            if not vis: continue
            u = (t / tl.DUR * 30 + ph) % 1.0
            o.location = self.mark + Vector((a * .006 * u + .004 * u, -.002 - .014 * u, b * .004 * u + .022 * u * u + .004 * u))
            k = size * (1 - u) ** .5 * min(1, u * 8 + .2); o.scale = (k, k, k)
