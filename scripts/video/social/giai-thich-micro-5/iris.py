"""Vẽ mống mắt bằng numpy (vân toả tia, vòng cổ áo, hốc, viền rìa) -> ảnh RGBA cho Blender."""
import numpy as np

def noise1(a, n, rng):
    v = rng.random(n); x = (a / (2 * np.pi) % 1) * n; i = x.astype(int) % n; f = x - np.floor(x); f = f * f * (3 - 2 * f)
    return v[i] * (1 - f) + v[(i + 1) % n] * f

def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def paint(N=1024, pupil=.36):
    rng = np.random.default_rng(5)
    y, x = (np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1)) * 2 - 1
    r = np.hypot(x, y); a = np.arctan2(y, x)
    wob = (noise1(a, 23, rng) - .5) * .5 + (noise1(a, 57, rng) - .5) * .3
    aw = a + .025 * np.sin(r * 21 + wob * 4) * step(r, .4, .7)
    fib = .5 * noise1(aw, 90, rng) + .32 * noise1(aw + r * .25, 210, rng) + .18 * noise1(aw - r * .18, 420, rng)
    fib = np.clip((fib - .5) * 2.3 + .5, 0, 1)[..., None]
    col = lambda c: np.array(c, np.float32)[None, None, :]
    k = step(r, pupil, 1.0)[..., None]
    base = col((10, 96, 128)) * (1 - k) + col((24, 130, 190)) * k
    out = base * (.45 + .75 * fib) + col((150, 236, 255)) * (step(fib[..., 0], .62, .95) * step(r, .48, .7))[..., None] * .6
    cr = .55 + .07 * (noise1(a, 31, rng) - .5) * 2 + .03 * (noise1(a, 80, rng) - .5) * 2       # vòng cổ áo vàng
    gold = np.exp(-((r - (pupil + .09)) / .12) ** 2)[..., None] * (.35 + .9 * fib)
    out = out * (1 - gold * .85) + col((255, 190, 92)) * gold * .85
    ridge = np.exp(-((r - cr) / .022) ** 2)[..., None]
    out += col((120, 190, 170)) * ridge * .55
    for _ in range(70):                                                                    # hốc tối
        ca, cd = rng.uniform(-np.pi, np.pi), rng.uniform(.58, .84)
        d = np.hypot((r - cd) / rng.uniform(.035, .08), np.angle(np.exp(1j * (a - ca))) * cd / rng.uniform(.015, .032))
        out *= 1 - .5 * np.exp(-d ** 4)[..., None]
    out *= 1 - .75 * step(r, .80, .99)[..., None]                                          # viền rìa sẫm
    out = out * (1 - np.exp(-((r - pupil - .01) / .018) ** 2)[..., None] * .5)
    pr = pupil * (1 + .012 * (noise1(a, 40, rng) - .5) * 2)
    p = step(r, pr - .012, pr + .014)[..., None]
    out = col((2, 6, 14)) * (1 - p) + out * p
    alpha = 1 - step(r, .95, 1.04)
    return np.dstack([np.clip(out, 0, 255) / 255, alpha]).astype(np.float32)
