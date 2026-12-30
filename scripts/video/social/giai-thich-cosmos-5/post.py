#!/usr/bin/env python3
"""Hậu kỳ: ảnh phản chiếu trên hồ, giọt mưa, quầng tối sau người, chuyển cảnh, nhãn, phụ đề thấp, tên kênh.
  tts-server/.venv/bin/python post.py <frames.json> <thư mục jpg> <thư mục ra> [chỉ số...]"""
import json, os, sys, importlib.util
from multiprocessing import Pool
from PIL import Image, ImageDraw
import fx, paths, shots as sh, base, space as sp

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, wrap = v1.W, v1.H, v1.F, v1.text, v1.wrap
T, DUR = base.T, base.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72
CHANNEL = "Glass Cosmos 3D"
PALE, AMBER, ICE = (228, 234, 245), (255, 214, 150), (170, 228, 255)

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        nxt = c[i + 1]["sub"] if i + 1 < len(c) else DUR + 1
        if x["sub"] <= t + .012 and t < min(nxt, x["end"] + .45): return x["text"], t - x["sub"]
    return None, 0

def fade(t, a0, a1, d=.25): return base.smooth((t - a0) / d) * (1 - base.smooth((t - a1 + d) / d))

def centered(img, y, s, font, col, alpha):
    w = ImageDraw.Draw(img).textlength(s, font=font)
    text(img, [((W - w) / 2, y, s, font, col)], alpha, 6)

def pointer(img, label, at, to, alpha):
    """Nhãn + đường chỉ mảnh tới đúng vật."""
    if alpha <= .01: return
    font = F("Inter-ExtraBold.ttf", 40)
    layer = img.copy(); d = ImageDraw.Draw(layer)
    w = d.textlength(label, font=font)
    start = (at[0] + w / 2, at[1] + 56 if to[1] > at[1] else at[1] - 8)
    d.line([start, to], fill=(0, 0, 0), width=6); d.line([start, to], fill=(255, 255, 255), width=3)
    d.ellipse([to[0] - 7, to[1] - 7, to[0] + 7, to[1] + 7], fill=(255, 255, 255))
    img.paste(Image.blend(img, layer, alpha))
    text(img, [(at[0], at[1], label, font, (255, 255, 255))], alpha, 6)

def overlays(img, t, frame):
    note, small, big = F("Inter-SemiBold.ttf", 32), F("Inter-SemiBold.ttf", 28), F("Inter-ExtraBold.ttf", 76)
    centered(img, 278, "Thought experiment", note, PALE, fade(t, .0, base.CUT2 + .9) if t > .001 else 0)
    for a0, a1 in ((.15, base.CUT4), (base.CUT9, base.CUT10), (base.CUT13, DUR - .3)):
        text(img, [(48, 332, "Saturn: artistic view", small, PALE)], .8 * fade(t, a0, a1), 5)
    a = fade(t, base.CUT4 + .15, base.CUT5)
    if a > 0:
        text(img, [(48, 278, "Illustration, not to scale", small, PALE)], .85 * a, 5)
        c = frame["cam"]; u = frame["u"]
        sx, sy = sp.project(c, u["uSatPos"])
        pointer(img, "SATURN", (90, 390), (sx * W - 150, sy * H - 70), a * fade(t, base.at("a moon of Saturn.") - .1, base.CUT5))
        tx, ty = sp.project(c, (0, 0, 0))
        pointer(img, "TITAN", (830, 620), (tx * W + 90, ty * H - 110), a * fade(t, base.at("On Titan,") - .05, base.CUT5))
    a = fade(t, base.at("less than a fifth") + .1, base.CUT6)
    centered(img, 285, "14% of Earth's gravity", F("Inter-ExtraBold.ttf", 68), AMBER, a)
    a = fade(t, base.at("thicker than ours.") - .05, base.CUT7)
    centered(img, 290, "Air pressure: about 60% higher", F("Inter-ExtraBold.ttf", 52), AMBER, a)
    a = fade(t, base.at("three hundred degrees") - .05, base.CUT8)
    centered(img, 300, "-179°C / -290°F", big, ICE, a)
    a = fade(t, base.at("Liquid methane.") - .05, base.CUT10)
    pointer(img, "Liquid methane + ethane", (70, 1130), (250, 1285), a)
    a = fade(t, base.at("a flying robot") + .1, base.CUT12)
    centered(img, 290, "NASA Dragonfly", F("Inter-ExtraBold.ttf", 60), ICE, a)
    centered(img, 368, "simplified shape", small, PALE, a)
    a = fade(t, base.at("in 2028.") - .2, base.CUT13)
    centered(img, 290, "Launch: July 2028 at the earliest", F("Inter-ExtraBold.ttf", 46), ICE, a)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE); d = ImageDraw.Draw(img)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .04) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .4 + .6 * k)
    a = base.smooth((t - DUR + 2.0) / .3) * (1 - base.smooth((t - DUR + .35) / .3))
    brand = F("Inter-ExtraBold.ttf", 36); d = ImageDraw.Draw(img)
    text(img, [(W - 48 - d.textlength(CHANNEL, font=brand), 280, CHANNEL, brand, ICE)], a, 5)

def one(job):
    frame, src, dst = job
    t = frame["t"]
    img = Image.open(src).convert("RGB"); size = img.size
    big = img.resize((W, H), Image.BICUBIC) if size != (W, H) else img
    fg = os.path.join(os.path.dirname(os.path.dirname(src)), "fg", os.path.basename(src)[:-3] + "png")
    if frame["actor"]["show"] and os.path.exists(fg):
        if frame.get("mirror", 0) > 0: big = fx.mirror(big, fg, frame["waterY"], t)
        if frame.get("warm", 0) > 0: big = fx.warm(big, fg, frame["warm"])
        if frame.get("halo", 0) > 0: big = fx.backing(big, fg, frame["halo"])
    if frame.get("rain", 0) > 0: big = fx.rain(big, t, frame["rain"])
    big = fx.dive(big, t)
    overlays(big, t, frame)
    if size != (W, H): big = big.resize(size, Image.LANCZOS)
    big.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    J, src, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    ids = [int(x) for x in sys.argv[4:]] or range(len(J["frames"]))
    jobs = [(J["frames"][i], f"{src}/{i:05d}.jpg", f"{out}/{i:05d}.jpg") for i in ids]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("chữ", len(jobs), "khung")

if __name__ == "__main__": main()
