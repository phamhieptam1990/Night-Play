"""Lớp diễn viên trong Blender: Blender -b --python actor.py -- <frames.json> <tỉ lệ %> <ra> <env.png> [chỉ số...]
Mỗi khung: PNG rộng gấp đôi (trái màu nhân sẵn alpha, phải alpha) + JSON điểm neo trên màn hình. Bỏ qua khung đã có."""
import bpy, json, math, os, struct, sys, time, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths
import numpy as np
from mathutils import Euler, Matrix, Vector
import actor_mats as am, actor_model as md, actor_rig as rig, actor_extra as ex

DIST, VFOV = 10.0, 30.0
FRAME_H = 2 * DIST * math.tan(math.radians(VFOV / 2))
INNER = ("bone", "core", "core2")

def setup(scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = 16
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

def screen(p):
    d = p.y + DIST; t = math.tan(math.radians(VFOV / 2))
    return [.5 + p.x / (2 * d * t * 9 / 16), .5 - p.z / (2 * d * t)]

class Actor:
    def __init__(self, env):
        self.parts = md.build(env)
        self.suit = max(self.parts, key=lambda p: len(p.rest))
        self.tear = ex.Tear(self.suit)
        self.skin = ex.Skin()
        self.bub = ex.Bubbles()
        self.gloves = ex.Gloves(self.suit)
        self.lip = ex.MouthOpen()
        self.lungs = None

    def show(self, p, on, vis=1.0, hot=0.0):
        p.o.hide_render = not on or vis <= .001

    def put(self, p, co, vis, hot=0.0):
        n = len(co)
        p.o.data.vertices.foreach_set("co", co.astype(np.float32).ravel()); p.o.data.update()
        p.fade.data.foreach_set("value", np.full(n, vis, np.float32))
        p.hot.data.foreach_set("value", np.full(n, hot, np.float32))

    def apply(self, F):
        a = F["actor"]; kind = a["kind"]
        world = Vector(((a["sx"] - .5) * FRAME_H * 9 / 16, 0, (.5 - a["sy"]) * FRAME_H))
        scale = a["h"] * FRAME_H / 2.6
        R = Euler([math.radians(v) for v in a["rot"]], "XYZ").to_matrix().to_4x4()
        bones = rig.matrices(a["pose"], a["pose2"] or a["pose"], a["mix"])
        def posed(bone, pt):                     # điểm ở tư thế gốc (mét) -> đơn vị cảnh đã đặt dáng
            if kind == "lungs": q = Vector(pt)
            else:
                Rb, tb = bones[bone]; q = Rb @ Vector(pt) + tb
            return q * md.K + Vector((0, 0, md.Z0))
        anchor = posed(a["anchor"][0], a["anchor"][1:]) if a["anchor"] else md.PIVOT
        M = Matrix.Translation(world) @ R @ Matrix.Scale(scale, 4) @ Matrix.Translation(-anchor)
        m = np.array(M, np.float32)
        place = lambda co: md.unit(co) @ m[:3, :3].T + m[:3, 3]
        def skinned(p, rounds=True):
            q = rig.skin(p.rest, p.W, bones)
            if a["breathe"] and len(p.rest) > 3000 and p is self.suit:        # ngực phập phồng
                q[:, 1] -= a["breathe"] * .016 * np.exp(-((p.rest[:, 2] - 1.24) / .13) ** 2 - (p.rest[:, 0] / .16) ** 4) * (p.rest[:, 1] < .02)
            return p.relax(q) if rounds else q
        key = Vector((a["key"][0], -.2, a["key"][1])).normalized()
        for n, v in zip(("kx", "ky", "kz"), key): am.knobs(n, v)
        for n, v in zip(("fx", "fy", "fz"), (-key.x, -.25, -key.z + .15)): am.knobs(n, v)
        for n, v in (dict(dense=0.0, vis=1.0, env=1.6, facek=0.0, pk=1.0) | a["knobs"]).items(): am.knobs(n, v)
        am.knobs("vx", a["venv"][0]); am.knobs("vz", a["venv"][1])
        for mm in am.ALL:
            if "gain" in mm.node_tree.nodes and mm.name in ("suit", "hard", "pack", "helm", "visor", "inner", "skin"):
                mm.node_tree.nodes["gain"].outputs[0].default_value = a["gain"]
        am.knobs("vis", a["knobs"].get("vis", 1.0))
        for p in self.parts + (self.gloves.parts if kind == "suit" else []):
            name = p.o.data.materials[0].name
            on = kind == "suit" or (kind == "skin" and name in INNER)
            vis = a["inner"] if name in INNER else (a["suitVis"] if name in ("suit", "pack", "hard") else 1.0)
            p.o.hide_render = not on
            if on:
                if a["armOnly"]: vis = vis * np.clip((p.rest[:, 0] - .19) / .05, 0, 1)
                p.o.data.vertices.foreach_set("co", place(skinned(p)).astype(np.float32).ravel()); p.o.data.update()
                p.fade.data.foreach_set("value", (np.zeros(len(p.rest)) + vis).astype(np.float32))
                warm = np.zeros(len(p.rest)) + (a["hot"] if name == "inner" else 0.0)
                if name == "suit": warm = a["hot"] * .30 * np.exp(-((p.rest[:, 2] - 1.18) / .28) ** 2)       # hơi ấm ở thân
                p.hot.data.foreach_set("value", warm.astype(np.float32))
        if kind != "suit":
            for p in self.gloves.parts: p.o.hide_render = True
        self.tear.flutter(F["t"])
        for p in self.tear.parts:
            on = kind == "suit" and a["tear"] > 0
            p.o.hide_render = not on
            if on: self.put(p, place(skinned(p, False)), a["tear"])
        sk = self.skin
        inside = kind == "suit" and a["skinIn"] > 0
        for p, on, vis in ((sk.body, kind in ("skin", "lungs") or inside, a["skinIn"] if inside else a["skin"]),
                           (sk.shell, kind in ("skin", "suit") and a["shell"] > 0, a["shell"])):
            p.o.hide_render = not on
            if not on: continue
            if p is sk.shell: p.o.data.materials[0] = sk.rim_m if kind == "suit" else sk.shell_m
            q = p.rest.copy() if kind == "lungs" else skinned(p)
            if inside and p is sk.body: vis = vis * np.clip((1.45 - p.rest[:, 2]) / .04, 0, 1)
            if kind == "suit": vis = vis * np.clip((p.rest[:, 2] - .12) / .04, 0, 1)          # trong ủng: ẩn bàn chân trần
            if a["swell"] and kind == "skin":
                q = q + p.normals * (sk.armmask * a["swell"] * .011)[:, None]
            co = place(q)
            if a["armOnly"]: vis = vis * np.clip((p.rest[:, 0] - .185) / .05, 0, 1) * np.clip((p.rest[:, 2] - .55) / .1, 0, 1)
            if kind == "lungs": vis = vis * np.clip((p.rest[:, 2] - 1.05) / .2, 0, 1) * np.clip(1.6 - np.abs(p.rest[:, 0]) / .17, 0, 1)
            p.o.data.vertices.foreach_set("co", co.astype(np.float32).ravel()); p.o.data.update()
            p.fade.data.foreach_set("value", (np.zeros(len(co)) + vis).astype(np.float32))
            p.hot.data.foreach_set("value", np.full(len(co), a["hot"], np.float32))
        if a["bubbles"] > 0: self.bub.set(a["bubbles"])
        for p in self.bub.parts:
            p.o.hide_render = a["bubbles"] <= 0
            if a["bubbles"] > 0: self.put(p, place(rig.skin(p.rest, p.W, bones)), 1.0)
        if kind == "lungs":
            self.lungs = self.lungs or ex.Lungs()
            self.lungs.set(M, a["lung"], a["lungSize"])
        elif self.lungs: self.lungs.hide()
        for lp in self.lip.parts:
            lp.o.hide_render = not (kind == "lungs" and a["mouth"] > 0)
            if not lp.o.hide_render: self.put(lp, place(lp.rest), a["mouth"])
        # điểm neo cho hiệu ứng 2D và nhãn
        pts = dict(tear=("chest", self.tear.mouth), head=("head", (0, -.035, 1.572)), chest=("chest", (0, -.05, 1.25)),
                   mouth=("head", ex.MouthOpen.AT), lungL=("chest", (-.075, -.06, 1.26)), arm=("fore.R", (.325, -.01, .995)), lung=("chest", (.075, -.06, 1.28)),
                   visor=("head", (0, -.19, 1.572)), feet=("hips", (0, 0, .2)))
        return {k: screen(M @ posed(b, tuple(float(v) for v in q))) for k, (b, q) in pts.items()}

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    J, scale, out, env = json.load(open(a[0])), int(a[1]), a[2], a[3]
    os.makedirs(out, exist_ok=True)
    want = [int(x) for x in a[4:] if int(x) < len(J["frames"])] if a[4:] else range(len(J["frames"]))
    todo = [i for i in want if J["frames"][i]["actor"]["show"] and not os.path.exists(f"{out}/{i:05d}.png")]
    if not todo: return
    setup(scale); actor = Actor(env); t0 = time.time()
    for n, i in enumerate(todo):
        anchors = actor.apply(J["frames"][i])
        json.dump(anchors, open(f"{out}/{i:05d}.json", "w"))
        exr = f"{out}/tmp-{i:05d}.exr"
        bpy.context.scene.render.filepath = exr
        bpy.ops.render.render(write_still=True)
        pack(exr, f"{out}/{i:05d}.png")
        if n % 40 == 0: print(f"TIME {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
