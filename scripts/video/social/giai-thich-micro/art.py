"""Ảnh kênh, lớp 3D (nền đen): Blender --background --factory-startup --disable-autoexec --python art.py -- [tên...]
tên: cell, hand, cluster (Glass Micro) · astro, body (Glass Cosmos)"""
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths, render
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import geo, mats, matsm, bugs
RAW = os.path.join(paths.WORK, "art")

def camera(target, height, direction=(0, -1, 0), roll=0.0, lens=85):
    cam = bpy.data.cameras.new("cam"); cam.lens = lens; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
    cam.clip_start = .005
    o = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
    d = Vector(direction).normalized(); t = Vector(target)
    o.location = t + d * height * lens / 36
    o.rotation_euler = ((-d).to_track_quat("-Z", "Y").to_matrix() @ Matrix.Rotation(math.radians(roll), 3, "Z")).to_euler()

def cell():
    rnd = random.Random(3)
    geo.sphere("wall", (0, 0, 0), 1.0, matsm.membrane("wall", "4dff9a", "0f8a6a", k=1.35, fill=.085, dense=.75, mott=2.2), 6)
    geo.sphere("wall2", (0, 0, 0), .945, matsm.shell("wall2", "8a6bff", power=4.0, k=.55), 6)
    n = (-.12, 0, .06)
    geo.sphere("nuc", n, .43, matsm.membrane("nuc", "c59bff", "5a20e0", k=1.5, fill=.22, dense=.6, mott=4.5), 5)
    geo.sphere("core", (-.18, 0, .1), .17, mats.glow("core", "f2e4ff", 1.5, soft=1.2), 4)
    geo.sphere("corehalo", n, .60, mats.glow("ch", "8a3cff", .22, soft=2.6), 4)
    mito = matsm.membrane("mito", "b8ff7a", "1ca050", k=1.2, fill=.16, mott=9)
    for x, z, a in ((.55, .25, 1.0), (.42, -.45, -.5), (-.35, -.58, .3), (-.62, .28, 2.2), (.12, .67, -.2)):
        o = geo.sphere("m", (x, -.1, z), .16, mito, 4, (1.6, .8, .8)); o.rotation_euler = (0, a, 0)
    dot = mats.glow("vd", "a8ffd0", 1.1)
    for i in range(140):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * rnd.uniform(.52, .88)
        geo.sphere(f"v{i}", v, rnd.uniform(.009, .026), dot, 2)
    camera((0, 0, 0), 2.62, lens=120)
    return 1600, 1600

def hand():
    import hand as H
    o, turn = H.load(); o.data.materials.clear(); o.data.materials.append(H.glass_skin())
    tree = BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])
    kits = [bugs.Kit("ban"), bugs.Kit("mohoi")]
    for i, (x, z, n, k, r) in enumerate(((.006, -.055, 13, 0, .0050), (.028, -.084, 7, 1, .0044), (-.014, -.082, 6, 0, .0040),
                                        (.022, -.030, 5, 0, .0038), (-.002, -.112, 4, 1, .0036), (.0, -.022, 4, 1, .0036),
                                        (.040, -.112, 4, 0, .0032), (-.030, -.135, 3, 0, .0030))):
        q = turn @ Vector((x, 0, z)); hit = tree.ray_cast(Vector((q.x, -1, q.z)), Vector((0, 1, 0)))[0]
        if hit is None: continue
        root, _ = bugs.cluster(kits[k], f"c{i}", hit + Vector((0, -r * 1.3, 0)), n, r, 60 + i, flat=.8)
        root.rotation_euler = (math.radians(90), 0, 0)  # trải chùm theo mặt da
    dot = mats.glow("skd", "8dff9a", 1.6); r = random.Random(4)
    for i in range(900):
        q = turn @ Vector((r.gauss(.01, .022), 0, r.gauss(-.065, .045)))
        hit = tree.ray_cast(Vector((q.x, -1, q.z)), Vector((0, 1, 0)))[0]
        if hit: geo.sphere(f"sd{i}", hit + Vector((0, -.0004, 0)), r.uniform(.0002, .0007), dot, 1)
    camera(turn @ Vector((.012, 0, -.085)), .175, roll=90)
    return 2400, 1200

def cluster():
    a, b = bugs.Kit("ban"), bugs.Kit("mohoi")
    bugs.cluster(a, "a", (-.6, 0, -.5), 15, .5, 9, flat=.9); bugs.cluster(b, "b", (1.5, .6, 1.2), 7, .36, 4, flat=.9)
    bugs.Dividing(a, None, (1.4, -.3, -1.6), .42, random.Random(1), axis=(1, 0, .4))
    camera((.2, 0, 0), 7.0)
    return 1200, 1200

def main():
    names = sys.argv[sys.argv.index("--") + 1:]
    os.makedirs(RAW, exist_ok=True)
    for name in names:
        render.setup(100, 32)
        sc = bpy.context.scene  # nền đen như khi dựng video: ánh cộng giữ đúng độ sáng
        if name in ("astro", "body"):
            import art_cosmos; w, h = getattr(art_cosmos, name)(camera)
        else: w, h = globals()[name]()
        sc.render.resolution_x, sc.render.resolution_y = w, h
        sc.render.filepath = os.path.join(RAW, name + ".png"); bpy.ops.render.render(write_still=True)

main()
