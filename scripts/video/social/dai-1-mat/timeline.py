"""Lịch hình theo mốc lời: mỗi cảnh (t0, t1, loại, tham số); phụ đề; khoảng im."""
import json, os
import paths

def load(ch):
    return json.load(open(os.path.join(paths.VOICE, ch + ".json")))

class Chapter:
    def __init__(self, name):
        T = load(name); self.name, self.dur = name, T["dur"]
        self.chunks, self.sils = T["chunks"], T["sils"]
        self.at = {c["tag"]: c.get("sub", c["start"]) for c in self.chunks if c["tag"]}
        self.shots = []
        SHOTS[name](self)
        for a, b in zip(self.shots, self.shots[1:]): a["t1"] = b["t0"]
        self.shots[-1]["t1"] = self.dur

    def add(self, t0, kind, **kw):
        self.shots.append(dict(t0=max(0.0, t0), kind=kind, **kw))

    def cut(self, tag, kind, lead=.12, **kw): self.add(self.at[tag] - lead, kind, **kw)

    def shot(self, t):
        for i, s in enumerate(self.shots):
            if s["t0"] <= t < s["t1"]: return i, s
        return len(self.shots) - 1, self.shots[-1]

    def sub(self, t):
        for a, b in self.sils:
            if a - .02 <= t < b: return None
        c = self.chunks
        for i, x in enumerate(c):
            start = x.get("sub", x["start"])
            nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else 1e9
            if start <= t < min(nxt, x["end"] + .45): return x["text"]
        return None

    def silence(self, t):
        for a, b in self.sils:
            if a <= t < b and b - a >= 1.0: return (a, b)
        return None

    def said(self, start):
        """Giây phụ đề của câu bắt đầu bằng `start`."""
        c = next(c for c in self.chunks if c["text"].startswith(start))
        return c.get("sub", c["start"])

def still(anim, labels=(), **kw):
    """Cảnh 3D chuyển động; anim = tên trong scenes.SCENES."""
    return dict(anim=anim, labels=labels, **kw)

def ch_open(C):
    C.add(0, "still", **still("a", hole=C.at["hole"] + 1.05, hole_at=(440, 380)))
    C.cut("five", "still", **still("i"))
    C.cut("last", "still", **still("h"))

def ch_t1(C):
    C.add(0, "screen", screen="blind")
    C.cut("dive", "still", lead=1.35, **still("dive", fadein=True))
    C.cut("retina", "still", **still("b", labels=[("retina", "retina", (300, -20), True)]))
    C.cut("disc", "still", **still("c", labels=[("disc", "where the nerve leaves", (260, -190))]))
    C.cut("nosensor", "still", **still("c2", labels=[("disc_c", "no light sensors", (400, -300))]))
    C.cut("why", "still", **still("c3"))
    C.cut("line", "screen", screen="line")
    C.cut("fill", "fill", lead=.25, brain=C.said("Your brain filled"), guess=C.at["guess"])

def ch_t2(C):
    C.add(0, "still", **still("d"))
    C.cut("star", "screen", screen="star", lead=.2, word=C.said("Now, read the word"))
    C.cut("fovea", "still", **still("e", labels=[("pit", "fovea", (400, -170))]))
    C.cut("around", "window")

def ch_t3(C):
    C.add(0, "still", **still("f"))
    C.cut("jump", "still", **still("f2"))
    C.cut("film", "film")

def ch_t4(C):
    C.add(0, "screen", screen="heart")
    C.cut("gray", "screen", screen="gray", lead=.25, hard=True)
    C.cut("cones", "still", **still("g", tags=True))

def ch_t5(C):
    C.add(0, "sky", start=C.at["wait"] - .2, words=C.at["sky"])
    C.cut("cells", "still", **still("h", labels=[("white", "white blood cell", (-330, -230)), ("cones", "light sensors", (240, 250))]))
    C.cut("red", "still", **still("h2", labels=[("red", "red blood cell", (60, -250))]))
    C.cut("whole", "sky", start=C.at["whole"] - 3.0, words=None)

def ch_end(C):
    marks = [C.at[f"r{i}"] for i in range(1, 6)]
    C.add(0, "recap", anim="recap", marks=marks)
    C.cut("again", "screen", screen="blind", lead=.3)

SHOTS = {"open": ch_open, "t1": ch_t1, "t2": ch_t2, "t3": ch_t3, "t4": ch_t4, "t5": ch_t5, "end": ch_end}

def frames(sh, fps):
    """Số khung đầu và số khung của một cảnh trong chương."""
    a = int(round(sh["t0"] * fps))
    return a, int(round(sh["t1"] * fps)) - a
