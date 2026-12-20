#!/usr/bin/env python3
"""Cắt vùng đi bộ từ DEM NASA -> img/terrain/{moon,mars}-h.webp (độ cao 16-bit mã hoá R=byte cao, G=byte thấp, WebP lossless),
-c.webp (ortho đã nhuộm màu thật của nơi đó), {moon,mars}.json (kích thước, độ cao, điểm đứng).
Chạy: python3 -I scripts/vutru/terrain-prep.py <thư mục raw> (cần numpy + pillow; raw: moon-dtm.tif moon-ortho.tif mars-dtm.img mars-ortho.jp2, xem img/NGUON.md).
"""
import sys, json, math, os
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
raw = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', '..', 'landing', 'vu-tru', 'img', 'terrain')
HN = 1024; TN = 2048

def enc(h, name):
    lo, hi = float(h.min()), float(h.max()); v = np.clip((h - lo) / (hi - lo) * 65535 + 0.5, 0, 65535).astype(np.uint16)
    rgb = np.zeros(h.shape + (3,), np.uint8); rgb[..., 0] = v >> 8; rgb[..., 1] = v & 255
    Image.fromarray(rgb).save(os.path.join(out, name + '-h.webp'), lossless=True, quality=100, method=6); return lo, hi

def smooth_fill(a, bad):  # lấp ô thiếu dữ liệu bằng trung bình lân cận (lặp)
    a = a.copy(); a[bad] = np.nan
    for _ in range(60):
        m = np.isnan(a)
        if not m.any(): break
        p = np.pad(a, 1, mode='edge'); s = np.zeros_like(a); c = np.zeros_like(a)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q = p[1 + dy:1 + dy + a.shape[0], 1 + dx:1 + dx + a.shape[1]]; ok = ~np.isnan(q); s += np.where(ok, q, 0); c += ok
        a[m & (c > 0)] = (s / np.maximum(c, 1))[m & (c > 0)]
    a[np.isnan(a)] = np.nanmean(a); return a

def ramp(L, stops):  # L 0..1 -> RGB theo bảng màu
    xs = [s[0] for s in stops]; return np.stack([np.interp(L, xs, [s[1][i] for s in stops]) for i in range(3)], -1)

def tone(g, lo=2, hi=99.5):
    a, b = np.percentile(g, [lo, hi]); return np.clip((g - a) / (b - a), 0, 1)

# ---------- Mặt Trăng: LROC NAC DTM Apollo 11 (2 m/điểm), điểm đứng = Tranquility Base
d = np.array(Image.open(os.path.join(raw, 'moon-dtm.tif'))); o = np.array(Image.open(os.path.join(raw, 'moon-ortho.tif'))).astype(np.float32)
N = 2048; r0 = 8529 - 1024; c0 = 2111 - N  # lề đông của DTM
h = d[r0:r0 + N, c0:c0 + N]; bad = h < -1e30; print('moon thiếu', bad.mean())
h = smooth_fill(h, bad); hs = np.array(Image.fromarray(h).resize((HN, HN), Image.BILINEAR)); lo, hi = enc(hs, 'moon')
g = tone(o[r0:r0 + N, c0:c0 + N], 4, 99.5)
col = ramp(g, [(0, (34, 33, 32)), (0.5, (96, 94, 90)), (1, (172, 168, 160))])
Image.fromarray(col.astype(np.uint8)).resize((TN, TN), Image.LANCZOS).save(os.path.join(out, 'moon-c.webp'), quality=82, method=6)
bx, by = 1527 - c0, 8529 - r0
json.dump({'id': 'mat-trang', 'size': N * 2.0, 'hmin': lo, 'hmax': hi, 'res': HN, 'spawn': [bx * 2.0 - N, by * 2.0 - N],
           'note': 'LROC NAC DTM Apollo 11, 2 m/điểm; x,z tính từ tâm vùng (m)'}, open(os.path.join(out, 'moon.json'), 'w'))
print('moon', lo, hi, 'spawn', bx, by)

# ---------- Sao Hỏa: HiRISE DTM Jezero (1,0097 m/điểm), ortho 0,25 m (giảm 4 lần)
W, Hh = 6673, 14266
buf = np.fromfile(os.path.join(raw, 'mars-dtm.img'), dtype='<f4', offset=26692).reshape(-1, W)[:Hh]
bad_all = ~np.isfinite(buf) | (buf < -1e30) | (buf > 1e30); print('mars', buf.shape, 'thiếu', bad_all.mean())
n = 3000; best = None
for r in range(0, Hh - n, 250):
    for c in range(0, W - n, 250):
        w = buf[r:r + n:20, c:c + n:20]; b = bad_all[r:r + n:20, c:c + n:20]
        if b.mean() > 0.002: continue
        s = float(np.std(w[~b].astype(np.float64)))
        if best is None or s > best[0]: best = (s, r, c)
print('mars vùng', best)
_, r0, c0 = best; h = buf[r0:r0 + n, c0:c0 + n]; h = smooth_fill(h, ~np.isfinite(h) | (h < -1e30)); hs = np.array(Image.fromarray(h).resize((HN, HN), Image.BILINEAR)); lo, hi = enc(hs, 'mars')
im = Image.open(os.path.join(raw, 'mars-ortho.jp2')); im.reduce = 2; im.load(); print('ortho', im.size)
oo = np.array(im).astype(np.float32); oo = oo[..., 0] if oo.ndim == 3 else oo; sc = oo.shape[1] / W
crop = oo[int(r0 * sc):int((r0 + n) * sc), int(c0 * sc):int((c0 + n) * sc)]; g = tone(crop, 9, 99.5)
col = ramp(g, [(0, (96, 72, 58)), (0.5, (156, 122, 94)), (1, (208, 176, 142))])
Image.fromarray(col.astype(np.uint8)).resize((TN, TN), Image.LANCZOS).save(os.path.join(out, 'mars-c.webp'), quality=82, method=6)
sz = n * 1.0096633268711; hh = np.array(Image.fromarray(h).resize((HN, HN)))
# điểm đứng: chỗ thoải gần tâm (độ dốc thấp), không ở mép
gy, gx = np.gradient(hh, sz / HN); sl = np.hypot(gx, gy); k = int(HN * 0.5); w = sl[k - 150:k + 150, k - 150:k + 150]; iy, ix = np.unravel_index(np.argmin(w), w.shape)
spawn = [((k - 150 + ix) / HN - 0.5) * sz, ((k - 150 + iy) / HN - 0.5) * sz]
json.dump({'id': 'sao-hoa', 'size': sz, 'hmin': lo, 'hmax': hi, 'res': HN, 'spawn': spawn, 'note': 'HiRISE DTM Jezero, 1,0097 m/điểm; ortho tô màu từ ảnh xám'}, open(os.path.join(out, 'mars.json'), 'w'))
print('mars', lo, hi, spawn, 'xong')
