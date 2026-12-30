#!/usr/bin/env python3
"""short.mp4 1080x1920/30 về điểm mù: giọng cắt nguyên câu, phép thử vẽ lại cho khung dọc.  python short.py"""
import importlib.util, json, math, os, random, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from PIL import Image, ImageDraw, ImageFilter
import paths, screens as S, comp, fill, video, short_plan, short_test

W, H, FPS = 1080, 1920, 30
ROOT = os.path.join(paths.WORK, "short")
SUB_BOTTOM = 1460

_wide = comp.base(1920, 1080)
comp.base = lambda w, h: (np.rot90(_wide[0]).copy(), np.rot90(_wide[1]).copy())

def countdown(img, frac, left):
    c = (236, 236, 236)
    for col, end in (((92, 92, 92), 360), (c, 360 * frac)):
        m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).arc((10, 10, 390, 390), -90, -90 + end, fill=255, width=34)
        img.paste(Image.new("RGB", (110, 110), col), (485, 250), m.resize((110, 110), Image.LANCZOS))
    ImageDraw.Draw(img).text((540, 305), str(max(1, math.ceil(left))), font=S.F("Inter-ExtraBold.ttf", 46), fill=c, anchor="mm")

def vertical_fill():
    fill.W, fill.H, fill.C, fill.R = W, H, (540, 820), 300
    r = random.Random(12); out = []
    for gy in range(31):
        for gx in range(18):
            x = gx * 64 + r.uniform(-14, 14) + (32 if gy % 2 else 0); y = gy * 64 + 20 + r.uniform(-14, 14)
            a = .55 * math.sin(x * .0042 + 1) + .45 * math.cos(y * .006) - .15
            out.append((x, y, a, r.uniform(20, 34), r.choice(((64, 96, 150), (80, 122, 176), (58, 110, 148), (92, 104, 168)))))
    fill.STROKES = out

def calm(img):
    """Khung dọc thấy rộng hơn cảnh ngang: trên và dưới mắt trả dần về nền (che mép chia lưới ngoài vùng mắt)."""
    y = np.arange(H, dtype=np.float32)[:, None]
    m = np.maximum(np.clip((y - 1300) / 220, 0, 1), np.clip((600 - y) / 220, 0, 1))
    bg, vig = comp.base(W, H)
    a = np.asarray(img, np.float32)
    return Image.fromarray((a + (bg * vig - a) * m[..., None]).astype(np.uint8))

def hole(img, a, c=(336, 838), r=112):
    if a <= 0: return
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), fill=255)
    ring = Image.new("L", (W, H), 0); ImageDraw.Draw(ring).ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), outline=115, width=8)
    img.paste(Image.new("RGB", (W, H), (5, 10, 22)), (0, 0), m.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * a)))
    img.paste(Image.new("RGB", (W, H), (150, 220, 255)), (0, 0),
              ring.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * a)))

def words(img, at, txt, size, alpha=1.0, color=(255, 255, 255)):
    if alpha <= .02: return
    font = S.F("Inter-ExtraBold.ttf", size); w = int(font.getlength(txt)) + 60; h = size * 2
    sh = Image.new("L", (w, h), 0)
    ImageDraw.Draw(sh).text((w / 2, h / 2), txt, font=font, fill=255, anchor="mm", stroke_width=5, stroke_fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    fg = Image.new("L", (w, h), 0); ImageDraw.Draw(fg).text((w / 2, h / 2), txt, font=font, fill=255, anchor="mm")
    p = (int(at[0] - w / 2), int(at[1] - h / 2))
    img.paste(Image.new("RGB", (w, h), (0, 4, 12)), p, sh.point(lambda v: int(v * .85 * alpha)))
    img.paste(Image.new("RGB", (w, h), color), p, fg.point(lambda v: int(v * alpha)))

def subtitle(img, txt):
    size = 60
    while S.F("Inter-ExtraBold.ttf", size).getlength(txt) > W - 100: size -= 2
    words(img, (540, SUB_BOTTOM - size * .5), txt, size)

def frames3d(name, j):
    d = os.path.join(ROOT, name); pts = json.load(open(d + "/pts.json")); j = min(j, len(pts) - 1)
    return comp.compose(Image.open(f"{d}/{j:05d}.png"), "a" if name == "eye" else "c2", {}), pts[j]

def frame(n, plan):
    clips, subs, parts, sil, total = plan
    t = n / FPS
    part, (a, b) = next(((k, v) for k, v in parts.items() if v[0] <= t < v[1]), list(parts.items())[-1])
    j = n - int(round(a * FPS))
    if part == "eye":
        img, _ = frames3d("eye", j); img = calm(img); hole(img, video.smooth((t - 1.3) / .5))
    elif part == "test":
        img = short_test.frame(t, a, subs, sil)
        if sil and sil[0] <= t < sil[1]: countdown(img, (sil[1] - t) / (sil[1] - sil[0]), sil[1] - t)
    elif part == "disc":
        img, pts = frames3d("disc", j)
        if j > 20:
            al = video.smooth((t - next(s[0] for s in subs if s[2].startswith("This spot"))) / .3); p = pts["disc_c"]
            d = ImageDraw.Draw(img, "RGBA")
            d.line((540, 420, p[0], p[1]), fill=(255, 224, 150, int(240 * al)), width=5)
            d.ellipse((p[0] - 12, p[1] - 12, p[0] + 12, p[1] + 12), fill=(255, 224, 150, int(255 * al)))
            words(img, (540, 380), "no light sensors", 62, al)
    else:
        brain = next(s[0] for s in subs if s[2].startswith("Your brain")) - a
        guess = next(s[0] for s in subs if s[2].startswith("Part of")) - a
        img = fill.frame(t - a, brain, guess)
    sub = next((s for x, y, s in subs if x <= t < y), None)
    if sil and sil[0] <= t < sil[1]: sub = None
    if sub: subtitle(img, sub)
    words(img, (540, 1570), "Glass Human 3D", 40, video.smooth((t - (total - 2.0)) / .3), (190, 230, 255))
    return img

def sound(plan):
    clips, subs, parts, sil, total = plan
    spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
    M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
    SR = M.SR; n = int(round(total * SR)); voice = np.zeros(n, np.float32)
    for at, ch, a, b in clips:
        x, sr = sf.read(os.path.join(paths.VOICE, ch + ".wav"), start=int(a * 24000), stop=int(b * 24000), dtype="float32")
        x = resample_poly(x, SR, sr).astype(np.float32); f = int(SR * .012)
        x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        i = int(at * SR); voice[i:i + len(x)] += x[:n - i]
    mus = M.music(n / SR)[:n]; mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .042 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    t = np.arange(n) / SR; hush = np.interp(t, [sil[0] - .6, sil[0], sil[1], sil[1] + .6], [1, .07, .07, 1])
    mus *= (.6 * hush * np.clip(t / .8, 0, 1) * np.clip((n / SR - t) / 1.2, 0, 1))[:, None]
    mix = voice[:, None] + mus; mix *= min(1.0, .97 / np.abs(mix).max())
    out = os.path.join(ROOT, "mix.wav"); sf.write(out, mix, SR, subtype="PCM_24")
    return out

def main():
    plan = short_plan.build(); total = plan[4]; n = int(round(total * FPS))
    vertical_fill()
    wav = sound(plan); tmp = os.path.join(ROOT, "video.mp4")
    vf = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
    p = subprocess.Popen([paths.FF, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", "30", "-i", "-", "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                          "-threads", "3", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", tmp],
                         stdin=subprocess.PIPE)
    for k in range(n): p.stdin.write(frame(k, plan).tobytes())
    p.stdin.close(); assert p.wait() == 0
    L = "loudnorm=I=-14:TP=-2.0:LRA=11"
    info = subprocess.run([paths.FF, "-hide_banner", "-i", wav, "-af", L + ":print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(info[info.rindex("{"):])
    M = (f"{L}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
         f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run([paths.FF, "-y", "-v", "error", "-i", tmp, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af",
                    M + ",aresample=48000,alimiter=limit=0.76:level=false:attack=2:release=40,aformat=channel_layouts=stereo",
                    "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                    os.path.join(paths.OUT, "short.mp4")], check=True)
    os.remove(tmp)
    print("short", total, "s,", n, "khung")

if __name__ == "__main__": main()
