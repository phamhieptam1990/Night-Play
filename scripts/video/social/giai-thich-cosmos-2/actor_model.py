"""Phi hành gia thủy tinh dựng từ lưới người thật (Blender Studio Human Base Meshes, CC0):
bộ đồ trong ôm người (đường may phát sáng bám bề mặt), người thủy tinh và khung xương sáng bên trong, mũ, ba lô nhỏ."""
import math, paths, bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
import geo, actor_mats as am, actor_rig as rig, anatomy, actor_boots as boots

K = 2.6 / 1.74                                  # mét -> đơn vị cảnh (cao 2,6 kể cả mũ)
Z0 = -.463
PIVOT = Vector((0, 0, .80))
HEAD_C, HELM_R = Vector((0, -.035, 1.572)), (.134, .146, .146)

def unit(co): return co * K + np.array((0, 0, Z0), np.float32)

def base_body():
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 1
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    return o

def coords(me):
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); return co.reshape(-1, 3).copy()

def smooth(me, pick, rounds, factor=.6):
    bm = bmesh.new(); bm.from_mesh(me)
    vs = [v for v in bm.verts if pick(v.co)]
    for _ in range(rounds): bmesh.ops.smooth_vert(bm, verts=vs, factor=factor, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()

def modest(me):
    """Làm trơn chi tiết giải phẫu: thân, hông, bàn chân (thành giày)."""
    smooth(me, lambda c: .74 < c.z < 1.00 and abs(c.x) < .17, 90)
    smooth(me, lambda c: 1.14 < c.z < 1.36 and abs(c.x) < .15 and c.y < -.04, 40)
    smooth(me, lambda c: c.z < .085, 45)
    smooth(me, lambda c: 1.535 < c.z < 1.625 and c.y < -.075 and abs(c.x) < .075, 30, .5)     # mặt dịu, không cau mày

def inflate(me, amount):
    me.update()
    co = coords(me); no = np.empty(len(co) * 3, np.float32); me.vertices.foreach_get("normal", no)
    co += no.reshape(-1, 3) * amount(co)[:, None]
    me.vertices.foreach_set("co", co.ravel()); me.update()

def seams(co, W):
    """Khoảng cách tới đường may (ấm) và khớp (xanh) tính trên tư thế gốc -> độ sáng từng đỉnh."""
    warm, cyan = np.zeros(len(co), np.float32), np.zeros(len(co), np.float32)
    line = lambda d, w: np.exp(-(d / w) ** 2).astype(np.float32)
    top = W.argmax(1)
    def ring(bone, f, out, w=.0062):
        _, a, b = rig.BONES[bone]; a, b = np.array(a, np.float32), np.array(b, np.float32)
        d = b - a; L = np.linalg.norm(d); d /= L
        m = np.isin(top, [rig.NAMES.index(bone)] + [rig.NAMES.index(x) for x in near.get(bone, ())])
        m &= np.linalg.norm((co - a) - np.outer((co - a) @ d, d), axis=1) < .13
        out[m] = np.maximum(out[m], line(np.abs((co[m] - a) @ d - f * L), w))
    near = {}
    for t in (".R", ".L"):
        near.update({"up" + t: ("chest", "fore" + t), "fore" + t: ("up" + t, "hand" + t),
                     "thigh" + t: ("hips", "shin" + t), "shin" + t: ("thigh" + t, "foot" + t)})
    for t in (".R", ".L"):
        ring("up" + t, .10, warm); ring("up" + t, .93, cyan); ring("fore" + t, .14, cyan); ring("fore" + t, .93, warm, .008)
        ring("thigh" + t, .16, warm); ring("thigh" + t, .93, cyan); ring("shin" + t, .10, cyan); ring("shin" + t, .80, warm, .008)
    torso = np.isin(top, [rig.NAMES.index("hips"), rig.NAMES.index("chest")])
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    warm += torso * line(z - .985, .0075)                                     # thắt lưng
    cyan += torso * (y > .0) * (z > 1.0) * line(x, .0055)                     # sống lưng
    warm += torso * (z > 1.0) * (z < 1.33) * line(np.abs(x) - (.085 + .12 * np.clip(z - 1.0, 0, 1)), .0055) * (y < -.02)
    return np.clip(warm, 0, 1), np.clip(cyan, 0, 1)

class Part:
    """Một lưới: toạ độ gốc (mét) + trọng số xương; mỗi khung chỉ ghi lại đỉnh."""
    def __init__(self, o, W):
        self.o, self.W = o, W.astype(np.float32)
        self.rest = coords(o.data)
        n = len(self.rest)
        self.arm = self.W[:, [i for i, b in enumerate(rig.NAMES) if b.split(".")[0] in ("fore", "hand")]].sum(1)
        idx = lambda t: [i for i, b in enumerate(rig.NAMES) if b.split(".")[0] in ("thigh", "shin", "foot") and b.endswith(t)]
        right, left = self.W[:, idx(".R")].sum(1), self.W[:, idx(".L")].sum(1)
        self.leg, self.side = right + left, np.where(right >= left, 1, -1)
        for k in ("fade", "hot"): o.data.attributes.new(k, "FLOAT", "POINT")
        self.fade, self.hot = o.data.attributes["fade"], o.data.attributes["hot"]   # lấy sau khi đã thêm đủ
        self.fade.data.foreach_set("value", np.ones(n, np.float32))
        # vùng khớp (trọng số pha): làm mượt lại sau khi đặt dáng để không gãy, răng cưa
        mix = np.clip((1 - self.W.max(1)) * 4, 0, 1)
        self.joint = None
        if len(o.data.vertices) > 3000 and mix.any():
            e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
            i = np.concatenate([e[:, 0], e[:, 1]]); j = np.concatenate([e[:, 1], e[:, 0]])
            deg = np.maximum(np.bincount(i, minlength=n), 1).astype(np.float32)
            for _ in range(4): mix = np.maximum(mix, np.bincount(i, weights=mix[j], minlength=n) / deg)
            self.joint = (i, j, deg, np.clip(mix * 1.5, 0, 1).astype(np.float32)[:, None])

    def relax(self, co, rounds=14):
        """Làm mượt Taubin (không teo) quanh khớp."""
        if self.joint is None: return co
        i, j, deg, mask = self.joint
        for k in range(rounds * 2):
            acc = np.stack([np.bincount(i, weights=co[j, c], minlength=len(co)) for c in range(3)], 1)
            co = co + ((acc / deg[:, None] - co) * (.62 if k % 2 == 0 else -.64) * mask).astype(np.float32)
        return co

def attr(me, name, values):
    me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", values.astype(np.float32))

def link(name, me, mat):
    me.materials.clear(); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def rigid(o, bone):
    bpy.context.view_layer.update()
    if o.modifiers:
        o.data = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear()
    o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
    W = np.zeros((len(o.data.vertices), len(rig.NAMES)), np.float32); W[:, rig.NAMES.index(bone)] = 1
    return Part(o, W)

def box(loc, size, mat, bev):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, segments=6, affect="EDGES", profile=.5)
    me = bpy.data.meshes.new("box"); bm.to_mesh(me); bm.free()
    o = link("box", me, mat); o.location = loc
    return o

def torus(center, rx, ry, t, mat, rot=(0, 0, 0)):
    pts = [(math.cos(k / 48 * 6.2832) * rx, math.sin(k / 48 * 6.2832) * ry, 0) for k in range(49)]
    o = geo.tube("t", pts, t, mat, segs=10, n=96); o.location = center; o.rotation_euler = rot
    return o

def ellipsoid(name, center, radii, mat):
    o = geo.sphere(name, center, 1.0, mat, 6, radii); return o

def visor_cap(mat, nu=72, nv=40):
    """Kính trước mặt: chỏm ellipsoid viền bo tròn đều (siêu elip), không răng cưa."""
    def point(x, y, grow=.988):
        az, el = x * math.radians(68), y * math.radians(36) - .03
        d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
        return HEAD_C + Vector((d.x * HELM_R[0], d.y * HELM_R[1], d.z * HELM_R[2])) * grow
    def square(u, v):                      # ô vuông -> siêu elip
        k = max(abs(u), abs(v)); r = (abs(u) ** 4 + abs(v) ** 4) ** .25
        f = k / r if r > 1e-6 else 0
        return u * f, v * f
    verts = [point(*square(i / nu * 2 - 1, j / nv * 2 - 1)) for j in range(nv + 1) for i in range(nu + 1)]
    faces = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i)
             for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new("visor"); me.from_pydata(verts, [], faces)
    o = link("visor", me, mat)
    edge = [(math.cos(t / 80 * 6.2832), math.sin(t / 80 * 6.2832)) for t in range(81)]
    ring = [point(math.copysign(abs(c) ** .5, c), math.copysign(abs(s) ** .5, s), .996) for c, s in edge]
    return o, ring

def bones_glow(mat):
    """Khung xương gợi ý: cột sống, xương đòn, sườn, chậu, xương dài."""
    out = []
    def tube(pts, r, bone, taper=None):
        out.append(rigid(geo.tube("b", pts, r, mat, taper=taper, segs=8, n=40), bone))
    for i in range(13):
        z = .98 + i * .034
        out.append(rigid(geo.sphere("v", (0, .045, z), .0070, mat, 2), "chest" if z > 1.10 else "hips"))
    for s, t in ((1, ".R"), (-1, ".L")):
        tube([(s * .012, -.060, 1.375), (s * .075, -.050, 1.392), (s * .170, .010, 1.372)], .0052, "chest")
        tube([(s * .010, .020, .935), (s * .085, -.010, 1.000), (s * .120, .020, .955), (s * .060, -.040, .880)], .0050, "hips")
        for bone in ("up", "fore", "thigh", "shin"):
            _, a, b = rig.BONES[bone + t]; a, b = Vector(a), Vector(b)
            tube([a.lerp(b, .08), a.lerp(b, .5), a.lerp(b, .92)], .0044 if bone in ("up", "thigh") else .0036, bone + t,
                 lambda u: .25 + .75 * math.sin(math.pi * min(.93, max(.07, u))) ** .35 + .55 * abs(u - .5) ** 3 * 8)
        _, a, b = rig.BONES["hand" + t]; a, b = Vector(a), Vector(b)
        for k in (-1, 0, 1): tube([a, a.lerp(b, .8) + Vector((0, k * .022, 0))], .0022, "hand" + t, lambda u: 1.0 - .55 * u)
    return out

def build(env):
    suit = am.glass("suit", "102252", .17, seams=True)
    inner = am.inner("inner")
    hard = am.glass("hard", "1b3a7c", .40, tint="a8d0ff")
    pack = am.glass("pack", "1b3a7c", .40, tint="a8d0ff", knob="pk")
    helm = am.glass("helm", "0c1430", .015, tint="ffe2b0")
    trim = am.glow("trim", "ffc97a", 1.5); cyan = am.glow("cyan", "7fd8ff", 1.4)
    bone = am.glow("bone", "7fc4ff", .42, soft=1.1); heart = am.glow("core", "ffc06a", 1.5, soft=1.4)
    halo2 = am.glow("core2", "ff8a28", .16, soft=2.6)
    o = base_body()
    anatomy.hollow(o.data); anatomy.close_eyes(o.data)
    body = o.data; bpy.context.view_layer.update()
    base_co = coords(body)
    W = rig.auto_weights(o)
    modest(body)
    parts = []
    # người thủy tinh bên trong: thu vào một chút (đầu giữ nguyên)
    ime = body.copy()
    inflate(ime, lambda c: -.007 * (c[:, 2] < 1.45))
    attr(ime, "face", (coords(ime)[:, 2] > 1.45).astype(np.float32))
    ico = coords(ime)
    bm = bmesh.new(); bm.from_mesh(ime); boots.cut_feet(bm); bm.to_mesh(ime); bm.free()
    parts.append(Part(link("inner", ime, inner), rig.transfer(ico, W, coords(ime))))
    # bộ đồ: bỏ đầu, phồng nhẹ, chia mịn một lần
    sme = body.copy()
    bm = bmesh.new(); bm.from_mesh(sme)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if (c := f.calc_center_median()).z > 1.452 and abs(c.x) < .12],
                     context="FACES")
    boots.cut_feet(bm)
    bm.to_mesh(sme); bm.free()
    inflate(sme, lambda c: np.where(c[:, 2] < .11, .016, np.where(np.abs(c[:, 0]) > .36, .0028, .0075)))
    so = link("suit", sme, suit)
    mod = so.modifiers.new("s", "SUBSURF"); mod.levels = mod.render_levels = 2
    bpy.context.view_layer.update()
    so.data = bpy.data.meshes.new_from_object(so.evaluated_get(bpy.context.evaluated_depsgraph_get())); so.modifiers.clear()
    sW = rig.transfer(base_co, W, coords(so.data))
    warm, cy = seams(coords(so.data), sW)
    attr(so.data, "seam_w", warm); attr(so.data, "seam_c", cy)
    parts.append(Part(so, sW))
    for s, t in ((1, ".R"), (-1, ".L")):              # ủng trơn + viền cổ ủng, viền đế
        shoe = boots.boot(base_co, s, hard, link)
        parts.append(rigid(shoe, "foot" + t)); shoe_mesh = parts[-1].o.data
        for z, mat, r in ((.106, trim, .0032), (.026, cyan, .0022)):     # viền cổ ủng, viền đế
            parts.append(rigid(boots.rings(shoe_mesh, z, mat, r), "foot" + t))
    parts += bones_glow(bone)
    parts.append(rigid(geo.sphere("heart", (-.025, -.035, 1.235), .022, heart, 4), "chest"))
    parts.append(rigid(geo.sphere("hh", (-.02, -.035, 1.235), .075, halo2, 4), "chest"))
    # ba lô gọn, hộp ngực, vòng cổ
    parts.append(rigid(box((0, .150, 1.205), (.215, .082, .300), pack, .032), "chest"))
    for s in (1, -1):
        parts.append(rigid(geo.tube("pipe", [(s * .075, .197, 1.085), (s * .075, .197, 1.325)], .017, pack, segs=12), "chest"))
        parts.append(rigid(geo.sphere("j", (s * .075, .197, 1.072), .011, cyan, 3), "chest"))
        parts.append(rigid(geo.tube("strap", [(s * .085, .12, 1.34), (s * .10, .045, 1.42), (s * .098, -.055, 1.375),
                                              (s * .075, -.122, 1.27)], .0075, hard, segs=8), "chest"))
    parts.append(rigid(box((0, -.138, 1.215), (.092, .022, .058), hard, .009), "chest"))
    for x, col in ((-.024, "ffb648"), (0, "7fd0ff"), (.024, "ff7a4a")):
        parts.append(rigid(geo.sphere("l", (x, -.152, 1.215), .0065, am.glow("l" + col, col, 2.4), 2), "chest"))
    parts.append(rigid(torus((0, .004, 1.437), .088, .092, .009, hard), "chest"))
    parts.append(rigid(torus((0, .004, 1.447), .089, .093, .0026, trim), "chest"))
    # mũ: vỏ rất trong, kính phản chiếu phía trước, viền mảnh bám mép kính
    shell = ellipsoid("helmet", HEAD_C, HELM_R, helm)
    parts.append(rigid(shell, "head"))
    vis, ring = visor_cap(am.visor("visor", env))
    parts.append(rigid(vis, "head"))
    parts.append(rigid(geo.tube("rim", ring, .0022, trim, segs=8, n=160), "head"))
    for s in (1, -1):
        parts.append(rigid(box(HEAD_C + Vector((s * .136, .008, -.005)), (.022, .052, .062), hard, .009), "head"))
        parts.append(rigid(geo.sphere("ear", HEAD_C + Vector((s * .149, -.002, .008)), .0065, cyan, 2), "head"))
    for m in list(bpy.data.objects):                  # bỏ lưới gốc, chỉ giữ các phần đã dựng
        if m.type == "MESH" and m not in [p.o for p in parts]: bpy.data.objects.remove(m)
    return parts
