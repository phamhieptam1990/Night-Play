#!/usr/bin/env python3
"""Dựng bản nét theo từng cảnh: khung 3D -> đoạn mp4 -> đếm khung, lấy ảnh xem -> xoá PNG. Chạy lại được:
cảnh có đoạn mp4 đúng mã (băm) thì bỏ qua.  python build.py [--dem] [tên cảnh...]   (vd open_0)"""
import ast, hashlib, json, os, re, shutil, subprocess, sys, time
from PIL import Image
import paths, timeline, video

SIZE, FPS, SAMPLES = "1920x1080", 30, 32
SEG = os.path.join(paths.SEG, f"{SIZE}_{FPS}")
XEM = os.path.join(paths.WORK, "xem")
BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender"
MIN_FREE, MAX_WORK = 8e9, 3e9

COMMON = ["bl.py", "paths.py", "video.py:frame,state,base,encoder,moving3d,smooth,words,label,static,piped",
          "screens.py:badge,ring,subtitle,fill,aa,circle", "anim.py", "render.py"]
C3D = ["comp.py", "scenes.py:smooth,lerp,aim,Group,mats_of"]
EYE = ["eye.py", "fundus.py", "scenes.py:whole_eye,black_pupil"]
HAND = ["hand.py", "scenes.py:thumb", "screens.py:thumb_wall"]
DEPS = {"a": EYE + ["humans.py", "scenes.py:face", "video.py:hole"], "b": EYE + ["scenes.py:cut"],
        "c": ["fundus.py", "scenes.py:inside"], "d": HAND, "e": ["cellsx.py", "scenes.py:fovea"],
        "f": ["humans.py", "figures.py", "eye.py", "scenes.py:mirror"], "g": ["cellsx.py", "scenes.py:cones"],
        "h": ["cellsx.py", "scenes.py:vessel"], "i": EYE + ["scenes.py:eye_alone"], "dive": EYE + ["scenes.py:dive"],
        "recap": EYE + HAND + ["scenes.py:eye_alone", "video.py:recap,thumbs", "screens.py:blind,heart_screen,filmstrip,cell"],
        "screen": ["screens.py:blind,star_screen,heart_screen,gray_screen,dot_ring,heart_points", "video.py:screen,word_alpha"],
        "fill": ["fill.py", "screens.py:blind"], "window": ["screens.py:pages,window"], "film": ["screens.py:cell,filmstrip"],
        "sky": ["screens.py:sky_base,sprite,sky_dots"]}

def source(spec):
    name, _, funcs = spec.partition(":")
    text = open(os.path.join(paths.HERE, name)).read()
    if not funcs: return text
    want = funcs.split(",")
    return "".join(ast.get_source_segment(text, n) for n in ast.parse(text).body if getattr(n, "name", None) in want)

def digest(C, sh, first, n):
    name = sh.get("anim", sh["kind"]).rstrip("23")
    h = hashlib.sha1()
    for spec in COMMON + (C3D if "anim" in sh else []) + DEPS[name]: h.update(source(spec).encode())
    h.update(json.dumps([sh, first, n, C.chunks, C.sils], sort_keys=True, default=str).encode())
    return h.hexdigest()

def du(path):
    return sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(path) for f in fs)

def guard():
    free = shutil.disk_usage(paths.WORK).free
    if free < MIN_FREE: sys.exit(f"DỪNG: đĩa còn {free / 1e9:.1f} GB")
    if du(paths.WORK) > MAX_WORK: sys.exit(f"DỪNG: trung gian {du(paths.WORK) / 1e9:.2f} GB")

STATE = os.path.join(paths.HERE, "../../../../docs/STATE-VIDEO-DAI-1.md")

def note(msg):
    """Ghi tiến độ từng cảnh vào STATE."""
    with open(STATE, "a") as f: f.write(f"- {time.strftime('%H:%M')} nét: {msg}\n")

def count(mp4):
    r = subprocess.run([paths.FF, "-hide_banner", "-threads", "2", "-i", mp4, "-map", "0:v", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    return int(re.findall(r"frame=\s*(\d+)", r.stderr)[-1])

def look(mp4, key, n):
    """3 khung (đầu, giữa, cuối) ghép ngang để nhìn."""
    strip = Image.new("RGB", (1920, 360))
    for i, k in enumerate((min(6, n - 1), n // 2, max(0, n - 7))):
        r = subprocess.run([paths.FF, "-v", "error", "-ss", f"{k / FPS:.3f}", "-i", mp4, "-frames:v", "1", "-vf",
                            "scale=640:360:in_color_matrix=bt709:in_range=tv,format=rgb24", "-f", "rawvideo", "-"],
                           capture_output=True, check=True)
        strip.paste(Image.frombuffer("RGB", (640, 360), r.stdout), (i * 640, 0))
    strip.save(os.path.join(XEM, key + ".jpg"), quality=90)

def render(key, stamp):
    root = os.path.join(paths.ANIM, f"{SIZE}_{FPS}", key); tag = os.path.join(root, "hash")
    if os.path.isdir(root) and (not os.path.exists(tag) or open(tag).read() != stamp): shutil.rmtree(root)
    os.makedirs(root, exist_ok=True); open(tag, "w").write(stamp)
    log = os.path.join(paths.WORK, "anim-net.log")
    with open(log, "a") as f:
        r = subprocess.run([BLENDER, "--background", "--factory-startup", "--disable-autoexec", "--python-exit-code", "1",
                            "--python", os.path.join(paths.HERE, "anim.py"), "--", SIZE, str(FPS), str(SAMPLES), key],
                           stdout=f, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL)
    if r.returncode: sys.exit(f"LỖI hoạt hình {key}, xem {log}")
    return root

def main():
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    os.makedirs(SEG, exist_ok=True); os.makedirs(XEM, exist_ok=True)
    video.OUT_SIZE, video.FPS, video.ANIM_SIZE = SIZE, FPS, SIZE
    files = []
    for name in paths.CHAPTERS:
        C = timeline.Chapter(name)
        for i, sh in enumerate(C.shots):
            key = f"{name}_{i}"; out = f"{SEG}/{key}.mp4"; files.append(out)
            if only and key not in only: continue
            first, n = timeline.frames(sh, FPS); stamp = digest(C, sh, first, n)
            tag = f"{SEG}/{key}.hash"
            if os.path.exists(out) and os.path.exists(tag) and open(tag).read() == stamp: continue
            if "--dem" in sys.argv: print("cần dựng", key, n); continue
            guard(); t = time.time()
            root = render(key, stamp) if "anim" in sh else None
            tmp = f"{SEG}/{key}.part.mp4"
            if sh["kind"] == "screen": video.static(C, i, first, n, tmp, SEG)
            else: video.piped(C, i, first, n, tmp)
            got = count(tmp)
            if got != n: sys.exit(f"LỖI {key}: {got} khung, cần {n}")
            os.replace(tmp, out); open(tag, "w").write(stamp); look(out, key, n)
            used = du(paths.WORK) / 1e9
            if root: shutil.rmtree(root)
            msg = f"xong {key} {n} khung, {time.time() - t:.0f} s, trung gian lúc đỉnh {used:.2f} GB"
            print(msg, flush=True); note(msg)
    with open(f"{SEG}/list.txt", "w") as f: f.writelines(f"file '{p}'\n" for p in files)

if __name__ == "__main__": main()
