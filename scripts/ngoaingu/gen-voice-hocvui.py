#!/usr/bin/env python3
"""Mẫu nghe duyệt giọng Học Vui: các giọng Kokoro đã duyệt đọc CÂU THẬT của Học Vui (espeak-ng, nguyên câu, mp3 96 kbps, độ to theo RMS).
Thêm một dòng "af_bella (bản đang dùng)" = cách sinh cũ (server tách đoạn, 32 kbps) để so. Chạy: tts-server/.venv/bin/python scripts/ngoaingu/gen-voice-hocvui.py
Ra: landing/ngoaingu/review/voices-hocvui/ (manifest.json + mp3). Cần tts-server chạy (cho dòng "bản đang dùng")."""
import os, io, json, urllib.request, numpy as np, soundfile as sf, lameenc
from kokoro_onnx import Kokoro
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "landing", "ngoaingu", "review", "voices-hocvui"); os.makedirs(OUT, exist_ok=True)
D = os.path.expanduser("~/Downloads"); K = Kokoro(D + "/kokoro-v1.0.onnx", D + "/voices-v1.0.bin")
T = {"en": "Carrot is lost in the forest! Help them find the way home in 5 steps.", "en2": "Great job! Which colour is the apple, red or yellow?", "en3": "yellow", "en4": "Oh no, that sounds really tough. A bad boss can make every day feel heavy. Do you want to talk it through?"}
LABEL = {"en": "Câu truyện", "en2": "Câu hỏi", "en3": "Từ đơn", "en4": "Câu đồng cảm (như bản đã duyệt)"}
GOOD = [("af_bella", "Nữ", "Mỹ"), ("af_heart", "Nữ", "Mỹ"), ("af_sarah", "Nữ", "Mỹ"), ("bf_alice", "Nữ", "Anh"), ("am_adam", "Nam", "Mỹ"), ("am_fenrir", "Nam", "Mỹ"), ("am_liam", "Nam", "Mỹ")]
def tidy(a, sr):
    m = np.abs(a) > 0.01 * np.abs(a).max(); i, j = m.argmax(), len(m) - m[::-1].argmax(); pad = int(sr * .06); a = a[max(0, i - pad):j + pad]
    return np.clip(a * (0.12 / max(1e-6, np.sqrt((a ** 2).mean()))), -0.95, 0.95)
def mp3(a, sr, br):
    e = lameenc.Encoder(); e.set_bit_rate(br); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())
def save(fn, a, sr, br, vid, clips, tag):
    open(os.path.join(OUT, fn), "wb").write(mp3(a, sr, br)); clips[tag] = {"file": fn, "sec": round(len(a) / sr, 2), "synth": 0}
voices = []
for name, g, rg in GOOD:
    v = {"id": name.replace("_", "-"), "name": name + " (mới: nguyên câu, 96 kbps)", "gender": g, "region": rg, "style": "Cách sinh mới", "star": False, "clips": {}}
    for tag, t in T.items():
        a, sr = K.create(t, voice=name, speed=1.0, lang="en-gb" if name[0] == "b" else "en-us")
        save(f"{v['id']}-{tag}.mp3", tidy(a, sr), sr, 96, v["id"], v["clips"], tag)
    voices.append(v)
old = {"id": "af-bella-cu", "name": "af_bella (bản ĐANG DÙNG: tách đoạn, 32 kbps)", "gender": "Nữ", "region": "Mỹ", "style": "Cách sinh cũ", "star": False, "clips": {}}
for tag, t in T.items():
    d = urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/tts.wav", json.dumps({"text": t, "lang": "en", "voice": "af_bella"}).encode(), {"content-type": "application/json"}), timeout=120).read()
    a, sr = sf.read(io.BytesIO(d), dtype="float32"); a = a * (0.708 / np.abs(a).max()); save(f"af-bella-cu-{tag}.mp3", a, sr, 32, old["id"], old["clips"], tag)
voices.insert(0, old)
json.dump({"title": "Nghe thử giọng Học Vui (câu thật)", "note": "Các giọng đã duyệt, đọc câu thật của Học Vui bằng cách sinh MỚI (đọc nguyên câu, nén 96 kbps, độ to đều). Dòng đầu là bản ĐANG DÙNG (cách cũ) để so. Chọn Ổn / Tạm / Không rồi bấm Sao chép kết quả.",
           "regionLabel": "Giọng", "en": T["en"], "clipLabels": LABEL, "voices": voices}, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("xong", len(voices), "giọng →", OUT)
