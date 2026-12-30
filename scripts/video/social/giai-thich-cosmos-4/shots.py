"""12 góc máy của Video 4 (rơi xuyên Trái Đất). Mỗi cảnh trả (máy quay, diễn viên, uniform nền, hậu kỳ, tên shader)."""
import json, math, os
import numpy as np
import paths, space as sp
from space import cam, actor, unit

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = {c["text"]: c["sub"] for c in T["chunks"]}
END = {c["text"]: c["end"] for c in T["chunks"]}
def at(k): return C[k]
CUT2 = at("And you will") - .12                         # nhìn từ mép giếng
CUT3 = at("It sounds easy.") - .12                      # mặt cắt
CUT4 = at("But only if") - .62                          # trong giếng, từ trên xuống
CUT5 = at("With air,") - .2                             # nhìn ngược lên
CUT6 = at("Soon it's") - .15                            # khí giữ người lại
CUT7 = at("Around you,") - .13                          # vách nóng đỏ
CUT8 = at("nine thousand degrees.") - .32               # lõi
CUT9 = at("By one calculation,") - .08                  # trôi chậm
CUT10 = at("takes almost two years.") - .05             # ô ngày đêm
CUT11 = at("And there,") - .08                          # tâm
CUT12 = at("is up.") - .08                               # lao ngược ra

def clamp(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def V(*v): return [float(x) for x in v]
def L(a, b, k): return V(*[lerp(x, y, k) for x, y in zip(a, b)])

POST = dict(exp=1.0, bloom=.45, dust=0.0, dustV=.5, dustDir=[1.0, .35], dustTint=[1.2, .9, .6], flash=0.0, fade=1.0,
            streak=.22, defocus=0.0, fgGain=1.0, fgTint=[1, 1, 1], shadow=[0, 0, 0], glint=[0, 0, 0], burst=-1.0,
            burstAt=[.5, .5], rush=0.0, sil=0.0, streams=0.0)

# ---- giếng nhìn từ không gian
H = unit((0, .19, .98))
UPH = unit(np.array((0, 1, 0)) - H * H[1])
SUN = unit((-.62, .42, .62))
def _rot(lat, lon):
    """Thế giới -> bản đồ: miệng giếng rơi đúng (lat, lon), hướng bắc ở trên."""
    a, b = math.radians(lat), math.radians(lon)
    m = np.array((math.cos(a) * math.sin(b), math.sin(a), math.cos(a) * math.cos(b)))
    n = unit(np.array((0, 1, 0)) - m * m[1])
    return np.column_stack([m, n, np.cross(m, n)]) @ np.column_stack([H, UPH, np.cross(H, UPH)]).T
ROT = _rot(8, -24)
HOLE_R = .2

def hole_u(): return dict(uRot=V(*ROT.flatten(order="F")), uSun=V(*SUN), uAxis=V(*H), uHoleR=HOLE_R, uFish=0.0)

def open_cam(k=0.0): return cam((0, 0, lerp(4.3, 3.7, k)), (0, 0, 0), 30, 0, .5, lerp(.565, .56, k))

def open_actor(k=0.0, c=None):
    """k 0 = khung đầu (= khung cuối): người bé xíu lao đầu xuống miệng giếng."""
    hx, hy = sp.project(c or open_cam(0), H * 1.0)
    return actor(lerp(.27, .46, k), lerp(.27, hy - .05, k), lerp(.21, .10, k), [22 + 10 * k, 138 + 8 * k, 14], "stretch",
                 "fall", .18 + .25 * k, gain=1.6, halo=.25, holeX=hx, holeY=hy, key=[-.85, .5], knobs=dict(dense=.8, env=1.4))

def s1(t):
    k = clamp(t / CUT2)
    c = open_cam(k)
    return c, open_actor(k * .9, c), hole_u(), dict(bloom=.5, exp=1.0, rush=.25), "hole"

def s2(t):
    u = (t - CUT2) / (CUT3 - CUT2)
    pos = H * (1.50 - .14 * u) - UPH * (.40 - .08 * u)
    c = cam(pos, H * .66, 60, -7 + 12 * u, .5, .47)
    px, py = sp.project(c, H * lerp(1.04, .55, u))
    hx, hy = sp.project(c, H * .3)
    a = actor(px - .02, py - .02, .23 * (1 - u) ** 1.3 + .05, [40, 160 + 40 * u, 20 + 50 * u], "stretch", "fall", .3 + .4 * u,
              gain=1.9, halo=.5, holeX=hx, holeY=hy, key=[-.7, .6], knobs=dict(dense=.8, env=1.2))
    return c, a, hole_u(), dict(bloom=.55, exp=1.05, dust=.3, dustV=2.0, dustDir=[0, 1], dustTint=[1.2, .8, .5]), "hole"

# ---- mặt cắt
def _cut():
    ey = unit((-.02, 1, .10))
    ez = np.array((math.sin(math.radians(36)), .10, math.cos(math.radians(36))))   # pháp tuyến mặt cắt
    ez = unit(ez - ey * (ez @ ey))
    return np.array([np.cross(ey, ez), ey, ez])
CUTM = _cut()
BEAD0, BEAD1 = at("Thirty-eight minutes,") - .45, at("the other side.") + .35

def bead_y(t): return lerp(1.02, -1.0, smooth(clamp((t - BEAD0) / (BEAD1 - BEAD0)) * .9 + .1 * clamp((t - BEAD0) / (BEAD1 - BEAD0))))

def cut_cam(t):
    u = clamp((t - CUT3) / (CUT4 - CUT3))
    k = smooth(clamp((t - BEAD1 + 1.75) / 1.5))
    d = lerp(lerp(7.1, 6.5, u), 4.6, k)
    th = math.radians(-10 + 24 * u)
    aim = -CUTM[1] * .72 * k
    return cam((aim[0] + d * math.sin(th), aim[1] + .4 * (1 - k), aim[2] + d * math.cos(th)), aim, 30, -3 + 5 * u, .5, lerp(.505, .53, k))

def s3(t):
    c = cut_cam(t)
    y = bead_y(t)
    vel = abs(bead_y(t + .05) - bead_y(t - .05)) / .1
    front = CUTM[2] * .02
    px, py = sp.project(c, CUTM[1] * y + front)
    arrive = smooth((t - BEAD1 + .1) / .25) * math.exp(-max(t - BEAD1 - .15, 0) / .5)
    a = actor(px, py, .085, [0, 180 - 8 * math.sin(t * 3), 0], "stretch", "fall", .15, gain=2.6, halo=.9, holeX=px, holeY=py + .2,
              key=[-.7, .6], knobs=dict(dense=1.0, env=1.2))
    b = dict(uRot=V(*_rot(10, 20).flatten(order="F")), uCut=V(*CUTM.flatten(order="F")), uBead=float(y),
             uTrail=float(min(.75, vel * .7)), uArrive=float(arrive), uFish=0.0)
    return c, a, b, dict(bloom=.55, exp=1.0), "cut"

# ---- trong giếng
def shaft(**kw):
    u = dict(uR=3.0, uVel=10.0, uOff=0.0, uRough=1.0, uHeat=0.0, uGas=0.0, uFogK=.022, uCav=0.0, uRing=0.0, uTopK=1.0, uBotK=1.0,
             uFish=0.0, uStrata=0.0, uTopCol=V(.75, 1.0, 1.5), uBotCol=V(1.3, .5, .16), uRockA=V(.075, .070, .080), uRockB=V(.42, .34, .28),
             uFogCol=V(.020, .030, .060), uGasCol=V(1.0, .6, .2))
    u.update(kw); return u

def flow(t, t0, v0, v1, dur):
    """Vận tốc đổi đều v0 -> v1: trả uVel, uOff để thành giếng trôi liên tục và vẫn nhoè đúng."""
    x = max(0.0, t - t0)
    v = lerp(v0, v1, clamp(x / dur))
    dist = v0 * min(x, dur) + (v1 - v0) * min(x, dur) ** 2 / (2 * dur) + v1 * max(0.0, x - dur)
    return dict(uVel=v, uOff=v * t - dist)

def s4(t):
    u = (t - CUT4) / (CUT5 - CUT4)
    c = cam((0, 0, .5), (0, -10, -1.7), 80, -20 + 32 * u)
    a = actor(.50 + .03 * math.sin(t * 2.3), .42 + .07 * u, .31 - .09 * u, [18, 14 - 24 * u, 182], "fall", "drift",
              .2 + .1 * math.sin(t * 3), gain=1.7, halo=.35, holeX=.5, holeY=.49, key=[-.6, .7], knobs=dict(dense=.9, env=1.0))
    b = shaft(**flow(t, CUT4, 5, 6, 2.5), uGas=.09 * smooth(u * 1.6 - .5), uGasCol=V(.20, .27, .42), uBotK=.22, uTopK=.75, uRough=1.0, uStrata=1.0,
              uRockA=V(.028, .020, .022), uRockB=V(.34, .19, .11))
    return c, a, b, dict(bloom=.3, exp=1.05, rush=.75, dust=.35, dustV=3.5, dustDir=[0, 1], dustTint=[.8, .95, 1.3]), "shaft"

def s5(t):
    u = (t - CUT5) / (CUT6 - CUT5)
    c = cam((.3, -.2, -1.1), (.1, 10, 3.4), 80, 10 - 20 * u)
    a = actor(.47 + .06 * u, .43 + .025 * math.sin(t * 2), .30 - .03 * u, [-18, 30 - 48 * u, 14 * u], "fall", "drift", .25 + .3 * u,
              gain=1.25, halo=.25, holeX=.5, holeY=.5, key=[.1, 1.0], knobs=dict(dense=1.0, env=.8))
    k = smooth(u)
    b = shaft(**flow(t, CUT5, 8, 6, 3.0), uStrata=1.0, uRough=.9, uGas=lerp(.25, .85, k), uGasCol=L((.30, .46, .56), (.22, .58, .60), k),
              uTopCol=V(.8, 1.3, 1.6), uTopK=1.0, uBotCol=V(.5, .75, .75), uBotK=.35, uFogK=lerp(.02, .035, k),
              uFogCol=L((.020, .038, .055), (.030, .115, .120), k), uRockA=V(.035, .040, .048), uRockB=V(.34, .28, .24))
    return c, a, b, dict(bloom=.38, exp=.98, streams=.5 * k, dust=.2, dustV=1.6, dustDir=[0, -1], dustTint=[.8, 1.3, 1.4]), "shaft"

def s6(t):
    u = (t - CUT6) / (CUT7 - CUT6)
    slow = 1 - (1 - u) ** 2
    c = cam((0, .2, .7), (0, -.7, -4), 70, -6 + 8 * slow)
    a = actor(.50, .385 + .05 * slow, .38 - .01 * u, [6, -66 + 20 * slow, 40 - 10 * slow], "drift", "reach0",
              .4 + .3 * slow, gain=1.3, halo=.2, holeX=.5, holeY=1.1, key=[-.2, -1.0], knobs=dict(dense=1.2, env=.8))
    f = flow(t, CUT6, 6, .4, 1.5)
    b = shaft(**f, uStrata=1.0, uRough=.9, uGas=.75 + .6 * smooth(u), uGasCol=V(.24, .62, .64), uFogK=.050 + .030 * u,
              uFogCol=V(.030, .120, .125), uTopCol=V(.9, 1.5, 1.6), uBotCol=V(.4, .8, .8), uBotK=.35, uTopK=.9,
              uRockA=V(.028, .040, .046), uRockB=V(.24, .26, .25))
    dist = f["uVel"] * t - f["uOff"]
    return c, a, b, dict(bloom=.35, exp=.95, streams=1.0 - .3 * u, sphase=round(dist / 7.0, 4), dust=.25, dustV=.3,
                         dustDir=[0, -1], dustTint=[.8, 1.4, 1.5]), "shaft"

def s7(t):
    u = (t - CUT7) / (CUT8 - CUT7)
    heat = smooth(u * 1.1)
    c = cam((0, 1.6, .5), (0, -5, -2.4), 78, 16 - 30 * u)
    a = actor(.46 + .08 * u, .40 + .05 * u, .24 - .04 * u, [24, -20 + 36 * u, 165], "fall", "drift", .5, gain=.8, halo=.5,
              holeX=.5, holeY=.9, key=[.2, -1.0], knobs=dict(dense=1.3, env=.6))
    b = shaft(**flow(t, CUT7, 7, 9, 2.0), uHeat=.18 + .34 * heat, uFogK=.028,
              uFogCol=L((.030, .002, .002), (.20, .040, .003), heat), uBotCol=L((1.3, .10, .02), (2.0, .75, .12), heat),
              uTopCol=V(.30, .10, .16), uRockA=V(.035, .010, .010), uRockB=L((.22, .045, .035), (.40, .12, .03), heat),
              uBotK=.55 + .45 * heat)
    return c, a, b, dict(bloom=.34, exp=.85, dust=.4, dustV=2.2, dustDir=[.1, 1], dustTint=[1.6, .8, .25]), "shaft"

# ---- lõi
def heart(**kw):
    u = dict(uSph=[0.0, -22.0, 0.0, 9.0], uTube=0.0, uScrollY=0.0, uSea=1.0, uHeatK=1.0, uDim=0.0, uMini=[.5, .27, .12, 0.0],
             uSpin=0.0, uRays=0.0, uBokeh=0.0, uRayCol=V(2.0, .8, .2), uColA=V(.14, .022, .004), uColB=V(.75, .24, .020), uColC=V(1.1, .55, .12), uFish=0.0)
    u.update(kw); return u

def slow_time(t):
    """Thời gian chậm dần trong quãng lặng trước điều bất ngờ."""
    t0 = END["nine thousand degrees."] - .45
    return t if t < t0 else t0 + .35 * (1 - math.exp(-(t - t0) / .35))

def s8(t):
    u = (slow_time(t) - CUT8) / (CUT9 - CUT8)
    k = smooth(u * .9 + .05)
    c = cam((1.5 - .8 * u, lerp(8.0, -2.5, k), 2.0), (0, -22, 0), 68, -18 + 30 * u, .5, .44)
    a = actor(.50 - .03 * u, .41 + .04 * k, .20 - .05 * k, [20, 170 - 30 * u, 20], "fall", "drift", .4, gain=.5, halo=0.0,
              holeX=.5, holeY=.9, key=[0, -1.0], knobs=dict(dense=1.8, env=.35, pk=.6))
    b = heart(uTube=.55, uScrollY=2.5, uHeatK=.55, uColA=V(.045, .006, .001), uColB=V(.30, .065, .004), uColC=V(.75, .28, .03))
    return c, a, b, dict(bloom=.28, streak=.08, exp=.88 - .05 * k, sil=.6, dust=.3, dustV=.7, dustDir=[.2, -1], dustTint=[1.7, 1.0, .3]), "heart"

def s9(t):
    """Cận: người trôi gần như đứng yên; tia từ lõi, hạt sáng gần xa; đỏ thẫm ngả dần sang tím."""
    u = (t - CUT9) / (CUT10 - CUT9)
    k = smooth((u - .25) / .75)
    c = cam((0, 0, 0), (-1.0 + 2.0 * u, -2.6, -10), 56, -14 + 20 * u, .5, .42)
    a = actor(.50 + .03 * u, .395 + .02 * u, .44 + .03 * u, [6 + 10 * u, -28 + 22 * u, 14 + 24 * u], "drift", "still", .3 + .3 * u,
              gain=1.0, halo=0.0, holeX=.5, holeY=.9, key=[-.8, -.5], knobs=dict(dense=1.7, env=.4, pk=.7))
    b = heart(uSph=[0.0, -9.0, -30.0, 0.0], uColA=L((.008, .000, .003), (.004, .002, .022), k),
              uColB=L((.070, .004, .010), (.050, .014, .120), k), uColC=L((.55, .11, .025), (.62, .20, .50), k), uSea=1.1,
              uRays=1.0, uBokeh=1.0, uRayCol=L((2.2, .85, .22), (1.5, .55, 1.0), k))
    return c, a, b, dict(bloom=.4, streak=.1, exp=.95, sil=.12, dust=.5, dustV=.14, dustDir=[.6, -.3],
                         dustTint=[1.7, 1.0, .5 + .9 * k]), "heart"

def s10(t):
    u = (t - CUT10) / (CUT11 - CUT10)
    c = cam((0, 0, 0), (0, -1.8, -10), 72, 5 - 8 * u)
    a = actor(.47 + .06 * u, .60 + .012 * u, .135 - .015 * u, [20, 30 - 36 * u, 40], "drift", "still", .6, gain=1.7, halo=.9,
              holeX=.5, holeY=.9, key=[.0, -1.0], knobs=dict(dense=1.6, env=.8))
    spin = (t - CUT10) * 9.5
    b = heart(uSph=[0.0, -19.0, -17.0, 0.0], uColA=V(.004, .006, .030), uColB=V(.035, .030, .16), uColC=V(.55, .30, .55),
              uSea=1.2, uMini=[.5, .345, .104, smooth((t - CUT10) / .25)], uSpin=spin)
    return c, a, b, dict(bloom=.45, exp=1.05, dust=.4, dustV=.2, dustDir=[.5, -.4], dustTint=[.9, .9, 1.6]), "heart"

# ---- tâm
def s11(t):
    u = (t - CUT11) / (CUT12 - CUT11)
    k = smooth(u) * .6 + u * .4
    roll = 360 * smooth(clamp((t - at("There's no more down.") + .5) / 3.0))
    c = cam((0, 0, 2.4 - .5 * u), (0, 0, -10), 90, roll)
    a = actor(.5, .47 + .006 * math.sin(t * 2), .24 - .03 * u, [10, -20 + roll * .0 + 50 * k, 25 * math.sin(t)], "still", "drift",
              .2 + .6 * u, gain=1.35, halo=.45, holeX=.5, holeY=.9, key=[-.7, .5], knobs=dict(dense=1.0, env=1.0))
    b = shaft(uVel=0.0, uOff=3.3, uR=3.0, uCav=4.2, uRing=1.0, uFish=1.72, uFogK=.028, uRough=.9,
              uTopCol=V(.55, 1.2, 1.7), uBotCol=V(1.9, 1.0, .35), uTopK=1.5, uBotK=1.5, uFogCol=V(.012, .018, .040),
              uRockA=V(.035, .05, .07), uRockB=V(.28, .25, .26))
    return c, a, b, dict(bloom=.6, exp=1.2, dust=.35, dustV=.1, dustDir=[1, .2], dustTint=[.9, 1.1, 1.3]), "shaft"

def s12(t):
    u = clamp((t - CUT12) / (DUR - 1 / 30 - CUT12))
    k = smooth(u) * .45 + u * .55
    c0 = open_cam(0)
    p0, p1, p2 = H * .42, H * 2.3, np.array(c0["pos"], float)
    pos = (1 - k) ** 2 * p0 + 2 * k * (1 - k) * p1 + k * k * p2
    c = cam(pos, (0, 0, 0), lerp(74, c0["fov"], k), lerp(50, 0, smooth(u)), .5, lerp(.48, c0["cy"], k))
    a0 = open_actor(0)
    a = dict(a0, sx=lerp(.52, a0["sx"], k), sy=lerp(.45, a0["sy"], k), h=lerp(.04, a0["h"], smooth(u)))
    return c, a, hole_u(), dict(bloom=.55, exp=1.0, ns=10, rush=.6 * (1 - u) + .25 * u), "hole"

SHOTS = [(0, s1), (CUT2, s2), (CUT3, s3), (CUT4, s4), (CUT5, s5), (CUT6, s6), (CUT7, s7), (CUT8, s8), (CUT9, s9),
         (CUT10, s10), (CUT11, s11), (CUT12, s12)]
STILLS = [0.5, 3.6, 7.4, 10.2, 13.2, 15.6, 18.1, 19.8, 22.8, 25.6, 27.0, 31.4]
