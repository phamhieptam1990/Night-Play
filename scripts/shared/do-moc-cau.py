#!/usr/bin/env python3
"""Đo mốc thời gian từng câu trong mp3 lời kể cũ bằng khoảng lặng, ghi manifest.json cạnh mp3.

  tts-server/.venv/bin/python scripts/shared/do-moc-cau.py <trang> [vi|en …] [--dry] [--ids a,b]
  <trang> = dai-duong | titanic | rung-xanh | bau-troi | long-dat

Đọc landing/<trang>/data/narration-<lang>.json; ghi landing/<trang>/audio/<lang>/manifest.json
{id: {d, m: [[đầu, cuối] mỗi câu], p: [[giữa khoảng lặng trong câu] mỗi câu]}} — cùng dạng giọng mới (audio/ke/).
Tách câu dùng chung giong_text.sentences (phụ đề: engine/cine/kp-cine-subs.js làm y hệt).
Chọn N-1 khoảng lặng làm ranh câu sao cho độ dài mỗi đoạn khớp số âm tiết của câu. Clip không chắc thì KHÔNG ghi, in ra để xem tay.
"""
import json, math, os, re, sys
import numpy as np
import soundfile as sf
from giong_text import sentences

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HOP, MIN_GAP = 0.01, 0.07
# Clip đã soát tay (số liệu khoảng lặng khớp dấu phẩy và độ dài câu): ghi phương án tốt nhất dù điểm sít với phương án kế
CHECKED = {("dai-duong", "en", "sp-ca-he-ocellaris")}


def silences(path):
    a, sr = sf.read(path)
    a = a if a.ndim == 1 else a.mean(1)
    w = int(sr * HOP)
    db = np.array([20 * math.log10(float(np.sqrt(np.mean(a[i:i + w] ** 2))) + 1e-9) for i in range(0, len(a) - w + 1, w)])
    quiet = db < np.percentile(db, 95) - 35
    runs, i = [], 0
    while i < len(quiet):
        if not quiet[i]:
            i += 1
            continue
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        runs.append((i * HOP, j * HOP))
        i = j
    dur = len(a) / sr
    start = runs[0][1] if runs and runs[0][0] < 0.02 else 0.0
    end = runs[-1][0] if runs and runs[-1][1] > dur - 0.05 else dur
    return dur, start, end, [(s, e) for s, e in runs if s > start and e < end and e - s >= MIN_GAP]


def weight(s, lang):  # ước lượng số âm tiết
    if lang == "vi":
        return max(1, len(re.findall(r"\w+", s)))
    n = 0
    for word in re.findall(r"[A-Za-z]+|\d+", s):
        v = len(re.findall(r"[aeiouy]+", word.lower()))
        if v > 1 and word.lower().endswith("e") and not word.lower().endswith(("le", "ee")):
            v -= 1
        n += max(1, v)
    return max(1, n)


def solve(start, end, gaps, ws):
    """Trả về [(chi phí, ranh)] tốt nhất rồi các phương án khác (ranh = chỉ số khoảng lặng)."""
    n, total = len(ws), sum(ws)
    speech = (end - start) - sum(e - s for s, e in gaps)
    rate = speech / total

    def cost(a, b, k):  # câu k nằm giữa khoảng lặng a và b (-1 = đầu clip, len = cuối)
        s = start if a < 0 else gaps[a][1]
        e = end if b >= len(gaps) else gaps[b][0]
        dur = (e - s) - sum(y - x for x, y in gaps[a + 1:b])
        if dur <= 0.1:
            return 1e9
        c = (math.log(dur / (ws[k] * rate))) ** 2 * ws[k] / total * n
        if b < len(gaps):  # thích ranh có khoảng lặng rõ
            c -= 0.05 * min(0.4, gaps[b][1] - gaps[b][0])
        return c

    best = {-1: [(0.0, [])]}  # ranh cuối -> vài phương án rẻ nhất
    for k in range(n - 1):
        nxt = {}
        for b in range(len(gaps)):
            found = [(c + cost(a, b, k), path + [b]) for a, lst in best.items() if a < b for c, path in lst]
            if found:
                nxt[b] = sorted(found)[:3]
        best = nxt
    return sorted((c + cost(a, len(gaps), n - 1), path) for a, lst in best.items() for c, path in lst)


def measure(path, text, lang, checked=False):
    """-> (mục manifest hoặc None, lý do)"""
    ss = sentences(text)
    dur, start, end, gaps = silences(path)
    if len(gaps) < len(ss) - 1:
        return None, "thiếu khoảng lặng: %d cho %d câu" % (len(gaps), len(ss))
    ws = [weight(s, lang) for s in ss]
    sols = solve(start, end, gaps, ws)
    if not sols:
        return None, "không có phương án"
    cost, cut = sols[0]
    edges = [start] + [x for i in cut for x in gaps[i]] + [end]
    marks = [[round(edges[2 * k], 2), round(edges[2 * k + 1], 2)] for k in range(len(ss))]
    speech = (end - start) - sum(e - s for s, e in gaps)
    rate = speech / sum(ws)
    worst = 1.0
    for (a, b), w in zip(marks, ws):
        d = (b - a) - sum(e - s for s, e in gaps if s > a and e < b)
        r = d / (w * rate)
        worst = max(worst, r, 1 / r)
    # phương án thứ hai có ranh khác hẳn mà gần bằng điểm = không chắc
    rival = next((c for c, p in sols[1:] if any(abs(gaps[i][1] - gaps[j][1]) > 0.3 for i, j in zip(p, cut))), None)
    margin = 9 if rival is None else rival - cost
    why = "lệch nhịp x%.2f, hơn phương án kế %.3f" % (worst, margin)
    if not checked and len(ss) > 1 and (worst > 1.45 or margin < 0.015 or (worst > 1.28 and margin < 0.06)):
        return None, why + " ; ranh dự đoán " + str([m[0] for m in marks])
    inner = [[round((s + e) / 2, 2) for s, e in gaps if s > a and e < b] for a, b in marks]
    return {"d": round(dur, 2), "m": marks, "p": inner}, why


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ids = sys.argv[sys.argv.index("--ids") + 1].split(",") if "--ids" in sys.argv else None
    if ids:
        args.remove(",".join(ids))
    site, langs = args[0], args[1:] or ["vi", "en"]
    base = os.path.join(ROOT, "landing", site)
    for lang in langs:
        items = json.load(open(os.path.join(base, "data", "narration-%s.json" % lang)))["items"]
        out = os.path.join(base, "audio", lang, "manifest.json")
        man = json.load(open(out)) if os.path.exists(out) else {}
        unsure = 0
        for it in items:
            if ids and it["id"] not in ids:
                continue
            path = os.path.join(base, it["file"])
            if not os.path.exists(path):
                continue
            entry, why = measure(path, it["text"], lang, (site, lang, it["id"]) in CHECKED)
            prev = man.get(it["id"])
            if not entry and prev and prev.get("ref") and abs(sf.info(path).duration - prev["d"]) < 0.02:
                entry = prev   # mốc đã xác định bằng do-moc-ref.py cho đúng tệp này
            if entry:
                man[it["id"]] = entry
            else:
                unsure += 1
                man.pop(it["id"], None)
                print("XEM TAY", lang, it["id"], why)
        print("%s %s: %d clip có mốc, %d cần xem tay" % (site, lang, len(man), unsure))
        if "--dry" not in sys.argv:
            with open(out, "w") as f:
                json.dump(man, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
