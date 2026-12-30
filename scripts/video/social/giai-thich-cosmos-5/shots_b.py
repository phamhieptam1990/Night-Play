"""Góc máy 7-13: cận mũ đóng băng, sông hồ mêtan, mưa, sương và robot, đáp về vách đá."""
from base import *

def s7(t):
    u = (t - CUT7) / (CUT8 - CUT7)
    k = smooth(u)
    h = lerp(1.62, 1.98, k)
    a = actor(.49 + .02 * u, .385 + .418 * h, h, [4, -5 + 7 * u, 22 - 30 * u], 0, wings=False, head=2.0, gain=1.0, key=[-.8, .45],
              frost=.04 + .96 * smooth((t - at("But dress warm.")) / 3.0), arm=[-78, -82, -84], legs=[0, 4, 0, 4],
              knobs=dict(env=1.5, dense=.9, facek=.6))
    c = cam((0, 0, 0), (0, 0, -10), 45, 0)
    return c, a, dict(uK=1.0, uFish=0.0), dict(bloom=.45, halo=0.0, dust=.55, dustV=.18, dustDir=[.5, -.6], dustTint=[.55, .9, 1.4],
                                               fgTint=[.90, 1.0, 1.12], warm=1.0), "cold"

# ---- hồ mêtan
def lake(**kw):
    u = dict(uLake=1.0, uSkyTop=V(.040, .010, .085), uSkyHor=V(.74, .23, .070), uSunCol=V(1.5, .66, .35), uFogCol=V(.36, .09, .085),
             uFogK=.0042, uSandA=V(.040, .012, .011), uSandB=V(.27, .10, .048), uSatA=.30, uSatR=.085, uSun=V(*unit((-.3, .32, -.9))))
    u.update(kw); return land(**u)

def s8(t):
    u = (t - CUT8) / (CUT9 - CUT8)
    d = t - CUT8
    c = cam((0, 30.0 - 5 * u, 4.0), (0, 0, -36.0), 56, 4 - 7 * u, .5, .50)
    a = actor(.42 + .05 * u, .53 - .03 * u, .275, [70, 14 - 8 * u, 158], 28, head=44.0, air=.5, key=[-.6, .7],
              gain=1.1, knobs=dict(dense=1.0), **flap(1.5 + 2 * math.pi * .8 * d, 5, 22, 84))
    b = lake(uScroll=V(-3.0, -10.0 - d * 5.5), uSatA=0.0, uSkyTop=V(.20, .085, .24), uSkyHor=V(.80, .33, .12),
             uSun=V(*unit((.16, .66, -.73))))
    return c, a, b, dict(halo=.55, dust=.15, dustV=.8, dustDir=[0, 1]), "land"

def s9(t):
    u = (t - CUT9) / (CUT10 - CUT9)
    d = t - CUT9
    c = cam((0, 3.1, 0), (0, 2.0, -14.0), 58, -5 + 6 * u, .5, .45)
    a = actor(.52 - .04 * u, .415 + .025 * u, .30, [64, 12, -34], 6, head=54.0, air=.35, key=[-.7, .65],
              **flap(1.0 + 2 * math.pi * .75 * d, 14, 20, 80))
    b = lake(uScroll=V(-1.0, -42.0 - d * 9.0), uSat=V(-.26, .24, -1), uSatR=.10, uSatA=.42, uOpen=24.0)
    return c, a, b, dict(halo=.35, mirror=1.0, waterY=.64), "land"

# ---- mưa
def s10(t):
    u = (t - CUT10) / (CUT11 - CUT10)
    d = t - CUT10
    c = cam((0, 4.2, 6.0), (0, 3.3, -14.0), 56, 4 - 6 * u, .5, .52)
    a = actor(.47 + .07 * u, .445 + .02 * u, .325, [42 + 8 * u, -18 + 16 * u, 28], 6, head=30.0, key=[-.55, .8],
              gain=1.0, **flap(1.9 + 2 * math.pi * .42 * d, 12, 20, 45))
    b = lake(uLake=0.0, uDuneH=2.6, uDuneRot=.9, uScroll=V(9.0, -12.0 - d * 2.0), uSkyTop=V(.004, .030, .052), uSkyHor=V(.045, .30, .27),
             uSunCol=V(.35, .95, .85), uFogCol=V(.020, .15, .15), uFogK=.020, uSandA=V(.004, .018, .022), uSandB=V(.018, .085, .085),
             uSatA=.16, uSat=V(.24, .26, -1), uMist=.22, uMistY=2.0, uMistCol=V(.045, .22, .21), uShFloor=.3)
    return c, a, b, dict(rain=1.0, defocus=.0028, halo=.4, bloom=.4, fgTint=[.85, 1.1, 1.12]), "land"

# ---- sương và robot
def foggy(**kw):
    u = dict(uSkyTop=V(.014, .024, .040), uSkyHor=V(.115, .135, .16), uSunCol=V(.45, .48, .55), uFogCol=V(.085, .10, .12), uFogK=.016,
             uSandA=V(.010, .009, .011), uSandB=V(.085, .058, .048), uSatA=0.0, uMistCol=V(.15, .175, .205), uDuneH=3.4)
    u.update(kw); return land(**u)

def s11(t):
    u = (t - CUT11) / (CUT12 - CUT11)
    d = t - CUT11
    k = smooth((d - .35) / 2.6)
    c = cam((0, 6.6, 12.0), (0, 5.9, 0), 48, -2 + 3 * u, .5, .50)
    pos = unproject(c, lerp(.68, .52, k), lerp(.27, .305, k), lerp(32.0, 9.8, k))
    lamp = pos + np.array((0, -.2, 1.0))
    a = actor(lerp(-.45, .27, smooth((d - .45) / 1.7)), .645 - .012 * u, .215, [62, -8, 58], 42, head=50.0, key=[.8, .5], gain=1.0,
              **flap(1.0 + 2 * math.pi * .85 * d, 7, 24, 76))
    b = foggy(uScroll=V(d * 2.0, -d * 1.5), uMist=lerp(2.6, .34, smooth((d - .2) / 1.5)), uMistY=lerp(9.0, 3.0, smooth(d / 2.2)),
              uCraft=V(*pos, 1.10), uCraftYaw=math.radians(lerp(-84, -58, u)), uSpin=t * 23.0, uLampI=1.0, uLampPos=V(*lamp),
              uLampDir=V(*unit((.12, -.50, .85))))
    return c, a, b, dict(bloom=.5, halo=.3, dust=.35, dustV=.4, dustDir=[-1, -.2], dustTint=[.9, 1.0, 1.2]), "land"

def s12(t):
    u = (t - CUT12) / (CUT13 - CUT12)
    d = t - CUT12
    c = cam((0, 9.0, 12.0), (0, 5.4, 0), 48, 3 - 4 * u, .5, .52)
    pos = unproject(c, .42 + .10 * u, .285 + .006 * math.sin(d * 3), 13.2)
    a = actor(.50 + .05 * u, .635 - .012 * math.sin(d * 2.6), .25, [64, -10, 34], 32, head=54.0, air=.5, key=[-.4, .9],
              **flap(2.2 + 2 * math.pi * .85 * d, 7, 24, 80))
    b = foggy(uScroll=V(d * 7.0, 0), uMist=.30, uMistY=.6, uCraft=V(*pos, 1.14), uCraftYaw=math.radians(-18), uSpin=t * 23.0,
              uLampI=1.5, uLampPos=V(*(pos + np.array((1.0, -.3, .1)))), uLampDir=V(*unit((.45, -.88, -.05))), uFogK=.010,
              uSatA=.12, uSat=V(.33, .12, -1), uBlob=V(.9, .6, 1.9, .7))
    return c, a, b, dict(bloom=.45, halo=.3, dust=.3, dustV=1.4, dustDir=[-1, 0], dustTint=[.9, 1.0, 1.2]), "land"

def make_s13(cliff_cam, cliff_u, leap, glow):
    def s13(t):
        """Đáp về vách đá: mọi tham số tiến đúng về khung đầu (t = DUR trùng t = 0)."""
        u = clamp((t - CUT13) / (DUR - 1 / 30 - CUT13))
        k = smooth(u / .93)
        z = leap(0.0)
        a = actor(lerp(.68, z["sx"], 1 - (1 - k) ** 1.6), lerp(.30, z["sy"], k ** 1.25), lerp(.20, z["h"], k),
                  L([60, -18, -52], z["rot"], smooth((u - .35) / .6)), lerp(20, z["tilt"], k),
                  legs=L([2, 14, -8, 22], z["legs"], smooth((u - .45) / .5)), head=lerp(46, z["head"], k), key=z["key"], knobs=z["knobs"], gain=z["gain"],
                  air=.5 * (1 - smooth(u * 1.6)))
        a.update(flap(1.35 + 2 * math.pi * 1.05 * (t - DUR), 10, 30, 76 * (1 - smooth((u - .4) / .55))))
        return cliff_cam(0), a, cliff_u(uGlow=glow(cliff_cam(0), a, .42)), dict(bloom=.22, halo=.85, dust=.16, dustV=.6, dustDir=[-1, .1]), "land"
    return s13
