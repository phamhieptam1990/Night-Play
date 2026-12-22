#!/usr/bin/env python3
"""stdin: WAV (từ tts-server /tts.wav) → stdout: mp3 mono 32 kbps. Cắt lặng đầu/cuối, chuẩn hoá RMS (giống scripts/ngoaingu/voice-pre-gen.py). Chạy bằng tts-server/.venv/bin/python."""
import io, sys, numpy as np, soundfile as sf, lameenc
a, sr = sf.read(io.BytesIO(sys.stdin.buffer.read()), dtype="float32")
if a.ndim > 1: a = a.mean(axis=1)
m = np.abs(a) > 0.01 * max(1e-6, np.abs(a).max())
if m.any(): i, j = np.argmax(m), len(m) - np.argmax(m[::-1]); pad = int(sr * .08); a = a[max(0, i - pad):j + pad]
a = np.clip(a * (0.12 / max(1e-6, float(np.sqrt((a ** 2).mean())))), -0.95, 0.95); f = int(sr * .01); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
e = lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
sys.stdout.buffer.write(bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush()))
