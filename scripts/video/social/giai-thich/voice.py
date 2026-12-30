#!/usr/bin/env python3
"""Giọng Michael (Kokoro trên máy) cho đoạn mở đầu và thân bài (tách riêng để thay được mở đầu), đo mốc từng cụm chữ
bằng DTW (cụm đọc riêng so với câu liền).
  tts-server/.venv/bin/python voice.py <thư mục ra>   -> voice-intro.wav, voice-body.wav, timing.json"""
import io, json, os, plistlib, sys, urllib.request
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
URL = os.environ.get("TTS_URL", "http://127.0.0.1:8787/tts.wav")
CFG = json.load(open(os.path.join(HERE, "script.json")))
SR, HOP = 24000, 240
GAP_SENT, GAP_SEG, TAIL = 0.13, 0.24, 0.55

def key():
    if os.environ.get("TTS_KEY"): return os.environ["TTS_KEY"]
    with open(os.path.expanduser("~/Library/LaunchAgents/vn.nightplay.tts-server.plist"), "rb") as f:
        return plistlib.load(f)["EnvironmentVariables"]["TTS_KEY"]

def say(text, k):
    body = json.dumps({"text": text, "lang": CFG["lang"], "voice": CFG["voice"], "speed": CFG["speed"]}).encode()
    req = urllib.request.Request(URL, body, {"content-type": "application/json", "x-tts-key": k})
    with urllib.request.urlopen(req, timeout=180) as r: a, sr = sf.read(io.BytesIO(r.read()), dtype="float32")
    assert sr == SR
    a = a if a.ndim == 1 else a.mean(axis=1)
    idx = np.nonzero(np.abs(a) > 0.012 * np.abs(a).max())[0]
    a = a[max(0, idx[0] - int(SR * .02)):idx[-1] + int(SR * .05)]
    a = np.clip(a * (0.12 / float(np.sqrt((a ** 2).mean()))), -0.95, 0.95)
    f = int(SR * .008); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    return a

def feats(a):
    w = 600; a = np.pad(a, (w // 2, w))
    fr = np.stack([a[i:i + w] for i in range(0, len(a) - w, HOP)]) * np.hanning(w)
    mag = np.abs(np.fft.rfft(fr, 1024))
    edges = np.unique(np.geomspace(3, 340, 34).astype(int))
    m = np.log(np.stack([mag[:, i:j].mean(1) for i, j in zip(edges, edges[1:])], 1) + 1e-3)
    return (m - m.mean(0)) / (m.std(0) + 1e-6)

def align(full, parts):
    """Trả về giây bắt đầu của mỗi cụm trong câu liền."""
    A, B = feats(full), np.concatenate([feats(p) for p in parts])
    D = np.sqrt(((B[:, None, :] - A[None, :, :]) ** 2).sum(-1))
    n, m = D.shape; C = np.full((n + 1, m + 1), np.inf); C[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(1, m + 1): C[i, j] = D[i - 1, j - 1] + min(C[i - 1, j - 1], C[i - 1, j], C[i, j - 1])
    i, j, first = n, m, {}
    while i > 0 and j > 0:
        first[i - 1] = j - 1
        s = int(np.argmin((C[i - 1, j - 1], C[i - 1, j], C[i, j - 1])))
        i, j = (i - 1, j - 1) if s == 0 else (i - 1, j) if s == 1 else (i, j - 1)
    out, pos = [0.0], 0
    energy = np.array([np.sqrt((full[k:k + HOP] ** 2).mean()) for k in range(0, len(full), HOP)])
    for p in parts[:-1]:
        pos += len(feats(p)); f = first.get(pos, 0)
        lo, hi = max(0, f - 9), min(len(energy), f + 10)
        q = lo + int(np.argmin(energy[lo:hi]))  # bám chỗ lặng gần nhất rồi tới chỗ bắt đầu có tiếng
        while q < len(energy) - 1 and energy[q] < 0.012: q += 1
        out.append(q * HOP / SR if energy[lo:hi].min() < 0.02 else f * HOP / SR)
    return out

def block(sentences, k, lead=0.0):
    """sentences = [(chunks, gap trước, seg)] -> (âm thanh, cụm chữ, mốc câu)."""
    audio, chunks, sents, n = [], [], [], 0
    def push(x):
        nonlocal n; audio.append(x); n += len(x)
    if lead: push(np.zeros(int(SR * lead), dtype="float32"))
    for cl, gap, seg in sentences:
        if gap: push(np.zeros(int(SR * gap), dtype="float32"))
        full = say(" ".join(cl), k)
        starts = align(full, [say(c, k) for c in cl]) if len(cl) > 1 else [0.0]
        t0, dur = n / SR, len(full) / SR
        for i, c in enumerate(cl):
            chunks.append({"seg": seg, "text": c, "start": round(t0 + starts[i], 3),
                           "end": round(t0 + (starts[i + 1] if i + 1 < len(cl) else dur), 3)})
        sents.append({"seg": seg, "start": round(t0, 3), "end": round(t0 + dur, 3)}); push(full)
    return np.concatenate(audio), chunks, sents

def main():
    out = sys.argv[1]; k = key(); os.makedirs(out, exist_ok=True)
    body_def, prev = [], None
    for s in CFG["body"]:
        gap = s.get("gap", 0.0 if prev is None else (GAP_SEG if s["seg"] != prev else GAP_SENT))
        body_def.append((s["chunks"], gap, s["seg"])); prev = s["seg"]
    body, bchunks, bsents = block(body_def, k)
    body = np.concatenate([body, np.zeros(int(SR * TAIL), dtype="float32")])
    res = {"body": {"dur": round(len(body) / SR, 3), "chunks": bchunks, "sents": bsents}, "intro": None}
    a, chunks, sents = block([(x["chunks"], x.get("gap", 0.0), 1) for x in CFG["intro"]], k)
    a = np.concatenate([a, np.zeros(int(SR * GAP_SEG), dtype="float32")])
    res["intro"] = {"dur": round(len(a) / SR, 3), "chunks": chunks, "sents": sents}
    sf.write(os.path.join(out, "voice-intro.wav"), a, SR); sf.write(os.path.join(out, "voice-body.wav"), body, SR)
    print("intro", res["intro"]["dur"], "body", res["body"]["dur"], "tổng", round((len(a) + len(body)) / SR, 2))
    json.dump(res, open(os.path.join(out, "timing.json"), "w"), indent=1)

if __name__ == "__main__": main()
