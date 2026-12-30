"""13 góc máy của Video 5. Mỗi cảnh trả (máy quay, diễn viên, uniform nền, hậu kỳ, tên shader)."""
import numpy as np
import shots_b as B
from base import *

# ---- vách đá
def cliff_cam(k=0.0): return cam((2.1 + .25 * k, .55, lerp(11.4, 10.6, k)), (.75, 0, 0), 44, 0, .5, .665)

def cliff_u(**kw):
    u = dict(uCliff=1.0, uDrop=17.0, uDuneH=4.2, uSandA=V(.014, .005, .004), uSandB=V(.12, .045, .016), uMist=.55, uMistY=-12.5, uMistCol=V(.11, .14, .23), uCool=1.0, uSat=V(.10, .27, -1), uSatR=.11)
    u.update(kw); return land(**u)

def leap(t):
    """Trạng thái người ở cảnh mở (t=0 cũng là khung cuối của video)."""
    k = t / CUT2
    return actor(.50 + .05 * k, .435 - .035 * k - .012 * math.sin(math.pi * clamp(k)), .368, [20 + 10 * k, -21 - 4 * k, 40], 8,
                 legs=L(LEGS_LEAP, [22, 36, 6, 32], smooth(k)), head=6.0, air=.0, knobs=dict(dense=1.6), gain=.92, **flap(1.35 + 2 * math.pi * 1.05 * t, 10, 30))

def glow(c, a, k):
    d = unproject(c, a["sx"] + .03, a["sy"] - .04, 10.0) - np.array(c["pos"], float)
    return V(*unit(d), k)

def s1(t):
    c, a = cliff_cam(smooth(t / CUT2)), leap(t)
    return c, a, cliff_u(uGlow=glow(c, a, .42)), dict(bloom=.22, halo=.85, dust=.16, dustV=.6, dustDir=[-1, .1]), "land"

def s2(t):
    u = (t - CUT2) / (CUT3 - CUT2)
    c = cam((4.6 - .5 * u, -3.4 + .5 * u, 8.6), (.55, .35, 0), 52, -5 + 3 * u, .5, .52)
    a = actor(.56 - .02 * u, .415 - .03 * u, .315, [24, -8, 20], -14, legs=[20, 44, -6, 26], head=12.0, key=[.6, .75],
              **flap(math.pi / 2 + 2 * math.pi * 1.25 * (t - CUT2), 4, 36))
    return c, a, cliff_u(uSat=V(-.55, .50, -1), uSatR=.10), dict(halo=.45, dust=.22, dustV=1.2, dustDir=[-1, .5]), "land"

def s3(t):
    u = (t - CUT3) / (CUT4 - CUT3)
    c = cam((11.0 + 1.6 * u, 4.2 + .4 * u, 17.0), (9.0 + 1.2 * u, -3.0, -2.0), 52, -3 * u, .5, .50)
    a = actor(.45 + .10 * u, .475 - .05 * u, .355 - .05 * u, [66, -8 + 6 * u, 62], 44, head=48.0, air=.5, key=[.65, .7],
              **flap(1.2 + 2 * math.pi * .95 * (t - CUT3), 2, 24, 84))
    return c, a, cliff_u(uSat=V(.02, .12, -1), uSatR=.13, uSatA=.40, uMist=.05), dict(halo=.45, dust=.2, dustV=1.0, dustDir=[-1, .25]), "land"

# ---- quỹ đạo
def s4(t):
    u = (t - CUT4) / (CUT5 - CUT4)
    k = 1 - (1 - u) ** 2.4
    c = cam((lerp(.5, -.25, u), lerp(.2, .35, u), lerp(3.6, 7.4, k)), (0, 0, 0), 46, -7 + 9 * u, .5, lerp(.60, .555, k))
    sat = unproject(c, lerp(.56, .52, u), lerp(.245, .262, u), 30.0)
    b = dict(uSun=V(*unit((-.72, .30, .62))), uSatPos=V(*sat), uRingN=V(*unit((.26, .90, .34))), uSatR=3.3, uGlow=1.0, uFish=0.0)
    return c, NOBODY, b, dict(bloom=.45, exp=1.05, halo=0.0, dust=.12, dustV=.08, dustTint=[1.1, .8, .5]), "orbit"

# ---- cồn cát
def dunes(**kw):
    u = dict(uSun=V(*unit((-.80, .46, .28))), uSunCol=V(2.5, 1.55, .62), uSkyTop=V(.12, .055, .040), uSkyHor=V(.52, .29, .10),
             uFogCol=V(.30, .15, .055), uFogK=.0055, uSandA=V(.060, .026, .015), uSandB=V(.27, .135, .045), uDuneH=4.6, uShFloor=.16)
    u.update(kw); return land(**u)

def s5(t):
    u = (t - CUT5) / (CUT6 - CUT5)
    d = t - CUT5
    c = cam((0, 9.5 + .3 * u, 14.0), (0, 1.6, -3.0), 48, -3 + 5 * u, .5, .53)
    bob = math.sin(d * 2.4)
    a = actor(.50 + .02 * u, .545 - .018 * bob, .30, [68, -6 + 5 * bob, 66], 46, head=52.0, air=.55, key=[-.8, .6],
              **flap(1.4 + 2 * math.pi * .72 * d, 4, 20, 86))
    b = dunes(uScroll=V(d * 6.0, 0), uDuneRot=.15, uSat=V(-.34, .10, -1), uSatR=.09, uSatA=.28, uBlob=V(1.2, -1.0, 2.6, .85))
    return c, a, b, dict(halo=.4, dust=.18, dustV=1.5, dustDir=[-1, .1]), "land"

def s6(t):
    u = (t - CUT6) / (CUT7 - CUT6)
    d = t - CUT6
    c = cam((0, 27.0 - 3.0 * u, 13.0), (0, 0, -5.0), 48, 9 - 13 * u, .5, .5)
    a = actor(.50 - .03 * u, .50 - .035 * u, .31 + .03 * u, [68, 8 - 12 * u, 197 - 14 * u], 42, head=40.0, air=.7, key=[-.75, .55],
              gain=1.05, knobs=dict(dense=.8), **flap(2.0 + 2 * math.pi * .85 * d, 3, 22, 86))
    b = dunes(uScroll=V(d * 1.5, -d * 6.5), uDuneRot=-.85, uSatA=0.0, uFogK=.003, uBlob=V(3.6, -6.0, 3.0, .88))
    return c, a, b, dict(halo=.45), "land"

SHOTS = [(0, s1), (CUT2, s2), (CUT3, s3), (CUT4, s4), (CUT5, s5), (CUT6, s6), (CUT7, B.s7), (CUT8, B.s8), (CUT9, B.s9),
         (CUT10, B.s10), (CUT11, B.s11), (CUT12, B.s12), (CUT13, B.make_s13(cliff_cam, cliff_u, leap, glow))]
STILLS = [0.0, 2.5, 4.4, 6.9, 10.2, 12.8, 16.6, 19.6, 22.0, 24.4, 27.8, 30.6, 33.3]
