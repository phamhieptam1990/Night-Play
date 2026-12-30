"""Cảnh 3D có chuyển động: mỗi hàm dựng một cảnh rồi trả về upd(t, dur) -> điểm nhãn (3D).
Ảnh tĩnh và hoạt hình dùng chung một mã."""
import bpy, math
from mathutils import Vector
import paths, mats, geo, bl, eye, fundus, cellsx, figures, humans, hand

def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

def lerp(a, b, k): return Vector(a).lerp(Vector(b), k)

def aim(pos, target, lens):
    cam = bpy.context.scene.camera
    if cam is None: cam = bl.camera(pos, target, lens)
    cam.location = Vector(pos); cam.data.lens = lens
    cam.rotation_quaternion = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y")

class Group:
    """Chỉnh độ sáng cả nhóm chất liệu (nhân với giá trị gốc)."""
    def __init__(self, ms):
        self.ms = []
        for m in ms:
            n = m.node_tree.nodes.get("gain")
            if n: self.ms.append((m, n.outputs[0].default_value))
    def set(self, k):
        for m, g in self.ms: mats.knob(m, "gain", g * k)

def mats_of(objs):
    return {m for o in objs if getattr(o, "data", None) and hasattr(o.data, "materials") for m in o.data.materials if m}

def whole_eye(parent=None, pupil=True, lens_gain=.45, nerve=False):
    """Cả con mắt; trả về (vật, nhóm kính trước, nhóm còn lại)."""
    before = set(bpy.data.objects)
    front = []
    def part(fn):
        b = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in b]
    part(lambda: eye.iris(pupil_black=False))
    if pupil:
        front += part(lambda: (eye.outer(), eye.lens(gain=lens_gain, zon=0)))
    part(lambda: eye.retina(gain=.5))
    part(lambda: (fundus.vessels(gain=.55), fundus.disc(), nerve and fundus.nerve()))
    new = [o for o in bpy.data.objects if o not in before]
    if parent:
        for o in new:
            if o.parent is None: o.parent = parent
    return new, Group(mats_of(front)), Group(mats_of([o for o in new if o not in front]))

def black_pupil():
    g = mats.solid("pupilb", "01040c", 1.0, "01040c", 0.0)
    v = [Vector((0, eye.IRIS_Y + .012, 0))] + [Vector((math.cos(a / 64 * 6.2832) * eye.PUPIL, eye.IRIS_Y + .012,
                                                       math.sin(a / 64 * 6.2832) * eye.PUPIL)) for a in range(64)]
    geo.mesh_from("pupil", v, [(0, 1 + a, 1 + (a + 1) % 64) for a in range(64)], g)
    return g

# ---------- a: mặt người, một mắt mở -> vào con mắt thủy tinh
def face():
    me, base = humans.face_mesh()
    skin = bl.lit("fskin", "010409", "03101c", "0b2638", "3cc4d0", .90, .88)
    obj = geo.obj("face", me, skin)
    C = Vector((humans.anatomy.EYE_X, -.0995, humans.anatomy.EYE_Z))
    iris, lid_objs, lid_ms = humans.open_eye(C, lid=False)
    lids = humans.skin_lids(base) + [humans.lid_rim(base, bl.lit("lidm", "03121f", "0a2c44", "1c5c78", "2a8098", .9, .35))]; lid_objs = lid_objs + lids; lid_ms = lid_ms | mats_of(lids)
    G = Group(lid_ms | {skin})
    root = humans.empty("big", C, humans.ES)
    new, front, rest = whole_eye(root)
    for o in new: o.hide_render = True
    front_pt = C + Vector((0, -.0125, 0))

    def upd(t, dur):
        k = smooth((t - .2) / (dur * .70))                       # đẩy vào mắt
        m = smooth((t - dur * .66) / (dur * .20))                # da tan, hiện cả con mắt
        p0, p1 = C + Vector((-.006, -.170, .002)), C + Vector((.0150, -.0792, .0050))  # mở đầu: một mắt chiếm ~45% ngang
        t0, t1 = C + Vector((-.0045, -.010, -.001)), C + Vector((0, -.0042, 0))
        d = 1 - k
        pos = p1 + (p0 - p1) * (d * d * .75 + d * .25)
        pos = pos + Vector((0, .0034 * max(0.0, t / dur - .6) / .4, 0))   # cuối cảnh vẫn đẩy vào, không đứng hình
        aim(pos, lerp(t0, t1, smooth(k * 1.6)), 90)
        G.set(max(0, 1 - 1.6 * m))
        for o in lid_objs: o.hide_render = m > .62
        obj.hide_render = m > .62
        for o in new: o.hide_render = m <= .005
        g = smooth((m - .60) / .40)                               # da tắt hẳn rồi con mắt mới hiện dần, không bật phắt
        front.set(g); rest.set(g)
        iris.location.x = .035 * math.sin(t * 1.1) * (1 - k)      # mắt khẽ động
        return {"eye": tuple(front_pt)}
    return upd

# ---------- i: con mắt nhìn thẳng, máy lượn nhẹ
def eye_alone(recap=False):
    whole_eye()
    black = black_pupil(); mats.knob(black, "alpha", .92)
    def upd(t, dur):
        u = t / max(dur, .1)
        yaw = math.radians(-16 + 30 * smooth(u)) if not recap else math.radians(-20 + 34 * u)
        dist = 9.6 - .7 * smooth(u) if not recap else 17.0 - .6 * u
        c = Vector((0, -.3, 0))
        aim(c + Vector((math.sin(yaw) * dist, -math.cos(yaw) * dist, .25)), c, 88)
        return {}
    return upd

# ---------- dive: bay qua con ngươi vào tới võng mạc
def dive():
    b = set(bpy.data.objects)
    eye.iris(pupil_black=False); eye.outer(); eye.lens(gain=.45, zon=0)
    front = Group(mats_of([o for o in bpy.data.objects if o not in b]))
    eye.retina(gain=.5)
    b = set(bpy.data.objects); fundus.sensors(); fundus.vessels(); fundus.disc(); fundus.fibers(); fundus.nerve()
    inner = Group(mats_of([o for o in bpy.data.objects if o not in b]))
    black = black_pupil()
    way = [Vector((1.35, -5.6, .38)), Vector((0, -2.0, .02)), Vector((0, -.80, 0)), Vector((.06, -.34, .01))]

    def pos_at(k):
        a, b_, c, d = way
        if k < .5: return lerp(a, b_, k / .5)
        if k < .72: return lerp(b_, c, (k - .5) / .22)
        return lerp(c, d, (k - .72) / .28)

    def upd(t, dur):
        k = smooth(t / (dur * .96))
        p = pos_at(k)
        target = lerp((0, -.5, 0), (-.07, .95, .01), smooth((k - .35) / .45))
        aim(p, target, 90 - 60 * smooth((k - .15) / .7))
        near = smooth((p.y + 2.4) / 1.5)                  # tới gần thì kính trước mờ đi, không loá
        front.set(1 - .88 * near)
        mats.knob(black, "alpha", 1 - smooth((p.y + 2.3) / 1.5))        # võng mạc hiện dần trong lòng con ngươi
        inner.set(.10 + .90 * smooth((k - .40) / .48))
        return {}
    return upd

# ---------- b: mắt cắt, tia sáng khúc xạ rồi hội tụ ở hố trung tâm
def cut():
    keep = lambda p: p.x < .03
    eye.outer(keep, 1.0)
    old = eye.PUPIL; eye.PUPIL = .27; eye.iris(keep, pupil_black=False, gain=.6); eye.PUPIL = old
    eye.retina(keep, 1.7)
    b = set(bpy.data.objects); fundus.vessels(gain=.45); fundus.disc(); fundus.nerve()
    for o in [o for o in bpy.data.objects if o not in b]:           # chỉ giữ nửa phía sau mặt cắt
        if o.type == "CURVE" and o.data.splines[0].points:
            pts = o.data.splines[0].points
            if sum(p.co.x for p in pts) / len(pts) > .06 and sum(p.co.y for p in pts) / len(pts) > -.45:
                bpy.data.objects.remove(o)
        elif o.name.startswith("nerve") or o.name.startswith("nfib"):
            o.hide_render = False
    rim = mats.glow("cut", "ff9d98", .55)
    arc = lambda r, a0, a1: [Vector((0, -math.cos(a) * r, math.sin(a) * r)) for a in
                             [a0 + (a1 - a0) * i / 90 for i in range(91)]]
    for s in (1, -1):
        bl.curve(arc(1.0, s * .52, s * math.pi), .010, mats.glow("cut2", "9fdcff", .7))
        bl.curve(arc(fundus.R, s * 1.1, s * math.pi), .007, rim)
    bl.curve([Vector((0, -.585 - math.cos(a) * .585, math.sin(a) * .585)) for a in [-1.09 + 2.18 * i / 60 for i in range(61)]],
             .012, mats.glow("cut3", "a8e8ff", .50))
    # thủy tinh thể: một khối thấu kính đặc
    LY, AY, AZ = -.585, .215, .43
    bl.shell("lensbody", mats.glass("lensg", "d8f6ff", power=1.5, k=.40, fill=.07, spec=.45, rim2="9fe0ff"), 1.0,
             lambda p: True, center=(0, LY, 0), scale=(.20, AY, AZ))
    oval = [Vector((.01, LY + math.cos(a) * AY, math.sin(a) * AZ)) for a in [i / 96 * 6.2832 for i in range(97)]]
    geo.mesh_from("lensface", [Vector((.0, LY, 0))] + oval, [(0, i + 1, i + 2) for i in range(96)],
                  mats.glow("lensfill", "7ad8f0", .14))
    bl.curve(oval, .0075, mats.glow("lensrim", "c8f4ff", .65), closed=True)
    fovea = Vector((0, fundus.R - .02, 0)); rays = []
    for z, col, k in ((.235, "ffd27a", .85), (0, "fff0c0", 1.0), (-.235, "ffd27a", .85)):
        cy = -.585 - math.sqrt(.585 ** 2 - z * z)
        path = [Vector((.02, -2.9, z)), Vector((.02, cy, z)), Vector((.02, LY - AY * .86, z * .84)),
                Vector((.02, LY + AY * .80, z * .60)), fovea]
        rays.append(bl.curve(path, .0095, mats.glow(f"ray{z}", col, k)))
    spot_m = mats.glow("spot", "fff4d0", 1.6); halo_m = mats.glow("spoth", "ffc870", .5, soft=2.5)
    geo.sphere("spot", fovea, .036, spot_m); geo.sphere("spoth", fovea, .13, halo_m, sub=4)
    cam = Vector((5.4, -1.9, 1.75))

    def upd(t, dur):
        k = smooth((t - .1) / min(1.6, dur * .55))
        for r in rays: r.data.bevel_factor_end = max(.001, k)
        a = smooth((k - .9) / .1); mats.knob(spot_m, "gain", 1.6 * a); mats.knob(halo_m, "gain", .5 * a)
        u = smooth(t / dur)
        aim(lerp(cam, cam + Vector((.1, .5, -.25)), u), (0, -.20, .03), 62 + 4 * u)
        return {"pupil": (0, -.62, .38), "retina": (0, -math.cos(2.3) * fundus.R, math.sin(2.3) * fundus.R), "nerve": tuple(fundus.on(fundus.DISC_U, fundus.DISC_V, 1.75))}
    return upd

# ---------- c: nhìn đáy mắt từ bên trong (đĩa thị trống)
def inside(var=1):
    fundus.sensors(); fundus.vessels(); fundus.disc(); fundus.fibers()
    bl.shell("wall", mats.glass("back", "c878e8", power=1.3, k=.10, fill=.045, rim2="ff9c8c"), 1.0, lambda p: p.y > -.1)
    D = fundus.on(fundus.DISC_U, fundus.DISC_V)
    wide = (Vector((.10, -.42, .02)), Vector((-.06, .95, 0)), 30)
    moves = {1: (wide, (Vector((-.03, -.20, .03)), Vector((-.19, .93, .025)), 41)),
             2: ((Vector((-.04, -.14, .03)), Vector((-.21, .92, .03)), 43), (Vector((-.09, .04, .035)), D, 48)),
             3: ((Vector((.0, -.30, .03)), Vector((-.12, .94, .01)), 36), (Vector((.12, -.50, .02)), Vector((-.04, .95, 0)), 30))}
    a, b = moves[var]

    def upd(t, dur):
        u = smooth(t / dur)
        aim(lerp(a[0], b[0], u), lerp(a[1], b[1], u), a[2] + (b[2] - a[2]) * u)
        return {"disc": tuple(fundus.on(fundus.DISC_U, fundus.DISC_V + fundus.DISC_R)), "disc_c": tuple(D),
                "fovea": tuple(fundus.on(0, 0)), "retina": tuple(fundus.on(24, -24))}
    return upd

# ---------- d: góc nhìn thứ nhất, cẳng tay duỗi ra, ngón cái dựng
def thumb():
    wrist = Vector((.010, .62, -.075))
    o, tip = hand.thumbs_up(wrist)
    def upd(t, dur):
        rise = 1 - smooth(t / 1.3)
        o.location = (.03 * rise, 0, -.16 * rise + .0025 * math.sin(t * 1.7))
        u = smooth(t / dur)
        aim((0, .02 * u, .012), (0, .62, .010), 66 + 6 * u)
        return {"thumb": tuple(tip + o.location + Vector((0, 0, -.014)))}
    return upd

# ---------- e: hố trung tâm
def fovea():
    cellsx.fovea_field()
    def upd(t, dur):
        u = smooth(t / dur)
        aim(lerp((0, -6.9, 4.3), (.35, -4.6, 3.3), u), (0, -.15, -.25 - .25 * u), 58)
        return {"pit": (0, 0, cellsx.pit_z(0) + .2)}
    return upd

# ---------- f: trước gương, mắt trong gương đảo
def mirror(close=False):
    irises, mid = humans.mirror()
    def upd(t, dur):
        u = smooth(t / dur)
        # mắt nhảy: đứng yên ~0,7 s rồi giật sang bên kia trong một khung
        side = (-1, 1)[int((t + .25) / .72) % 2]
        for i in irises: i.location.x = .30 * side
        if not close:
            aim(lerp((.56, .93, 1.70), (.47, .72, 1.665), u), (-.015, -.62, 1.52), 62)
        else:
            aim(lerp((.24, .20, 1.615), (.16, .06, 1.600), u), lerp(mid, mid + Vector((0, 0, -.008)), u), 205)
        return {}
    return upd

# ---------- g: nón lục và lam mỏi dần
def cones():
    rows = cellsx.ConeRows()
    def upd(t, dur):
        rows.set(smooth((t - .5) / 2.6))
        u = smooth(t / dur)
        aim(lerp((1.1, -10.6, 8.2), (.5, -9.2, 7.1), u), (0, .55, .35), 58)
        return {}
    return upd

# ---------- h: mao mạch
def vessel(var=1):
    cap = cellsx.Capillary()
    def upd(t, dur):
        pts = cap.set(t, -2.4, .62) if var == 1 else cap.set(t, -2.3, .44)
        u = smooth(t / dur)
        if var == 1: aim(lerp((1.6, -11.2, 1.7), (.9, -10.2, 1.35), u), (.1 + .3 * u, 0, -.55), 46)
        else: aim(lerp((-.6, -10.0, 1.3), (.2, -9.4, 1.15), u), (-.9 + .7 * u, 0, -.5), 47)
        return pts
    return upd

# tên cảnh -> (hàm dựng, giây lấy ảnh tĩnh, độ dài giả định)
SCENES = {"a": (face, 1.0, 11.3), "b": (cut, 3.0, 3.7), "c": (lambda: inside(1), 2.4, 3.7), "c2": (lambda: inside(2), 2.0, 4.8),
          "c3": (lambda: inside(3), 1.5, 3.1), "d": (thumb, 4.0, 10.4), "e": (fovea, 5.0, 14.1), "f": (mirror, 1.0, 11.0),
          "f2": (lambda: mirror(True), 1.0, 8.9), "g": (cones, 4.5, 5.6), "h": (vessel, 3.6, 7.3), "h2": (lambda: vessel(2), 3.0, 9.0), "i": (eye_alone, 2.0, 4.3),
          "recap": (lambda: eye_alone(True), 16.0, 22.5), "dive": (dive, 2.0, 3.6)}
