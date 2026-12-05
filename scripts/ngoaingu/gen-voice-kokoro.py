#!/usr/bin/env python3
"""Tạo mẫu giọng KOKORO (tiếng Anh) cho trang duyệt /ngoaingu/review/voice.html?set=kokoro.

Cách chạy (mô hình ~340 MB, tải một lần):
  python3 -m venv venv && ./venv/bin/pip install kokoro-onnx soundfile
  # tải 2 tệp mô hình (kho chính thức của dự án kokoro-onnx, Apache-2.0):
  #   https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0  ->  kokoro-v1.0.onnx  và  voices-v1.0.bin
  ./venv/bin/python scripts/ngoaingu/gen-voice-kokoro.py <thư mục chứa 2 tệp mô hình>
Ra: landing/ngoaingu/review/voices-kokoro/*.wav + manifest.json (thư mục này nằm trong .gitignore, chỉ nghe được ở máy local).

Lưu ý giấy phép: mô hình Kokoro-82M là Apache-2.0, nhưng kokoro-onnx dùng espeak-ng để đổi chữ → âm vị (espeak-ng là GPL-3). Chạy làm dịch vụ cho người dùng
thì phải xem xét kỹ phần này (hoặc dùng bộ đổi âm vị khác) trước khi dùng thương mại.
"""
import json, os, sys, time

import soundfile as sf

# Vá lỗi gói phonemizer-fork/kokoro-onnx: (1) đường dẫn đưa cho ctypes là Path/str thay vì bytes; (2) espeak_Initialize cần thư mục CHA của "espeak-ng-data",
# trong khi gói truyền chính thư mục "espeak-ng-data" → lõi bỏ qua và dùng đường dẫn cứng lúc biên dịch ("/Users/runner/work/.../phontab: No such file") rồi thoát.
import phonemizer.backend.espeak.api as _api
_orig_init = _api.EspeakAPI.__init__
def _init(self, library, data_path=None, *a, **kw):
    if data_path is not None and not isinstance(data_path, bytes):
        d = str(data_path)
        if os.path.basename(d.rstrip("/")) == "espeak-ng-data":
            d = os.path.dirname(d.rstrip("/"))
        data_path = d.encode()
    return _orig_init(self, library, data_path, *a, **kw)
_api.EspeakAPI.__init__ = _init

from kokoro_onnx import Kokoro

MODELS = next((a for a in sys.argv[1:] if not a.startswith("--")), ".")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "landing", "ngoaingu", "review", "voices-kokoro")
OUT = os.path.normpath(OUT)
os.makedirs(OUT, exist_ok=True)

# Chế độ --phonemes: bỏ qua espeak-ng (có máy gói espeakng-loader bị lỗi đường dẫn dữ liệu, không khởi động được), dùng âm vị viết sẵn cho đúng 2 câu mẫu (ký hiệu misaki: A=eɪ, I=aɪ, O=oʊ, W=aʊ).
# Phát âm có thể lệch nhẹ ở vài từ; đủ để so CHẤT GIỌNG giữa các giọng, không dùng cho nội dung thật.
USE_PH = "--phonemes" in sys.argv
PH = {
    "en": "hˈI ðˈɛɹ! ɐv kˈɔɹs. wʊd jˈu lˈIk ɐ hˈɑt kˈɔfi ɔɹ ɐn ˈIst kˈɔfi?",
    "en2": "ˈO nˈO, ðˈæt sˈWndz ɹˈɪli tˈʌf. ɐ bˈæd bˈɔs kæn mˈAk ˈɛvɹi dˈA fˈil hˈɛvi. dˈu jˈu wˈɑnt tə tˈɔk ɪt θɹˈu?",
}
EN = "Hi there! Of course. Would you like a hot coffee or an iced coffee?"
EN2 = "Oh no, that sounds really tough. A bad boss can make every day feel heavy. Do you want to talk it through?"
ACCENT = {"a": ("Mỹ", "en-us"), "b": ("Anh", "en-gb")}
GENDER = {"f": "Nữ", "m": "Nam"}

k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
names = sorted(v for v in k.get_voices() if v[0] in ACCENT and v[1] in GENDER)   # chỉ giọng tiếng Anh Mỹ/Anh
voices = []
for name in names:
    region, lang = ACCENT[name[0]]
    v = {"id": name.replace("_", "-"), "name": name.split("_", 1)[1].capitalize() + " (" + name + ")", "gender": GENDER[name[1]], "region": region,
         "style": "Giọng đọc tự nhiên", "star": name in ("af_heart", "af_bella", "am_michael", "bf_emma"), "clips": {}}
    for tag, text in (("en", EN), ("en2", EN2)):
        fn = f"{v['id']}-{tag}.wav"
        t = time.time()
        a, sr = k.create(PH[tag], voice=name, speed=1.0, lang=lang, is_phonemes=True) if USE_PH else k.create(text, voice=name, speed=1.0, lang=lang)
        sf.write(os.path.join(OUT, fn), a, sr)
        v["clips"][tag] = {"file": fn, "sec": round(len(a) / sr, 2), "synth": round(time.time() - t, 2)}
    voices.append(v)
    print(name, v["clips"]["en"]["sec"], "s", flush=True)
json.dump({
    "title": "Nghe thử giọng Kokoro (tiếng Anh)",
    "note": ("[Mẫu dùng âm vị viết sẵn nên vài từ có thể lệch nhẹ; so CHẤT GIỌNG, không so phát âm] " if USE_PH else "") + "Kokoro-82M (Apache-2.0, chạy CPU, rất nhẹ): chỉ có tiếng Anh Mỹ và Anh, không có tiếng Việt, không điều khiển cảm xúc. Mỗi giọng có 2 câu tiếng Anh (câu thường và câu đồng cảm). Bấm ▶ để nghe, chọn Ổn / Tạm / Không, cuối trang bấm \"Sao chép kết quả\".",
    "regionLabel": "Giọng", "en": EN, "voices": voices}, open(os.path.join(OUT, "manifest.json"), "w"), ensure_ascii=False, indent=1)
print("xong", len(voices), "giọng ->", OUT)
