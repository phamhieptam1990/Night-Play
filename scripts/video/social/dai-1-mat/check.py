#!/usr/bin/env python3
"""Kiểm bản dựng: độ dài, âm lượng, màn thử đứng yên, nền xám R=G=B, phụ đề im trong khoảng im. Tờ ảnh: sheet.py."""
import io, os, subprocess, sys
import numpy as np
import paths, timeline, screens as S

# check.py [nhap|net]: mặc định bản nháp 960x540 15 hình/giây
NET = sys.argv[1:] == ["net"]
MP4 = os.path.join(paths.OUT, "video.mp4" if NET else "nhap.mp4")

def grab(t):
    r = subprocess.run([paths.FF, "-v", "error", "-ss", f"{t:.4f}", "-i", MP4, "-frames:v", "1", "-vf",
                        f"scale={paths.W}:{paths.H}:in_color_matrix=bt709:in_range=tv,format=rgb24", "-f", "rawvideo", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(paths.H, paths.W, 3).astype(int)

def roi(a, c, r=70): return a[c[1] - r:c[1] + r, c[0] - r:c[0] + r]

def source_static(C):
    """Dựng lại khung nguồn (chưa nén): vùng nhìn phải giống hệt từng byte suốt lúc thử."""
    import video
    def rois(ch, t, pts, r):
        f = np.asarray(video.frame(ch, int(round(t * 30))))
        return [roi(f, p, r).tobytes() for p in pts]
    for name, ch, a, b, pts, r in (("trò 1 lượt 1", C["t1"], *C["t1"].sils[0], (S.DOT, S.CROSS), 70),
                                   ("trò 1 lượt 2", C["t1"], *C["t1"].sils[2], (S.DOT, S.CROSS), 70),
                                   ("trò 4 tim đến One", C["t4"], .1, C["t4"].at["c1"] + .2, (S.HEART,), 300)):
        first = rois(ch, a + .02, pts, r)
        same = all(rois(ch, t, pts, r) == first for t in np.arange(a + .02, b - .02, .2))
        print("khung nguồn", name, "giống hệt từng byte:", same)

def main():
    off, C = {}, {}
    total = 0.0
    for n in paths.CHAPTERS:
        C[n] = timeline.Chapter(n); off[n] = total; total += C[n].dur
    info = subprocess.run([paths.FF, "-hide_banner", "-i", MP4, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    dur = next(l for l in info.split("\n") if "Duration:" in l).split()[1].strip(",")
    tail = info[info.rindex("Summary:"):].split()
    print("dài", dur, "(lịch %.2f s)" % total, "| LUFS", tail[tail.index("I:") + 1], "| đỉnh", tail[tail.index("Peak:") + 1], "dBTP")
    for n in paths.CHAPTERS: print(f"  {n} bắt đầu {off[n]:.1f}", end="")
    print()
    source_static(C)
    c1 = C["t1"]
    for label, (a, b), pts in [("trò 1 lượt 1", c1.sils[0], (S.DOT, S.CROSS)), ("trò 1 lượt 2", c1.sils[2], (S.DOT, S.CROSS))]:
        fr = [grab(off["t1"] + a + (b - a) * k) for k in (.02, .25, .5, .75, .97)]
        d = max(int(np.abs(roi(f, p) - roi(fr[0], p)).max()) for f in fr for p in pts)
        print(label, "im", round(b - a, 1), "s: lệch pixel lớn nhất sau nén quanh chấm/cộng", d)
    c4 = C["t4"]; gray = next(s for s in c4.shots if s.get("screen") == "gray")
    one = c4.at["c1"]
    fr = [grab(off["t4"] + t) for t in (1.0, c4.sils[0][0] + 3, one, gray["t0"] - .15)]
    print("trò 4 tim đứng yên tới One: lệch lớn nhất vùng tim", max(int(np.abs(roi(f, S.HEART, 300) - roi(fr[0], S.HEART, 300)).max())
          for f in fr))
    for t in (gray["t0"] + .1, (c4.sils[2][0] + c4.sils[2][1]) / 2, c4.at["cones"] - .5):
        f = grab(off["t4"] + t)
        ch = np.abs(f[..., 0] - f[..., 1]).max(), np.abs(f[..., 1] - f[..., 2]).max()
        print(f"  màn xám t={off['t4'] + t:.1f}: toàn khung |R-G| max {ch[0]} |G-B| max {ch[1]}; "
              f"nền (R,G,B) = {tuple(int(v) for v in f[300, 300])}")
    bad = sum(1 for n in paths.CHAPTERS for a, b in C[n].sils for k in range(int((b - a) * 30))
              if C[n].sub(a + k / 30) is not None)
    print("khung có phụ đề trong khoảng im:", bad)

if __name__ == "__main__": main()
