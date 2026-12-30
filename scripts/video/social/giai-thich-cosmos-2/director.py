#!/usr/bin/env python3
"""Đạo diễn: từ mốc giọng (timing.json) sinh tham số từng khung cho nền (web) và diễn viên (Blender).
  python director.py <fps> <frames.json>"""
import json, math, os, sys
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = {c["text"]: c for c in T["chunks"]}
def at(k): return C[k]["sub"]
def clamp(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def ramp(t, a, b): return smooth((t - a) / (b - a))
def lerp(a, b, k): return [lerp(x, y, k) for x, y in zip(a, b)] if isinstance(a, (list, tuple)) else a + (b - a) * k

CUT2 = at("Not to live.") - .15
CUT3 = at("You don't explode.") - .16
CUT4 = at("You don't freeze") - .16
CUT5 = at("But you swell,") - .16
CUT6 = at("And don't hold your breath.") - .15
CUT7 = at("The last thing") - .12
HUSH = CUT7 - .60
CUT8 = at("It was a NASA test chamber,") - .17
CUT8B = at("They got air back") - .2
CUT9 = at("But you're alone") - .10

# Trái Đất: vĩ, kinh, độ cao (bán kính = 1), hướng, chúi, nghiêng, góc nhìn; mặt trời (vĩ, kinh)
E0 = dict(lat=1.0, lon=47.0, alt=.34, head=-22.0, pitch=42.0, roll=-9.0, fov=70.0, sunLat=26.0, sunLon=-18.0)

def actor(kind="suit", sx=.5, sy=.5, h=.4, rot=(0, 0, 0), pose="drift", **kw):
    a = dict(show=1, kind=kind, sx=sx, sy=sy, h=h, rot=list(rot), pose=pose, anchor=None, gain=1.0, key=[-.75, .55], knobs={},
             venv=[0.0, 0.0], tear=0.0, suitVis=1.0, skinIn=0.0, mouth=0.0, lungSize=1.0, skin=1.0, shell=0.0, inner=1.0, hot=0.0, swell=0.0, bubbles=0.0, lung=1.0, armOnly=0.0, pose2=None, mix=0.0, breathe=0.0)
    a.update(kw); return a
NOACT = dict(show=0, kind="none")

BASE = dict(mode=0, earth=E0, expo=1.0, bloom=.55, streak=.25, defocus=0.0, dust=.35, dustV=.25, dustDir=[1.0, .3], fade=1.0,
            jet=0.0, jetDir=[.8, .6], aura=0.0, breath=0.0, tunnel=0.0, mist=0.0, glint=0.0, fgShadow=0.0, fgGain=1.0, curl=0.0, roll=0.0, starK=1.0, p=[0, 0, 0, 0])

def s1(t):
    u = t / CUT2
    e = dict(E0, lon=E0["lon"] + 1.6 * t * .5, alt=E0["alt"] - .03 * u, roll=E0["roll"] + 3 * u)
    a = actor("suit", .42 + .02 * u, .405 - .015 * u, .66, [10 - 4 * u, 40 - 16 * u, -30 + 22 * u], tear=1.0, gain=1.15,
              anchor=["chest", 0, 0, 1.15], key=[-.8, .5])
    return a, dict(earth=e, jet=1.0, jetDir=[.86, .50], dust=.45, dustV=.5, dustDir=[1, .6], fgShadow=.55)

def s2(t):
    u = clamp((t - CUT2) / (CUT3 - CUT2))
    a = actor("suit", .5, .475, 2.45 + .22 * u, [3, -9 + 3 * u, -16 + 7 * u], anchor=["head", 0, -.035, 1.562], key=[-.8, .35],
              knobs=dict(vis=.95, env=.85, facek=.40, pk=.5))
    e = dict(E0, pitch=34.0, fov=58, lon=E0["lon"] + 9, sunLon=-30)
    return a, dict(earth=e, defocus=.012, tunnel=.30 + .62 * smooth(u), dust=.25, bloom=.6)

def s3(t):
    u = clamp((t - CUT3) / (CUT4 - CUT3))
    lit = ramp(t, at("Your skin") - .2, at("holds you together.") + .4)
    a = actor("suit", .5, .392, .575 + .035 * u, [-8 + 5 * u, 7 - 10 * u, -42 + 92 * smooth(u)], shell=.10 + 3.8 * lit,   # máy quay quanh
              anchor=["hips", 0, 0, .86], key=[.55, .8], inner=.14, gain=.92)
    e = dict(E0, lat=-8, lon=56 + 14 * u, alt=.55, head=-22 + 26 * u, pitch=22.0, roll=16.0 - 8 * u, fov=66, sunLat=8, sunLon=8)
    return a, dict(earth=e, dust=.15, aura=.07, bloom=.55, p=[1, 0, 0, 0])

def s4(t):
    u = clamp((t - CUT4) / (CUT5 - CUT4))
    a = actor("suit", .47 + .07 * u, .445 - .04 * u, .70 + .08 * u, [14 - 10 * u, -52 - 20 * u, 118 + 78 * u],   # người xoay chậm
              anchor=["chest", 0, 0, 1.12], hot=.95, skinIn=.55, inner=.8, key=[-.7, .6], gain=1.05)
    e = dict(E0, head=-40 + 34 * u, pitch=6.0 + 9 * u, roll=-14 + 22 * u)                                       # máy trôi quanh
    return a, dict(mode=1, earth=e, aura=1.0, curl=1.0, dust=.16, dustV=.12, dustDir=[.3, -1], bloom=.65, streak=.22)

def s5(t):
    u = clamp((t - CUT5) / (CUT6 - CUT5))
    grow = .25 + .75 * ramp(t, at("as water in your body") - .3, at("turns to vapor.") + .6)
    a = actor("skin", .50 + .02 * u, .445, 4.3 + .45 * u, [0, -122, 0], anchor=["fore.R", .325, -.006, .995], shell=.42,
              inner=.35, bubbles=grow, swell=.25 + .75 * grow, armOnly=1.0, key=[-.4, .9], gain=1.15)
    return a, dict(mode=3, dust=.45, dustV=.18, dustDir=[1, .6], bloom=.72, streak=.2)

def s6(t):
    u = clamp((t - CUT6) / (HUSH - CUT6))
    full = ramp(t, CUT6, at("It could tear your lungs.") + .3)
    out = ramp(t, at("It could tear your lungs.") + .25, HUSH)
    a = actor("lungs", .46, .47, 2.15 + .12 * u, [0, 0, 38 - 6 * u], anchor=["chest", 0, -.02, 1.385], lung=.65 + .75 * full - .25 * out,
              lungSize=.95 + .12 * full - .07 * out, mouth=ramp(t, at("It could tear your lungs.") - .5, at("It could tear your lungs.")), skin=.95, key=[-.8, .5], gain=.9)
    return a, dict(mode=3, breath=ramp(t, at("It could tear your lungs.") - .15, at("It could tear your lungs.") + .35), dust=.3,
                   bloom=.62, p=[1, 0, 0, 0])

def hush(t):
    a = actor("suit", .5, .40, 2.9, [3, 10, 24], anchor=["head", 0, -.035, 1.562], key=[-.95, .1], gain=.10,
              knobs=dict(vis=.5, env=.15, pk=.2))
    return a, dict(mode=4, glint=1.0, tunnel=.3, dust=0.0, bloom=.6, fgGain=.012)

def s7(t):
    u = clamp((t - CUT7) / (CUT8 - CUT7))
    boil = ramp(t, at("The water on his tongue,") - .6, at("starting to boil.") + .7)
    return dict(NOACT), dict(mode=5, p=[u, .28 + .72 * boil, 0, 0], dust=.12, dustV=.1, dustDir=[.2, 1], bloom=.62, streak=.2)

def s8(t):                                           # (a) nhìn từ trên: buồng tròn lạnh, tối, người nhỏ, máy hạ xuống
    u = clamp((t - CUT8) / (CUT8B - CUT8))
    k = smooth(u) * .5 + u * .5
    a = actor("suit", .5, .47, .36 + .13 * k, [0, -38 + 6 * k, 10], anchor=["hips", 0, 0, .86], shell=.15,
              inner=.5, skinIn=.15, key=[-.6, .75], gain=.95, knobs=dict(dense=.20))
    return a, dict(mode=2, p=[u, 0.0, 0, k], mist=.10 + .15 * u, fgShadow=1.0, dust=.12, bloom=.38, streak=.15, expo=.90)

def s8b(t):                                          # (b) góc thấp ngang sàn: không khí tràn vào, ấm dần, ông thở lại
    u = clamp((t - CUT8B) / (CUT9 - CUT8B))
    back = ramp(t, CUT8B + .1, at("and he lived.") + .2)
    lived = ramp(t, at("and he lived.") - .1, at("and he lived.") + .5)
    breathe = back * (.5 - .5 * math.cos((t - CUT8B) * 4.4))
    a = actor("suit", .50, .565, .66 + .04 * u, [-66, 0, 60 - 6 * u], anchor=["chest", 0, 0, 1.14], shell=.15 + .7 * back,
              hot=.05 + .45 * back, inner=.55, skinIn=.2 + .2 * back, key=[-.6, .75], gain=1.05, knobs=dict(dense=.16),
              pose2="wake", mix=lived * (.82 - .18 * math.cos((t - at("and he lived.")) * 3.4)), breathe=breathe)
    return a, dict(mode=2, p=[u, back, 1, u], mist=.14 + .10 * back, roll=ramp(t, CUT8B, CUT8B + .7), fgShadow=1.0,
                   aura=.35 * back, dust=.3, dustV=.8, dustDir=[1, .1], bloom=.45, streak=.2, expo=.94)

def s9(t):
    u = clamp((t - CUT9) / (DUR - CUT9))
    a, f = s1(0.0)
    k = 1 - (1 - u) ** 3
    a["h"] = a["h"] * (1 + 1.6 * (1 - k)); a["sy"] = lerp(.52, a["sy"], k)
    f["earth"] = dict(f["earth"], alt=lerp(.20, f["earth"]["alt"], k))
    return a, f

SHOTS = [(0, s1), (CUT2, s2), (CUT3, s3), (CUT4, s4), (CUT5, s5), (CUT6, s6), (HUSH, hush), (CUT7, s7), (CUT8, s8), (CUT8B, s8b), (CUT9, s9)]

# tâm lao của từng cảnh (toạ độ khung, từ trên xuống)
FOCUS = [(.56, .30), (.5, .42), (.5, .40), (.5, .42), (.52, .44), (.5, .5), (.5, .5), (.5, .55), (.5, .45), (.5, .6), (.56, .30)]

def frame(n, fps):
    t = n / fps
    i = max(i for i, (s, _) in enumerate(SHOTS) if s <= t + 1e-6)
    a, p = SHOTS[i][1](t)
    f = dict(BASE); f.update(p)
    z, blur = 1.0, 0.0
    start = SHOTS[i][0]
    end = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else None
    if end is not None and i not in (5, 6):                     # hai nhát quanh khoảng tối: tắt đèn, không lao
        k = clamp((t - (end - .24)) / .24) ** 2
        z *= 1 + .75 * k; blur = max(blur, k)
    if i > 0 and i not in (6, 7):
        k = 1 - clamp((t - start) / .28)
        z *= 1 + .28 * k * k; blur = max(blur, .55 * k * k)
    f["zoom"] = [z, blur] + list(FOCUS[i])
    f["fxT"] = round(t - DUR if i == len(SHOTS) - 1 else t, 4)
    f.update(actor=a, t=round(t, 4), dur=DUR, seed=(n * 7) % 101, shot=i + 1)
    return f

STILLS = [1.5, CUT2 + 1.3, CUT3 + 2.35, CUT4 + 2.6, CUT5 + 2.55, at("It could tear your lungs.") + .9,
          at("starting to boil.") + .55, at("and he lived.") + .35]

def main():
    fps, out = float(sys.argv[1]), sys.argv[2]
    n = int(round(DUR * fps))
    json.dump(dict(fps=fps, dur=DUR, cuts=[a for a, _ in SHOTS], frames=[frame(i, fps) for i in range(n)]), open(out, "w"))
    stills = [float(x) for x in sys.argv[3:]] or STILLS
    print(" ".join(str(int(round(s * fps))) for s in stills))

if __name__ == "__main__": main()
