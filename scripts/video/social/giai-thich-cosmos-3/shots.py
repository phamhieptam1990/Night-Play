"""Chín cảnh của Video 3 (rơi vào Sao Mộc). Mỗi cảnh trả (máy quay, diễn viên, uniform nền, hậu kỳ, tên shader)."""
import json, math, os
import numpy as np
import paths, space as sp
from space import cam, actor, unit

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = {c["text"]: c["sub"] for c in T["chunks"]}
END = {c["text"]: c["end"] for c in T["chunks"]}
def at(k): return C[k]
CUT2, CUT3 = at("Because there isn't one.") - .15, at("First, the clouds.") - .15
CUT4, CUT5 = at("The wind can top") - .15, at("Then the pressure builds.") - .1
CUT6, CUT7 = END["Then, silence."] + .08, at("Below that,") - .04
CUT5B, CUT7B = 17.3, 25.0                     # đổi góc trong đoạn tàu và đoạn đại dương
CUT8, CUT9 = at("Even the core") - .12, at("There's nothing to land on.") - .1

def clamp(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def V(*v): return [float(x) for x in v]
def sun(*v): return V(*unit(v))

POST = dict(exp=1.0, bloom=.45, dust=0.0, dustV=.5, dustDir=[1.0, .35], dustTint=[1.2, .9, .6], flash=0.0, fade=1.0,
            streak=.22, defocus=0.0, fgGain=1.0, fgTint=[1, 1, 1], shadow=[0, 0, 0], glint=[0, 0, 0], burst=-1.0,
            burstAt=[.5, .5], rush=0.0, sil=0.0)

# ---- nhìn từ không gian
SUN0 = (-.78, .40, .48)
GRS_ROT = sp.orient((-.24, .10, .96), math.radians(-17))
def planet_u(rot, sunv, spin, expo=1.25): return dict(uRot=V(*rot.flatten()), uSun=sun(*sunv), uExpo=expo, uSpin=spin * .0006)

def open_cam(k=0.0):
    """k 0 = khung đầu (= khung cuối)."""
    return cam((0, 0, lerp(4.1, 3.55, k)), (0, 0, 0), 30, 0, lerp(.76, .71, k), lerp(.615, .615, k))

def open_actor(k=0.0):
    return actor(lerp(.205, .29, k), lerp(.245, .31, k), lerp(.175, .125, k), [118 - 8 * k, 26 - 6 * k, 168], "fall", "drift",
                 .35 + .3 * k, gain=2.0, halo=.6, trail=0.0, holeX=.66, holeY=.66, key=[-.85, .5], knobs=dict(dense=.62, env=1.4))

def s1(t):
    k = smooth(t / CUT2) * .4 + clamp(t / CUT2) * .6
    d = clamp((t - CUT2 + .9) / .9) ** 2.4                     # lao xuyên xuống mây
    c = open_cam(k)
    c.update(pos=[0, 0, lerp(c["pos"][2], 1.42, d)], cx=lerp(c["cx"], .52, d), cy=lerp(c["cy"], .50, d))
    a = open_actor(k)
    a.update(sx=lerp(a["sx"], .5, d), sy=lerp(a["sy"], .48, d), h=a["h"] * (1 - .45 * d))
    return c, a, planet_u(GRS_ROT, SUN0, t), dict(bloom=.45, exp=.95), "planet"

# ---- trong khí quyển
def _beeps():
    out, b, gap = [], CUT5 + .25, .5
    while b < at("Then, silence.") - .05:
        out.append(round(b, 3)); b += gap
        if b > at("It sent data"): gap *= 1.22
    return out
BEEPS = _beeps()

def air(**kw):
    u = dict(uSun=sun(-.6, .45, -.66), uSunCol=V(1.5, 1.3, 1.0), uSkyTop=V(.03, .06, .16), uSkyHor=V(.55, .48, .40),
             uDeep=V(.12, .09, .07), uFogCol=V(.45, .38, .32), uStretch=V(1, 1, 1), uScroll=V(0, 0, 0), uHole=V(0, 0, 0),
             uH=V(1.5, -3, -8), uTh=V(1.2, 1.2, 1.6), uCov=V(.50, .50, .55), uScale=V(.42, .40, .34), uCol0=V(.95, .88, .74),
             uCol1=V(.60, .28, .10), uCol2=V(.22, .32, .46), uDen=2.2, uFog=.012, uCurv=400.0, uStars=0.0, uSteps=80.0,
             uFar=46.0, uTower=.8, uDip=0.0, uRange=.45, uWisp=0.0, uCanyon=0.0, uRough=0.0, uLampI=0.0, uLamp=V(0, 0, 0), uBoltI=0.0, uBlink=0.0, uBolt=V(0, 0, 0, 1), uProbe=V(0, 0, 0, 0))
    u.update(kw); return u

def s2(t):
    u = (t - CUT2) / (CUT3 - CUT2)
    flat = smooth(u * 1.15)
    R = math.exp(lerp(math.log(34), math.log(230), flat)); dip = math.sqrt(2 * 7.7 / R)
    pitch = dip + math.radians(5 - 1.5 * u); p = (0, 12.5 - 2.5 * u, 0)
    c = cam(p, (0, p[1] - 10 * math.sin(pitch), -10 * math.cos(pitch)), 62, -5 + 3 * u)
    a = actor(.47, .475 + .04 * u, .27 - .05 * u, [112, 14, 178], "fall", "drift", .45, gain=.85, holeX=.5,
              holeY=.95, key=[-.8, .55], knobs=dict(dense=1.0, env=.7))
    b = air(uCurv=R, uDip=dip, uRange=.20, uH=V(2.0, -.5, -3), uTh=V(1.15, .8, .8), uCov=V(.50, .52, .5), uScale=V(.30, .34, .3),
            uCol0=V(1.0, .93, .80), uCol1=V(.82, .66, .50), uCol2=V(.5, .46, .44), uSunCol=V(1.55, 1.38, 1.10),
            uSun=sun(-.75, .30, -.58), uSkyHor=V(.78, .66, .52), uSkyTop=V(.002, .005, .022), uDeep=V(.30, .23, .17),
            uFogCol=V(.55, .47, .39), uFog=.010, uStars=1.0, uFar=60.0, uTower=1.2, uScroll=V(3, 0, -t * .5))
    return c, a, b, dict(bloom=.4, exp=.96), "air"

FLASHES = [round(at("about forty-four miles thick.") - .5, 2), round(CUT4 - .75, 2)]      # chớp chỉ loé hai lần
def fall_y(t):
    """Độ cao máy quay khi rơi qua ba tầng (kem ở 6, cam ở 0, lam ở -6,5)."""
    u = clamp((t - CUT3) / (CUT4 - CUT3))
    return lerp(10.6, -2.8, u * .75 + smooth(u) * .25)

def s3(t):
    u = (t - CUT3) / (CUT4 - CUT3)
    y = fall_y(t); pitch = math.radians(30 + 6 * math.sin(u * math.pi))
    c = cam((0, y, 0), (0, y - 10 * math.sin(pitch), -10 * math.cos(pitch)), 72, -6 + 12 * u)
    a = actor(.36 + .10 * u, .40 + .09 * math.sin(u * 5.0) * (1 - u) + .06 * u, .15, [30 + 40 * u, -34 + 58 * u, 162 + 20 * u],
              "fall", "drift", .5, gain=1.35, halo=.35, holeX=.45, holeY=1.0, key=[-.6, .8], knobs=dict(dense=.75, env=.9))
    fl = max([math.exp(-(t - f) / .16) if t >= f else 0.0 for f in FLASHES])
    b = air(uH=V(6.0, -.4, -9.6), uTh=V(1.05, 1.05, 1.5), uCov=V(.53, .55, .66), uScale=V(.42, .44, .28),
            uCol0=V(1.0, .93, .80), uCol1=V(.55, .19, .045), uCol2=V(.12, .27, .43), uHole=V(.3, -5.0, 3.6),
            uSun=sun(-.55, .66, -.40), uSunCol=V(1.55, 1.32, 1.0), uSkyHor=V(.42, .42, .44), uSkyTop=V(.04, .07, .15),
            uDeep=V(.012, .030, .065), uFogCol=V(.24, .24, .28), uFog=.006, uTower=.8, uFar=46.0, uSteps=96.0,
            uBoltI=1.3 * fl, uBolt=V(3.6, -8.4, -13, 3.0), uScroll=V(7.3, 0, 2.0 - t * .5))
    return c, a, b, dict(bloom=.45, exp=1.04), "air"

def s4(t):
    u = (t - CUT4) / (CUT5 - CUT4)
    c = cam((0, 1.0, 0), (0, .55, -10), 66, -15 + 4 * u)
    a = actor(.44 + .10 * u, .455, .30, [8 + 10 * u, 38 + 34 * u, 12 + 26 * u], "fall", "drift", .15, gain=1.3,
              holeX=1.1, holeY=.40, key=[.8, .5], knobs=dict(dense=.7, env=1.0))
    b = air(uH=V(5.0, -2.2, -7), uTh=V(1.7, 1.5, 1.8), uCov=V(.52, .57, .60), uScale=V(.52, .50, .36),
            uCol0=V(.98, .84, .62), uCol1=V(.55, .20, .055), uCol2=V(.17, .25, .36), uWisp=1.0, uStretch=V(5.5, .85, 1.25),
            uScroll=V(t * 11.0, 0, 0), uSun=sun(.72, .34, -.60), uSunCol=V(1.9, 1.15, .55), uSkyHor=V(.62, .28, .09),
            uSkyTop=V(.07, .028, .018), uDeep=V(.09, .032, .012), uFogCol=V(.36, .22, .15), uFog=.015, uTower=.4, uFar=40.0)
    return c, a, b, dict(bloom=.5, exp=1.0, dust=.35, dustV=3.0, dustDir=[-1, -.22], dustTint=[1.3, 1.1, .85]), "air"

def probe_air(**kw):
    u = dict(uCol0=V(.50, .27, .13), uCol1=V(.34, .15, .07), uCol2=V(.17, .075, .038), uSun=sun(-.55, .68, -.48),
             uSunCol=V(1.3, .75, .38), uSkyHor=V(.15, .066, .027), uSkyTop=V(.050, .024, .014), uDeep=V(.014, .006, .003),
             uFogCol=V(.085, .040, .018), uDen=1.8, uTower=1.3)
    u.update(kw); return air(**u)

def blink_at(t):
    return max([(1 - .45 * i / len(BEEPS)) * math.exp(-(t - b) / .16) for i, b in enumerate(BEEPS) if b <= t] or [0.0])

def s5(t):
    """Toàn cảnh: tàu nhỏ rơi giữa hẻm mây khổng lồ, máy bám xuống theo."""
    u = (t - CUT5) / (CUT5B - CUT5)
    fall = 13.0 * (u * .8 + smooth(u) * .2)                       # độ sâu đã rơi
    py = 7.0 - fall - 1.6 * u
    p = (1.1 * math.sin(t * .9) * (1 - .4 * u) + .2, py, -19.0 + 2.0 * u)
    cy = 9.6 - fall
    c = cam((0, cy, 0), (0, cy - 5.2, -16), 62, -4 + 8 * u)
    blink = blink_at(t)
    lamp = (p[0] - .08, p[1] + .45, p[2])
    b = probe_air(uProbe=V(*p, .80), uBlink=blink, uH=V(5.5, -4.5, -13.5), uTh=V(3.4, 3.0, 2.2), uCov=V(.56, .57, .66),
                  uScale=V(.19, .21, .24), uCanyon=6.6, uRough=1.0, uDen=1.45, uLampI=blink, uLamp=V(*lamp), uFog=.020, uFar=60.0,
                  uSteps=120.0, uSun=sun(-.35, .80, -.48), uSkyHor=V(.34, .16, .065), uSkyTop=V(.10, .048, .024),
                  uDeep=V(.11, .030, .012), uScroll=V(2.0, 0, t * .15))
    return c, dict(sp.NOBODY), b, dict(bloom=.6, exp=1.22 - .10 * u), "air"

def s5b(t):
    """Cận tàu: máy quay quanh chậm, đèn hắt sáng lên mây; đèn tắt ở "silence"."""
    u = (t - CUT5B) / (CUT6 - CUT5B)
    p = (.10 * math.sin(t * 1.3), .06 * math.sin(t * .8), -10.0)
    th = math.radians(-30 + 62 * (u * .7 + smooth(u) * .3))
    dist, ty = 13.6 - 1.4 * u, p[1] + .55
    pos = (p[0] + dist * math.sin(th), ty - 2.0 + 3.2 * u, p[2] + dist * math.cos(th))
    c = cam(pos, (p[0], ty, p[2]), 41, 7 - 12 * u, .5, .505)
    blink = blink_at(t)
    b = probe_air(uProbe=V(*p, .80), uBlink=blink, uH=V(7.0, -5.6, -10.0), uTh=V(2.4, 2.2, 2.0), uCov=V(.55, .56, .62),
                  uScale=V(.30, .32, .3), uHole=V(0, -10, 6.0), uLampI=blink * 1.8, uLamp=V(p[0] - .1, p[1] + .9, p[2] + .3),
                  uFog=.022, uFar=44.0, uScroll=V(9.0 + t * .3, -t * 1.9, 0))
    dim = smooth((t - CUT6 + .75) / .7)
    return c, dict(sp.NOBODY), b, dict(bloom=.7, exp=1.05 - .25 * u, fade=1 - .93 * dim), "air"

def s6(t):
    u = (t - CUT6) / (CUT7 - CUT6)
    c = cam((0, 0, 0), (0, 0, -10), 50)
    a = actor(.5, .44 + .01 * u, .45, [-8, 16, 150], "drift", "still", .3, gain=.45, holeX=.5, holeY=.1, key=[.15, 1.0],
              knobs=dict(env=.25, pk=.25, vis=.55))
    b = air(uDen=0.0, uSunCol=V(0, 0, 0), uSkyHor=V(.0009, .0005, .0003), uSkyTop=V(.0002, .0001, .0002),
            uDeep=V(.0003, .0002, .0001), uSteps=4.0, uFar=1.0)
    return c, a, b, dict(bloom=.35, exp=1.0, streak=0.0), "air"

def ocean(c, **kw):
    u = dict(uScroll=V(0, 0, 0), uCenter=V(.5, .5), uBurstL=0.0, uDepth=1.0, uSwirl=0.0, uFlashH=0.0, uDeepShot=0.0)
    u.update(kw); return u

def s7(t):
    """(a) Chìm xuống: khí hổ phách đặc dần quanh người thành chất lỏng bạc-lam."""
    u = (t - CUT7) / (CUT7B - CUT7)
    burst = max(0.0, 1 - (t - CUT7) / .8) ** 2
    c = cam((0, 0, 0), (0, -1.6 - 1.4 * u, -10), 70, -8 + 14 * u)
    sx, sy = .50 - .05 * u, .30 + .19 * smooth(u) + .05 * u
    a = actor(sx, sy, .25 - .07 * u, [18 - 30 * u, -48 + 34 * u, 158], "fall", "drift", .6, gain=1.5, halo=.5, holeX=.5,
              holeY=.95, key=[.35, .94], knobs=dict(dense=.95, env=.8))
    b = ocean(c, uScroll=V(t * .3, -(t - CUT7) * 4.2, -t * .5), uCenter=V(sx, 1 - sy), uBurstL=.6 * burst,
              uDepth=.04 + .92 * smooth(u * .9 + .1 * u))
    return c, a, b, dict(bloom=.45 + .4 * burst, exp=.98 + .45 * burst, flash=.10 * burst, streak=.2), "ocean"

def s7b(t):
    """(b) Ở sâu bên trong: người bé xíu ngược sáng, xoáy dòng khổng lồ, máy lùi dần; bừng ở "hydrogen"."""
    u = (t - CUT7B) / (CUT8 - CUT7B)
    back = smooth(u) * .5 + u * .5
    c = cam((1.6 - 3.2 * u, -.5 + .9 * u, 9.5 * back), (0, 0, -18), 70, -14 + 30 * u)
    h = lerp(.215, .098, 1 - (1 - u) ** 1.5)
    sx, sy = .5 + .02 * math.sin(t * .8), .43 + .015 * math.sin(t * 1.1)
    a = actor(sx, sy, h, [14 - 26 * u, -30 + 44 * u, 165 - 22 * u], "fall", "drift", .75, gain=.55, halo=0.0, holeX=.5,
              holeY=.9, key=[.1, 1.0], knobs=dict(dense=2.2, env=.35, pk=.6))
    d = t - (at("It's hydrogen.") + .22)
    flash = 0.0 if d < -.12 else (smooth((d + .12) / .22) if d < .10 else math.exp(-(d - .10) / .55))
    a.update(gain=lerp(.55, .40, flash))
    b = ocean(c, uScroll=V(t * .25, -t * .9, t * .9), uCenter=V(sx, 1 - sy), uDepth=1.0, uSwirl=1.0, uFlashH=flash,
              uDeepShot=1.0)
    return c, a, b, dict(bloom=.36, exp=.98, streak=.18, sil=.22 + .70 * flash), "ocean"

# ---- mặt cắt
def _cut():
    d = unit((.16, .20, .97))                                   # trục góc cắt hướng về máy quay
    up = unit(np.array((0, 1, 0)) - d * d[1]); side = np.cross(up, d)
    e2 = d / math.sqrt(3) + up * math.sqrt(2 / 3)
    base = -up / math.sqrt(6)
    e1 = d / math.sqrt(3) + base + side / math.sqrt(2)
    e3 = d / math.sqrt(3) + base - side / math.sqrt(2)
    return np.array([e1, e2, e3])
CUTM = _cut()
CORE_ROT = sp.orient((-.80, -.22, .55), math.radians(-10))

def core_cam(u): return cam((0, 0, 4.9 - .35 * u), (0, 0, 0), 30, -4 + 3 * u, .5, .435)

def s8(t):
    u = (t - CUT8) / (CUT9 - CUT8)
    b = dict(uRot=V(*CORE_ROT.flatten()), uCut=V(*CUTM.flatten(order="F")), uGlow=.85 + .15 * math.sin(t * 3))
    return core_cam(u), dict(sp.NOBODY), b, dict(bloom=.6, exp=1.0), "core"

def s9(t):
    u = clamp((t - CUT9) / (DUR - CUT9))
    k = smooth(u)
    a0 = open_actor(0)
    c0 = open_cam(0)
    c = cam((0, 0, lerp(8.6, c0["pos"][2], k)), (0, 0, 0), 30, 0, lerp(.56, c0["cx"], k), lerp(.45, c0["cy"], k))
    a = dict(a0, sx=lerp(.30, a0["sx"], k), sy=lerp(.21, a0["sy"], k), h=lerp(.085, a0["h"], k), mix=lerp(.6, a0["mix"], k))
    return c, a, planet_u(GRS_ROT, SUN0, t - DUR), dict(bloom=.45, exp=.95), "planet"

SHOTS = [(0, s1), (CUT2, s2), (CUT3, s3), (CUT4, s4), (CUT5, s5), (CUT5B, s5b), (CUT6, s6), (CUT7, s7), (CUT7B, s7b),
         (CUT8, s8), (CUT9, s9)]
STILLS = [1.7, 4.9, 9.0, 12.2, 18.6, round(CUT6 + .4, 2), 28.6, 31.6, 33.3]
STILLS2 = [13.3, 15.0, 16.5, 18.0, 20.0, 21.5, 23.0, 24.5, 26.0, 28.0, 29.5, 6.5, 8.0, 9.5]
