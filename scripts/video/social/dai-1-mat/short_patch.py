#!/usr/bin/env python3
"""Chỉ dựng lại đoạn màn thử của short.mp4 rồi nối (đoạn khác chép nguyên, tiếng chép nguyên).
Hai mép màn thử là khung khoá sẵn có.  python short_patch.py [--xem giây...]"""
import os, subprocess, sys, shutil
import paths, short, short_plan

def run(*a): subprocess.run([paths.FF, "-y", "-v", "error", "-threads", "3", *a], check=True)

def main():
    plan = short_plan.build(); total = plan[4]; a, b = plan[2]["test"]
    if sys.argv[1:2] == ["--xem"]:
        for t in sys.argv[2:]: short.frame(int(round(float(t) * 30)), plan).save(f"{short.ROOT}/xem-{t}.png")
        return
    d = os.path.join(short.ROOT, "noi"); os.makedirs(d, exist_ok=True)
    old = os.path.join(paths.OUT, "short.mp4"); n0, n1 = int(round(a * 30)), int(round(b * 30))
    run("-i", old, "-map", "0:v", "-c", "copy", "-f", "segment", "-segment_frames", f"{n0},{n1}",
        "-reset_timestamps", "1", f"{d}/s%d.mp4")
    vf = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
    p = subprocess.Popen([paths.FF, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920",
                          "-r", "30", "-i", "-", "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                          "-threads", "3", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                          f"{d}/test.mp4"], stdin=subprocess.PIPE)
    for k in range(n0, n1): p.stdin.write(short.frame(k, plan).tobytes())
    p.stdin.close(); assert p.wait() == 0
    with open(f"{d}/list.txt", "w") as f: f.writelines(f"file '{d}/{x}.mp4'\n" for x in ("s0", "test", "s2"))
    run("-f", "concat", "-safe", "0", "-i", f"{d}/list.txt", "-i", old, "-map", "0:v", "-map", "1:a", "-c", "copy",
        "-movflags", "+faststart", f"{d}/short.mp4")
    os.replace(f"{d}/short.mp4", old); shutil.rmtree(d)
    print("short: dựng lại khung", n0, "-", n1, "/", int(round(total * 30)))

if __name__ == "__main__": main()
