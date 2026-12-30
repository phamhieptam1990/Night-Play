"""Lịch video dọc: chỉ cắt ghép nguyên câu đã thu. Mỗi mục: (chương, câu đầu, câu cuối, phần hình) hoặc khoảng im."""
import json, os
import paths

PLAN = [("open", "Right now, there is a hole", "in what you see.", "eye"), 0.45,
        ("t1", "Close your right eye.", None, "test"), 0.3,
        ("t1", "With your left eye,", "stare at the cross.", "test"), 0.3,
        ("t1", "Now move closer, slowly.", None, "test"), 0.3,
        ("t1", "Keep staring at the cross.", None, "test"), ("sil", 4.0),
        ("t1", "Somewhere along the way,", "the dot is gone.", "test"), 0.9,
        ("t1", "And right here", "leaves for your brain.", "disc"), 0.3,
        ("t1", "This spot has", "no light sensors.", "disc"), 0.3,
        ("t1", "None.", None, "disc"), 0.45,
        ("t1", "Your brain filled it in,", "using whatever was around it.", "fill"), 0.4,
        ("t1", "Part of what you're seeing", "right now is a guess.", "fill"), 0.8]

def build():
    """-> (đoạn tiếng [(giây đặt, chương, từ, đến)], phụ đề [(a, b, chữ)], phần hình {tên: (a, b)}, im (a, b), tổng)."""
    t, clips, subs, parts, sil = 0.25, [], [], {}, None
    for item in PLAN:
        if isinstance(item, float): t += item; continue
        if item[0] == "sil": sil = (t + .25, t + item[1]); t += item[1]; continue
        ch, first, last, part = item
        C = json.load(open(os.path.join(paths.VOICE, ch + ".json")))["chunks"]
        i = next(k for k, c in enumerate(C) if c["text"] == first)
        j = i if last is None else next(k for k in range(i, len(C)) if C[k]["text"] == last)
        a, b = max(0.0, C[i]["start"] - .03), C[j]["end"] + .10
        clips.append((t, ch, a, b))
        for c in C[i:j + 1]: subs.append([t + c.get("sub", c["start"]) - a, t + c["end"] - a + .2, c["text"]])
        lo, hi = parts.get(part, (t, t)); parts[part] = (min(lo, t), t + b - a)
        t += b - a
    for x, y in zip(subs, subs[1:]): x[1] = min(x[1], y[0])
    total = round(t * 30) / 30
    names = list(parts); edges = [0.0] + [parts[n][0] - .2 for n in names[1:]] + [total]
    edges = [round(e * 30) / 30 for e in edges]
    return clips, subs, {n: (edges[k], edges[k + 1]) for k, n in enumerate(names)}, sil, total
