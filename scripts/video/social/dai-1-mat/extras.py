#!/usr/bin/env python3
"""phu-de.srt (đúng phụ đề đã in trong hình, lấy theo từng khung) + moc-chuong.txt (giây bắt đầu mỗi chương)."""
import os
import paths, timeline

FPS = 30
TITLES = {"open": "A hole in what you see", "t1": "Test 1: The blind spot", "t2": "Test 2: The tiny sharp window",
          "t3": "Test 3: The missing moments", "t4": "Test 4: A color that isn't there",
          "t5": "Test 5: Your own blood cells", "end": "Your brain makes the movie"}

def stamp(n):
    ms = round(n * 1000 / FPS)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

def main():
    cues, marks, base = [], [], 0
    for name in paths.CHAPTERS:
        C = timeline.Chapter(name)
        total = sum(timeline.frames(s, FPS)[1] for s in C.shots)
        marks.append((base, name))
        cur, start = None, 0
        for k in range(total + 1):
            s = C.sub(k / FPS) if k < total else None
            if s != cur:
                if cur: cues.append((base + start, base + k, cur))
                cur, start = s, k
        base += total
    with open(os.path.join(paths.OUT, "phu-de.srt"), "w") as f:
        for i, (a, b, s) in enumerate(cues, 1): f.write(f"{i}\n{stamp(a)} --> {stamp(b)}\n{s}\n\n")
    with open(os.path.join(paths.OUT, "moc-chuong.txt"), "w") as f:
        for n, name in marks:
            t = int(n / FPS)
            f.write(f"{t // 60}:{t % 60:02d} {TITLES[name]}   ({n / FPS:.2f} s)\n")
    print("srt", len(cues), "cụm; chương", len(marks), "; tổng", base / FPS, "s")

if __name__ == "__main__": main()
