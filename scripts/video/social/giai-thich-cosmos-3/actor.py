"""Dựng lớp diễn viên trong Blender: Blender -b --python actor.py -- <frames.json> <tỉ lệ %> <ra> <env.png> [chỉ số...]
Mỗi khung ra một PNG rộng gấp đôi: trái = màu nhân sẵn alpha (rgb/2, gamma 2.2), phải = alpha. Bỏ qua khung đã có."""
import bpy, json, math, os, struct, sys, time, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths
import numpy as np
from mathutils import Euler, Matrix, Vector
import actor_mats as am, actor_model as md, actor_fx as fx, actor_rig as rig, actor_path as ap

DIST, VFOV = 10.0, 30.0
FRAME_H = 2 * DIST * math.tan(math.radians(VFOV / 2))

def setup(scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = 8 if scale < 80 else 16
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = scale
    sc.view_settings.view_transform = "Standard"; sc.render.film_transparent = True; sc.render.use_persistent_data = True
    s = sc.render.image_settings; s.file_format = "OPEN_EXR"; s.color_mode = "RGBA"; s.color_depth = "16"; s.exr_codec = "ZIPS"
    cam = bpy.data.cameras.new("c"); cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(VFOV)
    o = bpy.data.objects.new("c", cam); sc.collection.objects.link(o)
    o.location = (0, -DIST, 0); o.rotation_euler = (math.pi / 2, 0, 0); sc.camera = o

def png(path, rgb):
    h, w, _ = rgb.shape
    raw = np.zeros((h, w * 3 + 1), np.uint8); raw[:, 1:] = rgb.reshape(h, -1)
    ch = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + ch(b"IDAT", zlib.compress(raw.tobytes(), 2)) + ch(b"IEND", b""))

def pack(exr, dst):
    img = bpy.data.images.load(exr)
    w, h = img.size; px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px)
    bpy.data.images.remove(img); os.remove(exr)
    px = px.reshape(h, w, 4)[::-1]
    col = (np.clip(px[..., :3] / 2, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)
    a = (np.clip(px[..., 3:], 0, 1) * 255 + .5).astype(np.uint8)
    png(dst + ".part", np.concatenate([col, np.repeat(a, 3, 2)], 1)); os.replace(dst + ".part", dst)

class Actor:
    def __init__(self, env):
        self.parts = md.build(env)
        self.suit = max(self.parts, key=lambda p: len(p.rest))
        self.fx = fx.Fx()
        self.halo = am.glow("halo", "ff9a40", .0, soft=3.0)
        me = bpy.data.meshes.new("h")
        import bmesh
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        me.materials.append(self.halo)
        me.attributes.new("fade", "FLOAT", "POINT").data.foreach_set("value", np.ones(len(me.vertices), np.float32))
        self.halo_o = bpy.data.objects.new("halo", me); bpy.context.scene.collection.objects.link(self.halo_o)

    def apply(self, F):
        a, t = F["actor"], F["t"]
        asp = 9 / 16
        world = lambda sx, sy: Vector(((sx - .5) * FRAME_H * asp, 0, (.5 - sy) * FRAME_H))
        pos, hole = world(a["sx"], a["sy"]), world(a["holeX"], a["holeY"])
        scale = a["h"] * FRAME_H / 2.6
        R = Euler([math.radians(v) for v in a["rot"]], "XYZ").to_matrix().to_4x4() @ Matrix.Rotation(math.radians(a["spin"]), 4, "Z")
        path = a["path"]
        M = Matrix.Translation(pos) @ R @ Matrix.Scale(scale, 4) @ Matrix.Translation(-md.PIVOT)
        bones = rig.matrices(a["pose"], a["pose2"], a["mix"])
        # trục đầu -> chân (3D); điểm "xa" nằm trên tia nhìn tới tâm hố -> chân bị hút đúng vào bóng đen
        head = M @ Vector((0, 0, 2.14)); foot = M @ Vector((0, 0, -.46))
        axis = foot - head; length = max(axis.length, 1e-4); axis.normalize()
        eye = Vector((0, -DIST, 0)); ray = (hole - eye).normalized()
        far = np.array(eye + ray * DIST * a["depth"], np.float32)
        warp = fx.Warp(np.array(head, np.float32), np.array(axis, np.float32), length, a["stretch"], a["front"], far)
        m = np.array(M, np.float32)
        surface = None
        if path:
            lg = self.suit
            legs = ap.leg_lines(md.unit(lg.relax(rig.skin(lg.rest, lg.W, bones))), lg.leg, lg.side)
            warp = ap.PathWarp(ap.Path(path, DIST, FRAME_H), path["L0"], a["stretch"], path["thin"], math.radians(a["spin"]),
                               a["front"], legs)
        for p in self.parts:
            posed = p.relax(rig.skin(p.rest, p.W, bones))
            co = md.unit(posed)
            if not path: co = co @ m[:3, :3].T + m[:3, 3]
            if p is self.suit: surface = co.copy()
            co, s = warp(co, p.leg, p.side) if path else warp(co)
            p.o.data.vertices.foreach_set("co", co.astype(np.float32).ravel()); p.o.data.update()
            vis = warp.fade(co, s)
            if a["parts"] == "arms": vis = vis * np.clip((p.arm - .35) / .4, 0, 1)
            p.fade.data.foreach_set("value", vis.astype(np.float32))
            hot = min(1.0, warp.k * .10) * np.clip((s - .45) / .5, 0, 1) if warp.k > 0 else np.zeros(len(co))
            if path: hot = np.maximum(hot, warp.merge * .85 * p.leg * np.clip((s - .6) / .38, 0, 1) ** 1.5)
            p.hot.data.foreach_set("value", hot.astype(np.float32))
        # đèn: viền cam từ phía đĩa/hố, viền xanh phía đối diện
        d = hole - pos
        if a["key"]: d = Vector((a["key"][0], 0, a["key"][1]))
        if d.length < .05: d = Vector((-.6, 0, .6))
        d.normalize()
        key = Vector((d.x, .12, d.z)).normalized()
        for n, v in zip(("kx", "ky", "kz"), key): am.knobs(n, v)
        for n, v in zip(("fx", "fy", "fz"), (-key.x, -.25, -key.z + .15)): am.knobs(n, v)
        for n, v in (dict(dense=0.0, vis=1.0, env=2.1, facek=0.0, pk=1.0) | a["knobs"]).items(): am.knobs(n, v)
        am.knobs("vx", .05 * math.sin(t * .7) + d.x * .03); am.knobs("vz", .04 * math.cos(t * .9))
        for m in am.ALL:
            if "gain" in m.node_tree.nodes and m.name in ("suit", "hard", "pack", "helm", "visor", "inner"):
                m.node_tree.nodes["gain"].outputs[0].default_value = a["gain"]
        self.halo_o.location = pos + Vector((0, .8, 0)); self.halo_o.scale = (scale * 2.1,) * 3
        self.halo.node_tree.nodes["gain"].outputs[0].default_value = .10 * a["halo"]
        self.halo_o.hide_render = a["halo"] <= 0
        hands = []
        for t_ in (".R", ".L"):
            Rb, tb = bones["hand" + t_]; tip = Rb @ Vector(rig.BONES["hand" + t_][2]) + tb
            hands.append(np.array(M @ (tip * md.K + Vector((0, 0, md.Z0))), np.float32))
        if path:
            ap.stream(self.fx, warp, t)
            for q in (self.fx.t, self.fx.h): q.o.hide_render = True
            return
        self.fx.update(t, a, surface, warp, np.array(hole, np.float32), far, np.array(pos, np.float32), scale, hands)

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    J, scale, out, env = json.load(open(a[0])), int(a[1]), a[2], a[3]
    os.makedirs(out, exist_ok=True)
    want = [int(x) for x in a[4:]] or range(len(J["frames"]))
    todo = [i for i in want if J["frames"][i]["actor"]["show"] and (a[4:] or not os.path.exists(f"{out}/{i:05d}.png"))]
    if not todo: return
    setup(scale); actor = Actor(env); t0 = time.time()
    for n, i in enumerate(todo):
        actor.apply(J["frames"][i])
        exr = f"{out}/tmp-{i:05d}.exr"
        bpy.context.scene.render.filepath = exr
        bpy.ops.render.render(write_still=True)
        pack(exr, f"{out}/{i:05d}.png")
        if n % 40 == 0: print(f"TIME {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
