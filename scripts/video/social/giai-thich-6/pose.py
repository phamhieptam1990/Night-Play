"""Tư thế ngủ: gập tay, gập gối bằng trọng số mượt theo đoạn xương (thân giữ nguyên nên nội tạng khớp chỗ)."""
import math
import numpy as np

SHO, ELB, WRI, TIP = (.170, .005, 1.395), (.268, .012, 1.130), (.345, -.030, .900), (.420, -.085, .760)
HIP, KNE, ANK = (.090, -.005, .920), (.110, -.005, .500), (.125, .030, .085)
# (vai tới trước, gập khuỷu, khép tay vào) và (gập háng, gập gối) cho bên x>0 và x<0
ARM = {1: (20, 40, 7), -1: (48, 78, 4)}
LEG = {1: (34, 62), -1: (52, 82)}

def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def seg_dist(p, a, b):
    a, b = np.array(a), np.array(b); d = b - a
    k = np.clip((p - a) @ d / (d @ d), 0, 1)
    return np.linalg.norm(p - a - k[:, None] * d, axis=1)

def rx(p, c, deg, w):
    """Quay quanh trục X đi qua c, góc nhân trọng số w (âm = đưa phần dưới ra trước)."""
    a = np.radians(deg) * w; v = p - c
    y = v[:, 1] * np.cos(a) - v[:, 2] * np.sin(a); z = v[:, 1] * np.sin(a) + v[:, 2] * np.cos(a)
    return np.stack([v[:, 0], y, z], 1) + c

def ry(p, c, deg, w):
    a = np.radians(deg) * w; v = p - c
    x = v[:, 0] * np.cos(a) + v[:, 2] * np.sin(a); z = -v[:, 0] * np.sin(a) + v[:, 2] * np.cos(a)
    return np.stack([x, v[:, 1], z], 1) + c

def mirror(c, side): return np.array((c[0] * side, c[1], c[2]))

def arm_weights(p, side):
    S, E, W = mirror(SHO, side), mirror(ELB, side), mirror(WRI, side)
    axis = (E - S) / np.linalg.norm(E - S)
    d = np.minimum(np.minimum(seg_dist(p, S, E), seg_dist(p, E, W)), seg_dist(p, W, mirror(TIP, side)))
    along = (p - S) @ axis
    near = 1 - smooth(d, .060, .105)
    low = smooth(p[:, 0] * side, .172, .20) * smooth(-p[:, 2], -1.20, -1.14) * smooth(p[:, 2], .60, .66)
    w = np.maximum(near, low) * smooth(along, -.045, .085) * (p[:, 0] * side > .08)
    fore = w * smooth((p - E) @ ((W - E) / np.linalg.norm(W - E)), -.05, .06)
    return w, fore

def leg_weights(p, side):
    x = p[:, 0] * side; z = p[:, 2]
    mine = smooth(x, -.006, .030)
    notarm = 1 - smooth(x, .215, .24) * smooth(z, .66, .72)
    thigh = mine * notarm * (1 - smooth(z, .80, .99))
    shin = thigh * (1 - smooth(z, .44, .56))
    return thigh, shin

def pose(p):
    """p: (N,3) toạ độ đứng -> (toạ độ nằm ngủ, trọng số tay, trọng số chân)."""
    p = p.astype(np.float64); out = p.copy()
    arm = np.zeros(len(p)); leg = np.zeros(len(p))
    for side in (1, -1):
        w, fore = arm_weights(p, side); fwd, bend, inn = ARM[side]
        E, S = mirror(ELB, side), mirror(SHO, side)
        out = rx(out, E, -bend, fore)
        out = ry(out, S, inn * side, w)
        out = rx(out, S, -fwd, w)
        arm = np.maximum(arm, w)
    for side in (1, -1):
        thigh, shin = leg_weights(p, side); hip, knee = LEG[side]
        K, H = mirror(KNE, side), mirror(HIP, side)
        out = rx(out, K, knee, shin)
        out = rx(out, H, -hip, thigh)
        leg = np.maximum(leg, thigh)
    return out, arm, leg

def joint(name, side):
    """Vị trí khớp sau khi đặt tư thế (để đặt bó cơ trong tay chân)."""
    base = {"sho": SHO, "elb": ELB, "wri": WRI, "hip": HIP, "kne": KNE, "ank": ANK}
    p = mirror(base[name], side)[None, :]; one = np.ones(1)
    if name in ("sho", "elb", "wri"):
        fwd, bend, inn = ARM[side]; E, S = mirror(ELB, side), mirror(SHO, side)
        if name == "wri": p = rx(p, E, -bend, one)
        p = rx(ry(p, S, inn * side, one), S, -fwd, one)
    else:
        hip, knee = LEG[side]; K, H = mirror(KNE, side), mirror(HIP, side)
        if name == "ank": p = rx(p, K, knee, one)
        p = rx(p, H, -hip, one)
    return p[0]
