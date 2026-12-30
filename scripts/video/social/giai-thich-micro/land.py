"""Vùng đất da: nếp gấp hình đa giác (Voronoi), lỗ chân lông dạng phễu, sợi lông như thân cây thủy tinh."""
import paths, bpy, math, random
import numpy as np
from mathutils import Vector
import geo, mats, matsm

PORES = [(6.0, 9.0, 1.7, 6.5), (-11.0, 1.0, 1.1, 4.0), (-7.0, 22.0, 1.3, 5.0), (15.0, 20.0, 1.2, 4.0),
         (16.0, -5.0, 1.0, 3.5), (-19.0, 14.0, 1.0, 3.5), (3.0, 34.0, 1.2, 4.0)]
CELL = 5.2
rng = np.random.default_rng(11)
_gx, _gy = np.meshgrid(np.arange(-12, 13), np.arange(-9, 17))
SEEDS = np.stack([_gx.ravel(), _gy.ravel()], 1) * CELL + rng.uniform(-.38, .38, (_gx.size, 2)) * CELL

def field(x, y):
    """x, y mảng phẳng -> (z, groove 0..1, deep 0..1)."""
    x = np.asarray(x, float); y = np.asarray(y, float)
    wx = x + .45 * np.sin(y * .9 + x * .31) + .2 * np.sin(y * 2.3)
    wy = y + .45 * np.sin(x * .8 - y * .27) + .2 * np.sin(x * 2.6)
    d1 = np.full(x.shape, 1e9); d2 = np.full(x.shape, 1e9)
    for sx, sy in SEEDS:
        d = np.hypot(wx - sx, wy - sy)
        m = d < d1
        d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
    edge = d2 - d1
    groove = np.clip(1 - edge / 1.25, 0, 1) ** 1.6
    z = -.95 * groove + .55 * np.clip(edge / CELL, 0, 1) ** .6
    z += .09 * np.sin(x * 2.1 + y * .7) * np.sin(y * 1.9 - x * .5) + .05 * np.sin(x * 5.3) * np.sin(y * 4.7)
    z += .7 * np.sin(x * .13 + 1.0) * np.sin(y * .11)
    deep = np.zeros(x.shape)
    for px, py, r, depth in PORES:
        q = np.hypot(x - px, y - py) / r
        z += .55 * np.exp(-((q - 1.55) / .45) ** 2) - depth * np.exp(-q ** 4)
        deep = np.maximum(deep, np.exp(-q ** 4))
        groove = np.maximum(groove, np.exp(-((q - 1.0) / .35) ** 2))
    return z, groove, deep

def height(x, y): return float(field(np.array([x]), np.array([y]))[0][0])
def groove_at(x, y): return float(field(np.array([x]), np.array([y]))[1][0])

def surface():
    xs = np.concatenate([np.arange(-55, -24, .7), np.arange(-24, 24, .17), np.arange(24, 55, .7)])
    ys = np.concatenate([np.arange(-34, -18, .5), np.arange(-18, 30, .17), np.arange(30, 90, .7)])
    X, Y = np.meshgrid(xs, ys); z, gr, deep = field(X.ravel(), Y.ravel())
    n, m = len(ys), len(xs)
    verts = np.stack([X.ravel(), Y.ravel(), z], 1)
    idx = np.arange(n * m).reshape(n, m)
    faces = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    o = geo.mesh_from("land", verts.tolist(), faces.tolist(), matsm.skin())
    for name, val in (("groove", gr), ("deep", deep)):
        a = o.data.attributes.new(name, "FLOAT", "POINT"); a.data.foreach_set("value", val.astype(np.float32))
    return o

def hairs():
    mat = mats.glass("hair", "9dffdc", power=1.3, k=.75, fill=.07, dense=.80, rim2="a58bff", spec=.3)
    r = random.Random(5)
    for i, (px, py, lean, length, rad) in enumerate((
            (-2.9, 7.0, (-.1, .06), 20, .62), (-7.0, 22.0, (.35, .2), 24, .65), (15.0, 20.0, (.1, .35), 22, .6),
            (-19.0, 14.0, (-.3, .25), 20, .55), (10.5, 3.0, (.3, .12), 18, .55), (3.0, 34.0, (-.15, .4), 22, .6))):
        z0 = height(px, py) + .3
        pts = [(px, py, z0 - 1.0)]
        for k in range(1, 6):
            u = k / 5
            pts.append((px + lean[0] * length * u ** 1.7 + r.uniform(-.2, .2),
                        py + lean[1] * length * u ** 1.7, z0 + length * u * (1 - .25 * u)))
        taper = lambda u: (1 - .8 * u) * (1 + .09 * (math.sin(u * 190) > .55))
        geo.tube(f"hair{i}", pts, rad, mat, taper=taper, segs=18, n=130)

def specks(count=5200):
    """Hàng nghìn chấm sáng = vi khuẩn nhìn từ xa; dồn vào khe."""
    r = np.random.default_rng(3)
    x = np.concatenate([r.uniform(-24, 24, count * 4)]); y = r.uniform(-18, 34, count * 4)
    z, gr, deep = field(x, y)
    keep = np.nonzero(r.random(len(x)) < .08 + .9 * gr * (1 - deep))[0][:count]
    mats_ = [mats.glow(f"speck{i}", c, s) for i, (c, s) in enumerate((("6dff8e", 1.5), ("8dffc8", 1.0), ("b49bff", .9)))]
    base = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
    tri = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
    for g in range(3):
        verts, faces = [], []
        for j, i in enumerate(keep[g::3]):
            s = r.uniform(.035, .085); c = (x[i] + r.uniform(-.15, .15), y[i], z[i] + s * 1.1)
            faces += [tuple(k + 6 * j for k in f) for f in tri]
            verts += [(c[0] + a * s, c[1] + b * s, c[2] + d * s) for a, b, d in base]
        geo.mesh_from(f"specks{g}", verts, faces, mats_[g])
    return mats_
