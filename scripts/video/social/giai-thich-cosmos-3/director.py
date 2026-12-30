#!/usr/bin/env python3
"""Đạo diễn: từ mốc giọng (timing.json) sinh tham số từng khung cho máy dựng nền (web) và diễn viên (Blender).
  python director.py <fps> <frames.json>"""
import json, math, sys
import paths, shots as sh

def state(t, i):
    cam, actor, u, post, scene = sh.SHOTS[i][1](t)
    f = dict(sh.POST); f.update(post)
    return cam, actor, u, f, scene

def frame(n, fps):
    t = n / fps
    i = max(i for i, (a, _) in enumerate(sh.SHOTS) if a <= t + 1e-6)
    c, a, u, f, scene = state(t, i)
    tp = max(sh.SHOTS[i][0], t - 1 / fps)
    prev = state(tp, i)[0] if t - tp > 1e-4 else c
    if i == 1: prev = c                       # máy ngóc nhanh: không nhoè, kẻo sao thành vệt chấm như mưa
    f.update(scene=scene, cam=c, prev=prev, u=u, actor=a, t=round(t, 4), dur=sh.DUR, seed=(n * 7) % 101, shot=i + 1,
             time=t)
    return f

def main():
    fps, out = float(sys.argv[1]), sys.argv[2]
    n = int(round(sh.DUR * fps))
    data = dict(fps=fps, dur=sh.DUR, map=paths.MAP, cuts=[a for a, _ in sh.SHOTS], frames=[frame(i, fps) for i in range(n)])
    json.dump(data, open(out, "w"))
    print("khung", n, "cảnh", [round(a, 2) for a, _ in sh.SHOTS])

if __name__ == "__main__": main()
