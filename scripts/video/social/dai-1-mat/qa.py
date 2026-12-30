#!/usr/bin/env python3
"""Kiểm một mp4 đã xuất, từng phần một.  <venv asr>/bin/python qa.py <giai-ma|dai|den|nhay|asr> <video.mp4|short.mp4>"""
import difflib, json, os, re, subprocess, sys
import numpy as np
import paths, timeline
os.environ["HF_HUB_OFFLINE"] = "1"

def ff(*args):
    return subprocess.run([paths.FF, "-hide_banner", "-threads", "3", *args], capture_output=True, text=True).stderr

def plan(short):
    """-> (các giây cắt theo lịch, lời phải nghe được, các đoạn hình được phép đứng yên)."""
    if short:
        import short_plan
        clips, subs, parts, sil, total = short_plan.build()
        return [a for a, b in parts.values()][1:], " ".join(s for a, b, s in subs), [parts["test"], parts["fill"]]
    cuts, text, still, base = [], [], [], 0.0
    for n in paths.CHAPTERS:
        C = timeline.Chapter(n)
        for s in C.shots:
            cuts.append(base + s["t0"])
            if s["kind"] in ("screen", "film", "fill", "window", "sky"): still.append((base + s["t0"], base + s["t1"]))
        text += [c["text"] for c in C.chunks]; base += C.dur
    return cuts, " ".join(text), still

def main():
    what, name = sys.argv[1], sys.argv[2]
    mp4 = os.path.join(paths.OUT, name); short = name.startswith("short")
    cuts, text, still = plan(short)
    if what == "giai-ma":
        err = subprocess.run([paths.FF, "-v", "error", "-threads", "3", "-i", mp4, "-f", "null", "-"], capture_output=True, text=True)
        print(name, "giải mã: mã", err.returncode, "lỗi:", err.stderr.strip()[:500] or "không")
    elif what == "dai":
        v = int(re.findall(r"frame=\s*(\d+)", ff("-i", mp4, "-map", "0:v", "-f", "null", "-"))[-1])
        a = subprocess.run([paths.FF, "-v", "error", "-i", mp4, "-map", "0:a", "-f", "s16le", "-ac", "1", "-ar", "48000", "-"],
                           capture_output=True).stdout
        info = ff("-i", mp4, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-")
        tail = info[info.rindex("Summary:"):].split()
        head = [l.strip() for l in info.split("\n") if "Stream #0" in l][:2]
        print(name, f"hình {v} khung = {v / 30:.3f} s; tiếng {len(a) / 96000:.3f} s;",
              "LUFS", tail[tail.index("I:") + 1], "đỉnh", tail[tail.index("Peak:") + 1], "dBTP;",
              f"{os.path.getsize(mp4) / 1e6:.1f} MB")
        for l in head: print("  ", l)
    elif what == "den":
        out = ff("-i", mp4, "-an", "-vf", "blackdetect=d=0.05:pic_th=0.999:pix_th=0.03", "-f", "null", "-")
        print(name, "khung đen:", re.findall(r"black_start:[\d.]+ black_end:[\d.]+", out) or "không")
        out = ff("-i", mp4, "-an", "-vf", "scale=480:-2,freezedetect=n=-62dB:d=0.5", "-f", "null", "-")
        a = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", out)]
        b = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", out)]
        bad = [(x, y) for x, y in zip(a, b + [1e9]) if not any(s - .3 <= x and y <= e + .3 for s, e in still)]
        print("đứng hình:", len(a), "đoạn; ngoài màn tĩnh:", bad or "không")
    elif what == "nhay":
        out = ff("-i", mp4, "-an", "-vf", "scale=320:-2,select='gt(scene,0.12)',showinfo", "-f", "null", "-")
        at = [float(x) for x in re.findall(r"pts_time:([\d.]+)", out)]
        odd = [t for t in at if not any(abs(t - c) < .5 for c in cuts)]
        print(name, "chỗ đổi mạnh:", len(at), "; ngoài chỗ cắt:", [round(t, 2) for t in odd] or "không")
    elif what == "asr":
        import torch
        from transformers import pipeline
        torch.set_num_threads(2)
        raw = subprocess.run([paths.FF, "-v", "error", "-i", mp4, "-map", "0:a", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                             capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32)
        p = pipeline("automatic-speech-recognition", model="openai/whisper-base.en")
        # cắt tại chỗ lặng quanh mỗi 25 s để whisper không lặp câu
        cut, k = [0], 25 * 16000
        while k < len(a):
            win = a[k - 8 * 16000:k]; e = np.convolve(win ** 2, np.ones(3200) / 3200, "same")
            cut.append(k - 8 * 16000 + int(e.argmin())); k = cut[-1] + 25 * 16000
        cut.append(len(a))
        heard = " ".join(p({"raw": a[x:y].copy(), "sampling_rate": 16000})["text"] for x, y in zip(cut, cut[1:]))
        num = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "10": "ten"}
        norm = lambda s: [num.get(w, w) for w in re.findall(r"[a-z']+|\d+", s.lower().replace("’", "'"))]
        want, got = norm(text), norm(heard)
        sm = difflib.SequenceMatcher(None, want, got, autojunk=False)
        diff = [(" ".join(want[i:j]), " ".join(got[k:l])) for op, i, j, k, l in sm.get_opcodes() if op != "equal"]
        print(name, "asr:", len(want), "từ, khớp", sum(b.size for b in sm.get_matching_blocks()), "; lệch:", diff or "không")

if __name__ == "__main__": main()
