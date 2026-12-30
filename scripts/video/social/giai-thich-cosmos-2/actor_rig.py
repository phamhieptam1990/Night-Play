"""Khung xương và tư thế cho lưới người thật (tư thế gốc chữ A, mặt nhìn -Y, cao 1,69 m).
Trọng số nhiệt tự động của Blender; biến dạng theo trọng số tính bằng numpy để đổi tư thế từng khung."""
import bpy, numpy as np
from mathutils import Vector, Matrix
from mathutils.kdtree import KDTree

# tên: (xương cha, đầu, đuôi) - toạ độ mét của lưới gốc; bên phải x > 0
SIDE = {"up": ("chest", (.180, .025, 1.365), (.285, .030, 1.105)), "fore": ("up", (.285, .030, 1.105), (.372, -.035, .880)),
        "hand": ("fore", (.372, -.035, .880), (.428, -.115, .735)), "thigh": ("hips", (.095, .000, .915), (.130, .000, .495)),
        "shin": ("thigh", (.130, .000, .495), (.170, .045, .095)), "foot": ("shin", (.170, .045, .095), (.220, -.115, .010))}
BONES = {"hips": (None, (0, .01, .90), (0, .01, 1.10)), "chest": ("hips", (0, .01, 1.10), (0, .02, 1.42)),
         "head": ("chest", (0, .02, 1.42), (0, -.03, 1.69))}
for n, (p, a, b) in SIDE.items():
    for s, t in ((1, ".R"), (-1, ".L")):
        BONES[n + t] = (p + t if p in SIDE else p, (a[0] * s, a[1], a[2]), (b[0] * s, b[1], b[2]))
NAMES = list(BONES)

# tư thế = hướng từng đốt: (up, fore, hand, thigh, shin) bên phải rồi bên trái; thêm "head" nếu nghiêng đầu
def P(r, l): return {**{n + ".R": v for n, v in zip(("up", "fore", "hand", "thigh", "shin"), r)},
                     **{n + ".L": v for n, v in zip(("up", "fore", "hand", "thigh", "shin"), l)}}
POSES = {
    "drift": P([(.38, -.10, -.92), (.16, -.62, -.62), (.08, -.70, -.60), (.09, -.50, -.86), (.04, .30, -.95)],
               [(-.30, .08, -.95), (-.24, -.36, -.88), (-.16, -.40, -.90), (-.11, -.10, -.99), (-.08, .50, -.86)]),
    "reach0": P([(.40, -.34, -.85), (.20, -.86, -.30), (.10, -.90, -.20), (.08, -.34, -.94), (.03, .36, -.93)],
                [(-.28, .05, -.96), (-.20, -.40, -.89), (-.14, -.44, -.89), (-.10, -.12, -.99), (-.07, .46, -.88)]),
    "reach": P([(.64, -.60, -.48), (.30, -.88, .20), (.20, -.88, .42), (.08, -.30, -.95), (.03, .42, -.91)],
               [(-.34, .06, -.94), (-.30, -.42, -.86), (-.20, -.45, -.87), (-.10, -.08, -.99), (-.07, .52, -.85)]),
    "fall": P([(.46, -.18, .87), (.16, -.36, .92), (.05, -.40, .92), (.07, -.22, -.97), (0, .20, -.98)],
              [(-.55, -.06, .83), (-.28, -.20, .94), (-.14, -.24, .96), (-.09, -.04, -1), (-.03, .34, -.94)]),
    "stretch": P([(.20, -.04, .98), (.02, -.08, 1), (0, -.08, 1), (-.05, 0, -1), (-.07, .02, -1)],
                 [(-.20, -.02, .98), (-.02, -.06, 1), (0, -.06, 1), (.05, 0, -1), (.07, .02, -1)]),
    "flow": P([(.34, .10, -.93), (.20, .02, -.98), (.12, -.05, -.99), (.05, -.06, -1), (.02, .14, -.99)],
               [(-.30, .16, -.94), (-.18, -.06, -.98), (-.10, -.12, -.99), (-.06, .06, -1), (-.04, .22, -.97)]),
    "still": P([(.70, -.30, .12), (.30, -.42, .86), (.20, -.36, .91), (.09, -.36, -.93), (.04, .36, -.93)],
               [(-.36, .04, -.93), (-.30, -.34, -.89), (-.20, -.40, -.89), (-.12, -.04, -.99), (-.09, .52, -.85)]),
    "pov": P([(.22, -.70, -.68), (-.16, -.90, .40), (-.20, -.86, .46), (.08, -.1, -.99), (0, .1, -1)],
             [(-.22, -.70, -.68), (.16, -.90, .40), (.20, -.86, .46), (-.08, -.1, -.99), (0, .1, -1)]),
}

RADIUS = {"hips": .150, "chest": .155, "head": .095, "up": .058, "fore": .045, "hand": .045,
          "thigh": .082, "shin": .058, "foot": .050}

def auto_weights(obj, rounds=34):
    """Gán mỗi đỉnh cho xương gần nhất (khoảng cách trừ bán kính chi), rồi làm mượt trọng số theo cạnh lưới."""
    me = obj.data
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    score = np.full((len(co), len(NAMES)), 9.0, np.float32)
    for j, n in enumerate(NAMES):
        _, a, b = BONES[n]; a, b = np.array(a, np.float32), np.array(b, np.float32)
        d = b - a
        u = np.clip((co - a) @ d / (d @ d), 0, 1)
        score[:, j] = np.linalg.norm(co - a - u[:, None] * d, axis=1) - RADIUS[n.split(".")[0]]
        if "." in n: score[co[:, 0] * (1 if n.endswith(".R") else -1) < 0, j] = 9.0
    W = np.zeros_like(score); W[np.arange(len(co)), score.argmin(1)] = 1
    e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
    i, k = np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]])
    deg = np.bincount(i, minlength=len(co)).astype(np.float32)[:, None]
    for _ in range(rounds):
        acc = np.stack([np.bincount(i, weights=W[k, j], minlength=len(co)) for j in range(len(NAMES))], 1)
        W = (.4 * W + .6 * acc / np.maximum(deg, 1)).astype(np.float32)
    return W / W.sum(1)[:, None]

def transfer(src_co, W, dst_co):
    kd = KDTree(len(src_co))
    for i, c in enumerate(src_co): kd.insert(c, i)
    kd.balance()
    out = np.empty((len(dst_co), W.shape[1]), np.float32)
    for i, c in enumerate(dst_co):
        near = kd.find_n(c, 4); w = np.array([1 / (d + 1e-4) for _, _, d in near])
        out[i] = (W[[j for _, j, _ in near]] * (w / w.sum())[:, None]).sum(0)
    return out

POSES["wake"] = dict(POSES["drift"], **{"fore.L": (-.30, -.80, -.45), "hand.L": (-.20, -.90, -.10)})

def matrices(a, b, k):
    """Ma trận (R 3x3, t) của từng xương cho tư thế pha giữa a và b."""
    mats = {}
    for n, (par, head, tail) in BONES.items():
        head, tail = Vector(head), Vector(tail)
        R = mats[par][0] if par else Matrix.Identity(3)
        pos = (mats[par][0] @ head + mats[par][1]) if par else head
        if n in POSES[a]:
            d = Vector(POSES[a][n]).normalized().lerp(Vector(POSES[b][n]).normalized(), k).normalized()
            R = (R @ (tail - head)).normalized().rotation_difference(d).to_matrix() @ R
        mats[n] = (R, pos - R @ head)
    return mats

def skin(rest, W, mats):
    out = np.zeros_like(rest)
    for i, n in enumerate(NAMES):
        w = W[:, i]
        if not w.any(): continue
        R = np.array(mats[n][0], np.float32); t = np.array(mats[n][1], np.float32)
        out += (rest @ R.T + t) * w[:, None]
    return out
