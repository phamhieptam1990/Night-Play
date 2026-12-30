"""Kết xuất hoạt hình 3D theo lịch hình. Blender -b --python anim.py -- <WxH> <fps> <samples> [tên cảnh...]
-> anim/<WxH>_<fps>/<chương>_<số cảnh>/00000.png + pts.json. Khung đã có thì bỏ qua (chạy tiếp được)."""
import bpy, sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import paths, timeline, scenes, render

def shots(fps):
    for ch in paths.CHAPTERS:
        C = timeline.Chapter(ch)
        for i, sh in enumerate(C.shots):
            if "anim" in sh: yield f"{ch}_{i}", sh, timeline.frames(sh, fps)

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    (w, h), fps, samples, only = map(int, a[0].split("x")), int(a[1]), int(a[2]), a[3:]
    root = os.path.join(paths.ANIM, f"{a[0]}_{fps}")
    for key, sh, (first, n) in shots(fps):
        if only and sh["anim"] not in only and key not in only: continue
        out = os.path.join(root, key); os.makedirs(out, exist_ok=True)
        if os.path.exists(os.path.join(out, "pts.json")) and all(os.path.exists(f"{out}/{j:05d}.png") for j in range(n)):
            continue
        render.setup(w, h, samples)
        upd = scenes.SCENES[sh["anim"]][0](); dur = sh["t1"] - sh["t0"]; pts = []; t0 = time.time(); done = 0
        for j in range(n):
            pts.append(render.project(upd(max(0.0, (first + j) / fps - sh["t0"]), dur)))
            f = f"{out}/{j:05d}.png"
            if os.path.exists(f): continue
            render.shoot(f"{out}/tmp.png"); os.replace(f"{out}/tmp.png", f); done += 1
        json.dump(pts, open(os.path.join(out, "pts.json"), "w"))
        print(f"ANIM {key} {sh['anim']} {n} khung, {done} mới, {(time.time() - t0) / max(1, done):.2f} s/khung", flush=True)

if __name__ == "__main__": main()
