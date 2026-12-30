#!/usr/bin/env python3
"""Ghép hình từng cảnh -> seg/<WxH>_<fps>/*.mp4 + list.txt (không tiếng).  python video.py <WxH> <fps> [chương...]
Đồ hoạ dựng ở 1920x1080; cỡ ra chỉ đổi ở ffmpeg. Màn đứng yên: danh sách ảnh có thời lượng (không bơm từng khung)."""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter
import paths, screens as S, timeline, comp, fill

W, H = paths.W, paths.H
OUT_SIZE, FPS = "1920x1080", paths.FPS
NUM = {"t1": 1, "t2": 2, "t3": 3, "t4": 4, "t5": 5}
_img, _meta = {}, {}
ANIM_SIZE = None

def still(n):
    if n not in _img:
        _img[n] = Image.open(os.path.join(paths.STILL, n + ".jpg")).convert("RGB")
        _meta[n] = json.load(open(os.path.join(paths.STILL, n + ".json")))["pts"]
    return _img[n]

def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

_pts = {}
def moving3d(ch, i, sh, t):
    """Khung hoạt hình 3D của cảnh tại giây t -> (ảnh 1920x1080 đã ghép nền, điểm nhãn)."""
    d = os.path.join(paths.ANIM, f"{ANIM_SIZE}_{FPS}", f"{ch}_{i}")
    if d not in _pts: _pts[d] = json.load(open(os.path.join(d, "pts.json")))
    j = min(len(_pts[d]) - 1, max(0, int(round(t * FPS)) - timeline.frames(sh, FPS)[0]))
    pts = _pts[d][j]
    img = comp.compose(Image.open(f"{d}/{j:05d}.png"), sh["anim"], pts)
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    return img, pts

def words(img, at, txt, size=40, alpha=1.0, color=(255, 255, 255)):
    if alpha <= .02: return
    font = S.F("Inter-ExtraBold.ttf", size); w = int(font.getlength(txt)) + 40; h = size * 2
    sh = Image.new("L", (w, h), 0); ImageDraw.Draw(sh).text((w / 2, h / 2), txt, font=font, fill=255, anchor="mm",
                                                         stroke_width=5, stroke_fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    fg = Image.new("L", (w, h), 0); ImageDraw.Draw(fg).text((w / 2, h / 2), txt, font=font, fill=255, anchor="mm")
    p = (int(at[0] - w / 2), int(at[1] - h / 2))
    img.paste(Image.new("RGB", (w, h), (0, 4, 12)), p, sh.point(lambda v: int(v * .8 * alpha)))
    img.paste(Image.new("RGB", (w, h), color), p, fg.point(lambda v: int(v * alpha)))

def label(img, p, txt, off, alpha, side=False):
    """side: chữ nằm ngang một bên, đường chỉ đi từ mép chữ (không vắt qua chữ)."""
    if alpha <= .02: return
    font = S.F("Inter-ExtraBold.ttf", 48); half = font.getlength(txt) / 2 + 30
    at = (min(max(p[0] + off[0], half), W - half), min(max(p[1] + off[1], 180), 900))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    sy = at[1] + (32 if p[1] > at[1] else -32)
    a0 = (at[0] + (half - 12) * (1 if p[0] > at[0] else -1), at[1]) if side else (at[0], sy)
    d.line((*a0, *p), fill=(0, 8, 20, int(170 * alpha)), width=10)
    d.line((*a0, *p), fill=(255, 224, 150, int(240 * alpha)), width=4)
    d.ellipse((p[0] - 10, p[1] - 10, p[0] + 10, p[1] + 10), fill=(255, 224, 150, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    words(img, at, txt, 48, alpha)

_hole = {}
def hole(img, a, c):
    """Một mảng tròn của khung hình biến mất: chỗ đó chỉ còn nền trơn."""
    if c not in _hole:
        r = 175
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), fill=255)
        ring = Image.new("L", (W, H), 0)
        ImageDraw.Draw(ring).ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), outline=115, width=10)
        _hole[c] = (m.filter(ImageFilter.GaussianBlur(30)), ring.filter(ImageFilter.GaussianBlur(14)))
    if a <= 0: return
    img.paste(Image.new("RGB", (W, H), (5, 10, 22)), (0, 0), _hole[c][0].point(lambda v: int(v * a)))
    img.paste(Image.new("RGB", (W, H), (150, 220, 255)), (0, 0), _hole[c][1].point(lambda v: int(v * a)))

_screens, _thumbs = {}, None
def screen(name):
    if name not in _screens:
        _screens[name] = {"blind": S.blind, "line": lambda: S.blind(True), "star": S.star_screen,
                          "heart": S.heart_screen, "gray": S.gray_screen}[name]()
    return _screens[name]

SPOTS = [(360, 300), (360, 730), (960, 112), (1560, 300), (1560, 730)]      # quanh con mắt, không che

def thumbs():
    global _thumbs
    if _thumbs is None:
        h = still("h")
        src = [screen("blind"), still("d"), S.filmstrip(5.0, 10.0).crop((596, 250, 1330, 663)), screen("heart"), h]
        _thumbs = [s.resize((360, 202), Image.LANCZOS) for s in src]
    return _thumbs

def recap(img, t, sh):
    for th, p, at in zip(thumbs(), SPOTS, sh["marks"]):
        a = smooth((t - at + .1) / .45)
        if a <= 0: continue
        w, h = th.size
        m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 18, fill=int(255 * a))
        at_ = (p[0] - w // 2, p[1] - h // 2 + int((1 - a) * 14))
        img.paste(th, at_, m)
        d = ImageDraw.Draw(img, "RGBA")
        d.rounded_rectangle((at_[0], at_[1], at_[0] + w - 1, at_[1] + h - 1), 18, outline=(150, 225, 255, int(255 * a)), width=3)
    return img

def word_alpha(t, sh):
    return smooth((t - sh["word"]) / .3) if "word" in sh else 0.0

def base(C, i, t, sh):
    k = sh["kind"]
    if k == "screen":
        if sh["screen"] == "star": return S.star_screen(word_alpha(t, sh))
        return screen(sh["screen"]).copy()
    if k == "fill":
        t0 = sh["t0"]; img = fill.frame(t - t0, sh["brain"] - t0, sh["guess"] - t0)
        a = smooth((t - t0) / .7)                              # chuyển mềm từ màn thử sang hình minh hoạ
        return Image.blend(screen("line"), img, a) if a < 1 else img
    if k == "window": return S.window(t - sh["t0"])
    if k == "film": return S.filmstrip(t - sh["t0"], sh["t1"] - sh["t0"])
    if k == "recap": return recap(moving3d(C.name, i, sh, t)[0], t, sh)
    if k == "sky":
        img = S.sky_dots(S.sky_base(), t - sh["start"])
        if sh["words"] is not None:
            words(img, (960, 150), "Never look at the sun", 64, smooth((t - sh["words"] - 3.5) / .4))
        return img
    img, pts = moving3d(C.name, i, sh, t)
    if "hole" in sh: hole(img, smooth((t - sh["hole"]) / .6), sh["hole_at"])
    age = t - sh["t0"]
    for name, txt, off, *side in sh.get("labels", ()):
        label(img, pts[name], txt, off, smooth((age - .5) / .3), *side)
    if sh.get("tags"):
        a = smooth((age - .4) / .3)
        words(img, (600, 130), "red sensors: fresh", 54, a, (255, 150, 150))
        words(img, (1330, 130), "green + blue: tired", 54, a, (150, 215, 225))
    return img

MOVING = ("still", "recap", "film", "window", "sky", "fill")

def family(s): return s.get("anim", s["kind"]).rstrip("23")

def state(C, n, i=None):
    """-> (số cảnh, cảnh, phụ đề, (tỉ lệ vòng đếm, giây còn) hoặc None). i: ép đúng cảnh đang dựng (mốc làm tròn khung)."""
    t = n / FPS; sil = C.silence(t); ringk = None
    i, sh = C.shot(t) if i is None else (i, C.shots[i])
    if sil:
        left = math.ceil((sil[1] - t) * 6) / 6                  # vòng đếm nhích 6 lần/giây
        ringk = (round(min(1.0, left / (sil[1] - sil[0])), 4), left)
    return i, sh, C.sub(t), ringk

def frame(C, n, i=None):
    t = n / FPS; i, sh, sub, ringk = state(C, n, i)
    dark = sh["kind"] == "screen" and sh["screen"] == "gray"
    img = base(C, i, t, sh)
    if C.name in NUM: S.badge(img, NUM[C.name], dark)
    if ringk: S.ring(img, ringk[0], ringk[1], dark)
    if sub: S.subtitle(img, sub)
    # tối nhẹ vào/ra giữa các cảnh 3D; màn thử cắt thẳng
    f = 1.0; mv = lambda s: s["kind"] in MOVING and s["kind"] != "fill"
    if mv(sh) and i > 0 and mv(C.shots[i - 1]) and family(C.shots[i - 1]) != family(sh):
        f = min(f, smooth((t - sh["t0"]) * FPS / (FPS / 5) + .12))
    if mv(sh) and i + 1 < len(C.shots) and mv(C.shots[i + 1]) and family(C.shots[i + 1]) != family(sh):
        f = min(f, smooth((sh["t1"] - t) * 6 + .12))
    if C.name == "open" and n < FPS / 4: f = min(f, (n + 1) / (FPS / 4))
    if (C.name != "open" and mv(sh) and i == 0) or sh.get("fadein"): f = min(f, smooth((t - sh["t0"]) * 5 + .12))
    if f < .999: img = Image.blend(Image.new("RGB", (W, H), (4, 8, 16)), img, f)
    return img

def encoder(src, out, n):
    vf = f"scale={OUT_SIZE.replace('x', ':')}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
    return [paths.FF, "-y", "-v", "error", *src, "-vf", vf if "-f" in src and "rawvideo" in src else f"fps={FPS},{vf}",
            "-frames:v", str(n), "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "17" if FPS == 30 else "20",
            "-threads", "3", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out]

def static(C, i, first, n, out, tmp):
    """Màn thử: chỉ vẽ khi hình đổi, ffmpeg tự giữ ảnh đủ thời lượng."""
    runs, last = [], None
    for k in range(first, first + n):
        _, sh, sub, ringk = state(C, k, i)
        key = (sub, ringk, round(word_alpha(k / FPS, sh), 3))
        if key != last:
            p = f"{tmp}/{C.name}_{i}_{len(runs):04d}.png"; frame(C, k, i).save(p, compress_level=1)
            runs.append([p, 0]); last = key
        runs[-1][1] += 1
    lst = f"{tmp}/{C.name}_{i}.txt"
    with open(lst, "w") as f:
        for p, c in runs: f.write(f"file '{p}'\nduration {c / FPS:.6f}\n")
        f.write(f"file '{runs[-1][0]}'\n")
    cmd = encoder(["-f", "concat", "-safe", "0", "-i", lst], out, n)
    cmd[cmd.index("-crf") + 1] = "8"                  # màn thử đứng yên: nét ngay từ khung đầu, không "thở" khi nén
    subprocess.run(cmd, check=True)
    for p, _ in runs: os.remove(p)
    os.remove(lst)

def piped(C, i, first, n, out):
    src = ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    p = subprocess.Popen(encoder(src, out, n), stdin=subprocess.PIPE)
    for k in range(first, first + n): p.stdin.write(frame(C, k, i).tobytes())
    p.stdin.close(); assert p.wait() == 0

def main():
    global OUT_SIZE, FPS, ANIM_SIZE
    OUT_SIZE, FPS = sys.argv[1], int(sys.argv[2]); ANIM_SIZE = OUT_SIZE
    seg = os.path.join(paths.SEG, f"{OUT_SIZE}_{FPS}"); os.makedirs(seg, exist_ok=True)
    files = []
    for name in paths.CHAPTERS:
        C = timeline.Chapter(name)
        for i, sh in enumerate(C.shots):
            out = f"{seg}/{name}_{i}.mp4"; files.append(out)
            if sys.argv[3:] and name not in sys.argv[3:]: continue
            first, n = timeline.frames(sh, FPS)
            if sh["kind"] == "screen": static(C, i, first, n, out, seg)
            else: piped(C, i, first, n, out)
            print(name, i, sh.get("anim", sh.get("screen", sh["kind"])), n, "khung", flush=True)
    with open(f"{seg}/list.txt", "w") as f: f.writelines(f"file '{p}'\n" for p in files)

if __name__ == "__main__": main()
