"""Mô hình giải phẫu: thân, hô hấp, thanh quản tách nhóm (NIH 3DPX-013408), đường ăn, lõi sáng, sóng tiếng, khí."""
import paths, bpy, math
from mathutils import Matrix, Vector
import anatomy, airflow, mats, geo, props
from timeline import XC
from folds import Z

def larynx_parts(objs):
    out = {"flap": None, "cart": [], "musc": []}
    for o in objs:
        n = o.name
        if "Aryepiglottic" in n or "Thyroepiglott" in n: bpy.data.objects.remove(o)  # cơ bám nắp: không gập theo được
        elif "Epiglottic" in n: out["flap"] = o
        elif "Cartilage" in n: out["cart"].append(o)
        else: out["musc"].append(o)
    return out

def flap(o):
    """Đặt gốc xoay ở cuống nắp, làm mượt, cho dày."""
    vs = [v.co.copy() for v in o.data.vertices]
    low = min(v.z for v in vs); base = [v for v in vs if v.z < low + .004]
    pivot = sum(base, Vector()) / len(base)
    o.data.transform(Matrix.Scale(1.12, 4) @ Matrix.Translation(-pivot)); o.location = pivot
    s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = 2
    mat = mats.glass("flap", "9ff4ff", power=1.5, k=.72, fill=.06, dense=.82, spec=.30, shade=.07)
    anatomy.paint([o], mat)
    return pivot, mat

def core(name, pts, color, radius):
    m = mats.glow(name, color, 0.0, soft=2.0)
    return geo.tube(name, pts, radius, m, taper=lambda u: min(1, .25 + u * 6, .25 + (1 - u) * 6), segs=16, n=60), m

def lumen(name, pts, color, radius):
    """Lòng ống đầy màu, mép trên mờ dần (không vuốt nhọn)."""
    g = mats.G(name); u = g.attr("u")
    body = g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), .8)
    m = g.additive(color, g.mul(body, g.range(u, 0.0, .22), g.range(u, .86, 1.0, 1, 0), g.val("gain", 0.0)))
    return geo.tube(name, pts, radius, m, segs=24, n=60), m

def skin_mask(mat):
    """Thêm núm 'narrow': chỉ giữ da quanh đầu - cổ, mờ vai và ngực (hết mảnh cắt lớp bay ngang cổ)."""
    g = mats.G.__new__(mats.G); g.m, g.t = mat, mat.node_tree
    em = next(n for n in g.t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    p = g.position()
    side = g.range(g.math("ABSOLUTE", p["X"]), .058, .082, 1.0, 0.0)
    low = g.range(p["Z"], 1.395, 1.455)
    keep = g.add(1.0, g.mul(g.val("narrow", 0.0), g.math("SUBTRACT", g.mul(side, low), 1.0)))
    g.link(g.mul(old, keep), em.inputs["Strength"])

def food_pipe():
    mat = mats.glass("eso2", "4a90ff", power=1.5, k=.30, fill=.010, ends=True, rim2="6fb4ff")
    pts = [(0, -.026, 1.490), (0, -.010, 1.452), (0, -.004, 1.405), (0, .006, 1.355), (.004, .009, 1.30),
           (.010, .010, 1.22), (.012, .010, 1.15)]
    return mat, geo.tube("eso", pts, .0095, mat, segs=20)

class Air:
    def __init__(self, center):
        low = [tuple(center(z)) for z in (1.395, 1.355, 1.32, 1.29)]
        thru = [(XC, -.053, 1.425), (XC, -.054, Z), (XC, -.050, 1.462)]
        self.a = airflow.Stream("in", [(0, -.285, 1.500), (0, -.205, 1.520), (0, -.162, 1.533)] + props.NOSE[:-2] +
                                thru[::-1] + low, wide=.014, tight=.0036, count=220, seed=3, color="ffc24a")
        self.b = airflow.Stream("out", low[::-1] + thru + [(0, -.040, 1.490), (0, -.072, 1.519)] +
                                [(0, -.150, 1.512), (0, -.230, 1.505)], wide=.005, tight=.0028, count=130, seed=9,
                                color="ffc24a")
        self.c = airflow.Stream("up", [(XC, -.052, 1.385), (XC, -.054, 1.42), (XC, -.056, Z), (XC, -.056, 1.465),
                                (XC, -.054, 1.485)], wide=.003, tight=.0026, count=90, seed=17, color="ffc24a")
        self.hold = self.a.path.u_near((XC, -.053, 1.452))  # ngừng thở: khí đứng trên dây thanh
        for st in (self.a, self.b, self.c):
            for m in st.mats:  # lõi của Video 1 màu bạc hà: đổi sang vàng ấm
                em = next(n for n in m.node_tree.nodes if n.type == "EMISSION")
                if m.name.endswith("_core"): em.inputs["Color"].default_value = (*mats.lin("ffe9ae"), 1)
            me = airflow.dot_mesh("ffd36a")
            for o, *_ in st.dots: o.data = me

class Waves:
    def __init__(self):
        self.items = []
        for i in range(4):
            m = mats.glow(f"ring{i}", "ffd27a", 0.0)
            pts = [(math.cos(k / 48 * 6.2832) * .0105, math.sin(k / 48 * 6.2832) * .0145, 0) for k in range(49)]
            self.items.append((geo.tube(f"ring{i}", pts, .00022, m, segs=6, n=96), m))

    def set(self, level, t):
        for i, (o, m) in enumerate(self.items):
            p = (t * 1.5 + i / 4) % 1.0
            o.hide_render = level < .02
            o.location = (XC, -.056, Z + .002 + p * .012)
            k = .75 + p * 1.15; o.scale = (k, k, k)
            mats.knob(m, "gain", level * .9 * (1 - p) * min(1, p * 5))

class Bump:
    """Chỗ nhô thanh quản trên da: phồng nhẹ và đi lên khi nuốt."""
    def __init__(self, skin, tree):
        self.me = skin.data
        hit = tree.ray_cast(Vector((0, -.4, 1.437)), Vector((0, 1, 0)))[0]
        self.point = hit
        self.base = [v.co.copy() for v in self.me.vertices]
        self.near = [i for i, c in enumerate(self.base) if (c - hit).length < .045]
        self.last = None
        print("CỔ", tuple(round(x, 4) for x in hit), flush=True)

    def set(self, level, lift, amp=1.0):
        key = (round(level, 3), round(lift, 3), round(amp, 3))
        if key == self.last: return
        self.last = key
        for i in self.near:
            c = self.base[i]; dz = c.z - (self.point.z + lift * .011 * amp); r2 = (c.x ** 2) / .00016 + dz ** 2 / .00012
            front = 1 if c.y < self.point.y + .02 else 0
            self.me.vertices[i].co = c + Vector((0, -.0072 * level * front * math.exp(-r2), 0))
        self.me.update()
