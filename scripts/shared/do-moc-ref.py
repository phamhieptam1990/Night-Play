#!/usr/bin/env python3
"""Mốc câu cho clip giọng cũ mà do-moc-cau.py không chắc ("XEM TAY"): lấy tỉ lệ độ dài các câu từ manifest giọng ke (cùng chữ, mốc chính xác),
rồi đặt mỗi ranh vào khoảng lặng gần vị trí dự đoán nhất (ưu tiên khoảng dài); không có khoảng nào gần thì giữ vị trí dự đoán.
KHÔNG sửa mp3; chỉ ghi manifest (đánh dấu "ref":1, do-moc-cau.py giữ lại). Chạy sau gen-giong-ke.py và do-moc-cau.py:
  tts-server/.venv/bin/python scripts/shared/do-moc-ref.py <trang…> [--redo]"""
import importlib.util, json, os, sys
from giong_text import sentences

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("moc", os.path.join(HERE, "do-moc-cau.py"))
moc = importlib.util.module_from_spec(spec); spec.loader.exec_module(moc)


def fit(path, ws):
    moc.MIN_GAP = 0.03
    dur, start, end, gaps = moc.silences(path)
    marks, prev, acc = [], start, 0
    for i in range(len(ws) - 1):
        acc += ws[i]
        at = start + (end - start) * acc / sum(ws)
        near = [(abs(e - at) - 2 * min(0.4, e - s), s, e) for s, e in gaps if s > prev + 0.4 and abs(e - at) < 0.8]
        _, s, e = min(near) if near else (0, at, at)
        marks.append([round(prev, 2), round(s, 2)])
        prev = e
    marks.append([round(prev, 2), round(end, 2)])
    return dur, marks, gaps


def main():
    redo = "--redo" in sys.argv
    for site in [a for a in sys.argv[1:] if not a.startswith("--")]:
        base = os.path.join(moc.ROOT, "landing", site)
        for lang in ["vi", "en"]:
            items = json.load(open(os.path.join(base, "data", "narration-%s.json" % lang)))["items"]
            out = os.path.join(base, "audio", lang, "manifest.json")
            man = json.load(open(out))
            ke = json.load(open(os.path.join(base, "audio", "ke", lang, "manifest.json")))
            for it in items:
                cid = it["id"]
                if cid in man and not (redo and man[cid].get("ref")):
                    continue
                ss = sentences(it["text"])
                k = ke.get(cid)
                ws = [b - a for a, b in k["m"]] if k and len(k["m"]) == len(ss) else [len(s) for s in ss]
                dur, marks, gaps = fit(os.path.join(base, it["file"]), ws)
                inner = [[round((s + e) / 2, 2) for s, e in gaps if s > a and e < b and e - s >= 0.07] for a, b in marks]
                man[cid] = {"d": round(dur, 2), "m": marks, "p": inner, "ref": 1}
                print(site, lang, cid, flush=True)
            with open(out, "w") as f:
                json.dump(man, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
