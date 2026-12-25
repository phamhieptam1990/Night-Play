"""Chữ "o" đứng riêng (tiếng Việt) phải đọc là /ɔ/, không phải "ô". voice-gen.py gọi module này thay cho tts-server với câu có "o" đứng riêng.
Gốc lỗi: bộ chuẩn hoá của sea_g2p đổi chữ "o" đứng riêng thành "ô" TRƯỚC khi ra âm vị, nên đoạn chữ VieNeu nhận đã mất dấu vết "o".
Cách sửa: chuẩn hoá thêm một bản thay "o" bằng "ơ" (chữ mốc), so từng âm tiết: chỗ nào bản gốc ra ˈo mà bản mốc ra ˈəː thì đó là "o" → ˈɔ.
Chữ "ô" thật giữ nguyên. Phải vá trong tiến trình chạy VieNeu (phoneme_dict của infer_stream không có tác dụng ở đây)."""
import re, unicodedata
import numpy as np

LONE_O = re.compile(r"(?<![\w'’])[oO](?![\w'’])")
_TOKEN_O = re.compile(r"(?<![^\s,.!?:;…])ˈo(?![^\s,.!?:;…])")
_VN = None

def nfc(text):
    return unicodedata.normalize("NFC", text)   # "ô" dạng tách dấu sẽ bị tưởng là "o" đứng riêng

def has_lone_o(text):
    return bool(LONE_O.search(nfc(text)))

class _Chunk(str):
    """đoạn chữ đã chuẩn hoá, mang kèm âm vị đã sửa"""
    ph = None

def install():
    """vá vieneu.v3turbo (một lần); trả về module"""
    import vieneu.v3turbo as v3
    if getattr(v3, "_lone_o_patched", False): return v3
    split, phonemize = v3.normalize_to_chunks_v3_with_gaps, v3._phonemize

    def split_o(text, *a, **k):
        text = nfc(text); chunks, gaps = split(text, *a, **k)
        if not LONE_O.search(text): return chunks, gaps
        marks, _ = split(LONE_O.sub("ơ", text), *a, **k)
        if len(marks) != len(chunks): raise RuntimeError("lone_o: lệch số đoạn: %r" % text)
        out = []
        for c, m in zip(chunks, marks):
            ph, pm = phonemize(c, None), phonemize(m, None)
            tok, ref = ph.split(" "), pm.split(" ")
            if len(tok) != len(ref): raise RuntimeError("lone_o: lệch âm tiết: %r" % text)
            x = _Chunk(c)
            x.ph = " ".join(_TOKEN_O.sub("ˈɔ", t) if r.startswith("ˈəː") else t for t, r in zip(tok, ref))
            out.append(x)
        return out, gaps

    def phonemize_o(text, phoneme_dict=None):
        return getattr(text, "ph", None) or phonemize(text, phoneme_dict)

    v3.normalize_to_chunks_v3_with_gaps, v3._phonemize, v3._lone_o_patched = split_o, phonemize_o, True
    return v3

def synth(text, voice):
    """đọc tại chỗ bằng VieNeu đã vá; trả về (float32 24 kHz, 24000) như tts-server"""
    global _VN
    if _VN is None:
        install()
        from vieneu import Vieneu
        _VN = Vieneu()
    text = re.sub(r"\s+", " ", text).strip()
    a = np.concatenate([np.asarray(x, "float32").reshape(-1) for x in _VN.infer_stream(text, voice=voice)])
    n = len(a) // 2 * 2
    return (a[:n:2] + a[1:n:2]) / 2, 24000
