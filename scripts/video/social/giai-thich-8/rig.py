"""Tư thế co ro (hai tay ôm chéo ngực), rét run, hàm lập cập. Thuần numpy.
Tay biến dạng theo đường xương (uốn cong mượt ở khuỷu, không gai); trọng số tay lấy từ lưới da (parts.py).
Toạ độ BodyParts3D đổi ra mét (đỉnh đầu z 1.641, mặt nhìn -Y)."""
import math
import numpy as np

SHO = (.165, -.072, 1.310); ELB = (.228, -.072, 1.040); WRI = (.268, -.100, .815); TIP = (.300, -.128, .635)
# hướng (bắp tay, cẳng tay, bàn tay, đầu ngón) của bên x>0; bên x<0 lấy gương, tay nằm dưới
AIM = {1: ((.12, -.52, -.85), (-.84, -.17, .51), (-.80, .14, .58), (-.70, .56, .44)),
       -1: ((.15, -.48, -.86), (-.94, -.08, .33), (-.90, .18, .40), (-.76, .58, .30))}
STEP = .002

def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def unit(v): v = np.asarray(v, float); return v / np.linalg.norm(v)

def mir(c, s): return np.array((c[0] * s, c[1], c[2]))

def turn(a, b):
    """Ma trận quay ngắn nhất đưa hướng a về b."""
    a, b = unit(a), unit(b); v = np.cross(a, b); c = float(a @ b)
    k = np.array(((0, -v[2], v[1]), (v[2], 0, -v[0]), (-v[1], v[0], 0)))
    return np.eye(3) + k + k @ k / (1 + c)

def curve(start, dirs, joints, radius, total, frame0):
    """Đường xương: hướng đổi mượt quanh mỗi khớp. -> (điểm, khung quay) theo độ dài cung."""
    n = int(total / STEP) + 1; pts, frames = [np.array(start, float)], [frame0]
    prev = dirs[0]
    for i in range(1, n):
        s = i * STEP; d = unit(dirs[0])
        for j, sj in enumerate(joints):
            k = float(smooth(s, sj - radius[j], sj + radius[j]))
            if k > 0:
                full = unit(dirs[j + 1]); ax = np.cross(d, full); ang = math.atan2(np.linalg.norm(ax), float(d @ full))
                if ang > 1e-6:
                    ax = unit(ax); a = ang * k
                    d = d * math.cos(a) + np.cross(ax, d) * math.sin(a) + ax * float(ax @ d) * (1 - math.cos(a))
        frames.append(turn(prev, d) @ frames[-1]); prev = d; pts.append(pts[-1] + d * STEP)
    return np.array(pts), np.array(frames)

_cache = {}
def curves(side):
    if side not in _cache:
        S, E, W, T = (mir(p, side) for p in (SHO, ELB, WRI, TIP))
        rest = (E - S, W - E, T - W, T - W)
        l1, l2, l3 = (float(np.linalg.norm(v)) for v in (E - S, W - E, T - W))
        joints = (l1, l1 + l2, l1 + l2 + l3 * .55); radius = (.075, .045, .05); total = l1 + l2 + l3 + .08
        aim = [mir(v, side) for v in AIM[side]]
        pr, fr = curve(S, rest, joints, radius, total, np.eye(3))
        pt, ft = curve(S, aim, joints, radius, total, turn(rest[0], aim[0]))
        _cache[side] = (pr, fr, pt, ft)
    return _cache[side]

def bend(p, side):
    """Đưa từng điểm của tay từ đường xương đứng sang đường xương co ro. -> (điểm mới, độ dài cung s)."""
    pr, fr, pt, ft = curves(side); idx = np.zeros(len(p), int)
    for i in range(0, len(p), 4000):
        q = p[i:i + 4000]
        idx[i:i + 4000] = np.argmin((q * q).sum(1)[:, None] - 2 * q @ pr.T + (pr * pr).sum(1)[None], 1)
    off = p - pr[idx]
    s = idx * STEP                                    # sấp cẳng tay dần: lòng bàn tay quay vào ngực
    l1 = float(np.linalg.norm(mir(ELB, side) - mir(SHO, side))); l2 = float(np.linalg.norm(mir(WRI, side) - mir(ELB, side)))
    ang = side * math.pi * .92 * smooth(s, l1 + .02, l1 + l2 - .01)
    ax = unit(mir(WRI, side) - mir(ELB, side))
    off = off * np.cos(ang)[:, None] + np.cross(ax, off) * np.sin(ang)[:, None] + ax * (off @ ax)[:, None] * (1 - np.cos(ang))[:, None]
    local = np.einsum("nij,ni->nj", fr[idx], off)
    return pt[idx] + np.einsum("nij,nj->ni", ft[idx], local), s

def pose(p, curl=1.0, armw=None):
    """p (N,3) đứng -> co ro. armw: trọng số tay 0..1 (None = không thuộc tay)."""
    p = np.asarray(p, float); out = p.copy()
    arm = np.zeros(len(p)) if armw is None else np.asarray(armw, float)
    # rụt vai, cúi đầu nhẹ
    shoulder = np.exp(-((np.abs(p[:, 0]) - .17) / .09) ** 2 - ((p[:, 2] - 1.33) / .09) ** 2) * (1 - arm)
    out[:, 2] += .014 * curl * shoulder
    head = smooth(p[:, 2], 1.385, 1.47) * (1 - arm)
    a = head * .14 * curl; y, z = out[:, 1] + .075, out[:, 2] - 1.43
    out[:, 1], out[:, 2] = -.075 + y * np.cos(a) - z * np.sin(a), 1.43 + y * np.sin(a) + z * np.cos(a)
    if curl > .5:
        for side in (1, -1):
            ids = np.nonzero((arm > .001) & (p[:, 0] * side > 0))[0]
            if not len(ids): continue
            q, s = bend(p[ids], side)
            w = (arm[ids] * smooth(s, -.01, .13))[:, None]
            out[ids] = out[ids] * (1 - w) + q * w
    return out, arm

def regions(p, arm):
    """Trọng số rung: (hàm, vai-tay, đầu) theo toạ độ đứng."""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    jaw = smooth(z, 1.405, 1.435) * (1 - smooth(z, 1.482, 1.494)) * (1 - smooth(y, -.125, -.085)) \
        * (1 - smooth(np.abs(x), .045, .070))
    top = np.exp(-((z - 1.27) / .16) ** 2) * smooth(np.abs(x), .05, .16)
    sh = np.maximum(arm, top)
    head = smooth(z, 1.40, 1.48) * (1 - arm)
    return np.stack([jaw, sh, head], 1).astype(np.float32)

def shake(t, amp):
    """(hàm dz, vai (dx, dz), đầu dx). Run nhỏ, nhanh (8-9,5 lần/giây), dồn từng đợt như rùng mình."""
    burst = .50 + .50 * max(0.0, math.sin(2 * math.pi * .72 * t + 1.2)) ** .6
    env = amp * burst * (.9 + .1 * math.sin(t * 17.0))
    ph = 2 * math.pi * (8.2 * t + .10 * math.sin(t * 6.1))
    jaw = -.0042 * env * (.5 + .5 * math.sin(2 * math.pi * 9.4 * t))
    sx = .0030 * env * math.sin(ph)
    sz = .0022 * env * math.sin(ph + 1.9)
    hx = .0011 * env * math.sin(ph + .7)
    return jaw, sx, sz, hx

def shaken(base, reg, t, amp, boost=1.0):
    jaw, sx, sz, hx = shake(t, amp)
    sx, sz = sx * boost, sz * boost
    out = base.copy()
    out[:, 2] += reg[:, 0] * jaw + reg[:, 1] * sz
    out[:, 0] += reg[:, 1] * sx + reg[:, 2] * hx
    return out
