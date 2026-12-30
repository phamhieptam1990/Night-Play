"""Mốc lời, hàm nhỏ, đập cánh, mẫu diễn viên và bảng màu từng cảnh của Video 5 (bay trên Titan)."""
import json, math, os
import numpy as np
import paths, space as sp
from space import cam, unit

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = {c["text"]: c["sub"] for c in T["chunks"]}
END = {c["text"]: c["end"] for c in T["chunks"]}
def at(k): return C[k]
CUT2 = at("Flap your arms.") - .1            # nhìn từ dưới lên, cánh đập
CUT3 = at("And you might") - .08             # rời vách, bay ra cồn cát
CUT4 = at("Not on Earth.") - .1              # quỹ đạo
CUT5 = at("You'd weigh") - .12               # lượn ngang cồn cát
CUT6 = at("And the air is") - .15            # nhìn từ trên
CUT7 = at("But dress warm.") - .12           # cận mũ đóng băng
CUT8 = at("Below you,") - .45                # sông chảy vào hồ
CUT9 = at("Not water.") + .85                # sà sát mặt hồ
CUT10 = at("Even the rain") - .15            # mưa
CUT11 = at("And NASA") - .6                  # sương -> robot
CUT12 = at("It could launch") - .15          # bay song song
CUT13 = at("So one day,") - .12              # về vách đá

def clamp(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def V(*v): return [float(x) for x in v]
def L(a, b, k): return V(*[lerp(x, y, k) for x, y in zip(a, b)])

POST = dict(exp=1.0, bloom=.35, dust=0.0, dustV=.5, dustDir=[1.0, .35], dustTint=[1.2, .9, .6], flash=0.0, fade=1.0,
            streak=.08, defocus=0.0, fgGain=1.0, fgTint=[1, 1, 1], shadow=[0, 0, 0], glint=[0, 0, 0], burst=-1.0,
            burstAt=[.5, .5], rush=0.0, warm=0.0, rain=0.0, mirror=0.0, waterY=.7, halo=.35)

def flap(phase, mean=8, amp=30, ax=0.0):
    """Một nhịp đập: vai đi trước, khuỷu rồi đầu cánh trễ pha -> cánh uốn như quất."""
    return dict(arm=[mean + amp * math.sin(phase), mean + amp * 1.2 * math.sin(phase - .55),
                     mean + amp * 1.30 * math.sin(phase - 1.0)], ax=ax, flex=.11 - .14 * math.cos(phase - .5))

LEGS_LEAP = [28, 40, -16, 22]
LEGS_FLY = [4, 16, -6, 26]

def actor(sx, sy, h, rot, tilt=0.0, **kw):
    a = dict(show=1, sx=sx, sy=sy, h=h, rot=list(rot), tilt=tilt, wings=True, air=0.0, frost=0.0, head=8.0, legs=list(LEGS_FLY),
             gain=1.0, key=[-.75, .65], knobs={}, chord=1.0)
    a.update(flap(1.2)); a.update(kw); return a

NOBODY = actor(.5, .5, .1, [0, 0, 0], show=0)

def unproject(c, sx, sy, dist):
    """(x, y) phần khung + khoảng cách dọc trục nhìn -> điểm thế giới (ngược với space.project)."""
    pos, to = np.array(c["pos"], float), np.array(c["at"], float)
    fwd = unit(to - pos); right = unit(np.cross(fwd, [0, 1, 0])); up = np.cross(right, fwd)
    r = math.radians(c["roll"])
    right, up = right * math.cos(r) + up * math.sin(r), up * math.cos(r) - right * math.sin(r)
    t = math.tan(math.radians(c["fov"]) / 2)
    x = (sx * 2 - c["cx"] * 2) * t * 9 / 16
    y = ((1 - sy * 2) - (1 - c["cy"] * 2)) * t
    return pos + (fwd + right * x + up * y) * dist

SUN = unit((.55, .55, .42))
def land(**kw):
    u = dict(uSun=V(*SUN), uSunCol=V(1.5, .78, .34), uSkyTop=V(.10, .032, .016), uSkyHor=V(.62, .27, .065), uFogCol=V(.42, .17, .045),
             uFogK=.0065, uSandA=V(.030, .010, .006), uSandB=V(.20, .078, .026), uSat=V(.30, .36, -1), uSatR=.105, uSatA=.34,
             uLake=0.0, uCliff=0.0, uDrop=0.0, uDuneH=3.4, uDuneRot=0.0, uCool=0.0, uShFloor=0.0, uOpen=0.0, uGlow=V(0, 0, 1, 0), uMist=0.0, uMistY=1.0, uMistCol=V(.30, .15, .06), uLampPos=V(0, 0, 0),
             uLampDir=V(0, -1, 0), uLampI=0.0, uSpin=0.0, uCraftYaw=0.0, uScroll=V(0, 0), uCraft=V(0, 0, 0, 0), uBlob=V(0, 0, 1, 0),
             uFish=0.0)
    u.update(kw); return u
