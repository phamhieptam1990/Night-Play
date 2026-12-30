"""Minh hoạ "não tô kín lỗ": đường kẻ chạy qua một lỗ tối, nét xung quanh lan vào, đường nối liền (2D 1920x1080)."""
import math, random
from PIL import Image, ImageDraw
import paths, screens as S

W, H = paths.W, paths.H
C, R, K = (960, 500), 250, 2                       # tâm lỗ, bán kính, hệ số khử răng cưa (vẽ 2x rồi thu)

def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

def strokes():
    """Nét ngắn rải đều, hướng theo một trường mềm: đó là "xung quanh"."""
    r = random.Random(12); out = []
    for gy in range(17):
        for gx in range(31):
            x = gx * 64 + r.uniform(-14, 14) + (32 if gy % 2 else 0); y = gy * 64 + 20 + r.uniform(-14, 14)
            a = .55 * math.sin(x * .0042 + 1) + .45 * math.cos(y * .006) - .15
            out.append((x, y, a, r.uniform(20, 34), r.choice(((64, 96, 150), (80, 122, 176), (58, 110, 148), (92, 104, 168)))))
    return out

STROKES = strokes()

def stroke(d, x, y, a, ln, col, k=1.0):
    dx, dy = math.cos(a) * ln / 2 * k, math.sin(a) * ln / 2 * k
    d.line(((x - dx) * K, (y - dy) * K, (x + dx) * K, (y + dy) * K), fill=col, width=7 * K)

def frame(t, brain, guess):
    """t: giây từ đầu cảnh; brain, guess: mốc (giây từ đầu cảnh)."""
    img = Image.new("RGB", (W * K, H * K), S.DARK); d = ImageDraw.Draw(img)
    grow = (t - brain) / 2.6
    for x, y, a, ln, col in STROKES:
        dist = math.hypot(x - C[0], y - C[1])
        if dist >= R: stroke(d, x, y, a, ln, col); continue
        k = smooth((grow - .72 * (1 - dist / R)) / .28)           # ngoài rìa trước, tâm sau
        if k > .02:                                               # trượt từ mép vào chỗ của nó
            push = 1 + (R / max(dist, 30) - 1) * .45 * (1 - k)
            stroke(d, C[0] + (x - C[0]) * push, C[1] + (y - C[1]) * push, a, ln, tuple(int(S.DARK[i] + (col[i] - S.DARK[i]) * k)
                                                                                  for i in range(3)), k)
    y = C[1] * K; line = (196, 208, 228)
    d.rectangle((0, y - 3 * K, (C[0] - R) * K, y + 3 * K), fill=line)
    d.rectangle(((C[0] + R) * K, y - 3 * K, W * K, y + 3 * K), fill=line)
    g = R * smooth(grow * 1.05)
    if g > 1:
        d.rectangle(((C[0] - R) * K, y - 3 * K, (C[0] - R + g) * K, y + 3 * K), fill=line)
        d.rectangle(((C[0] + R - g) * K, y - 3 * K, (C[0] + R) * K, y + 3 * K), fill=line)
    # vành lỗ: rõ lúc còn trống; hiện lại mờ dạng đứt nét ở câu "đó là phỏng đoán"
    ring = max(1 - smooth(grow * 1.3 - .2), .75 * smooth((t - guess) / .8))
    if ring > .02:
        col = tuple(int(S.DARK[i] + ((255, 208, 110)[i] - S.DARK[i]) * ring) for i in range(3))
        for i in range(0, 360, 12):
            d.arc(((C[0] - R) * K, (C[1] - R) * K, (C[0] + R) * K, (C[1] + R) * K), i, i + 7, fill=col, width=5 * K)
    return img.resize((W, H), Image.LANCZOS)
