#!/usr/bin/env python3
"""Sinh script.json từ lời bản chốt (docs/VIDEO-DAI-1-MAT.md). '/' ngắt cụm phụ đề; dòng '@tên' đặt mốc hình.
[n] = im n giây; '¶' = đoạn mới (nghỉ dài hơn).   python3 mkscript.py"""
import json, os, re

TEXT = {
"open": """
@hole Right now, there is a hole / in what you see.
You've had it your whole life, / and you've probably never noticed.
@prove Give me five minutes, / and I'll prove it.
@five Five tests.
All you need / is your own eyes.
@last And in the last one, / you'll watch your own / blood cells move.
""",
"t1": """
@setup Test one.
Turn your phone sideways, / or sit back from your screen.
Close your right eye.
With your left eye, / stare at the cross.
Don't look at the dot.
Just notice it's there.
Now move closer, slowly.
Keep staring at the cross.
[5]
@gone Somewhere along the way, / the dot is gone.
[2]
¶ @stay It didn't leave the screen.
It fell into the hole.
¶ @dive Let's go inside your eye.
@retina This is your retina, / the layer that catches light.
@disc And right here / is where the nerve / leaves for your brain.
@nosensor This spot has / no light sensors.
None.
¶ @why So why don't you see / a black hole all day?
@line Try it again, with a line.
Same eye, same cross.
Move in, slowly.
[6]
@whole The dot disappears.
But the line looks whole.
¶ @fill There's nothing there / for your eye to see.
Your brain filled it in, / using whatever was around it.
@guess Part of what you're seeing / right now is a guess.
""",
"t2": """
@thumb Test two.
Hold out your arm / and look at your thumb.
The sharpest part of your vision / is only about that wide.
¶ @star Don't believe me?
Stare at the star.
Don't move your eyes.
Now, read the word on the left.
[3]
@cant You can tell something's there.
You just can't read it.
Okay, now look.
[1.5]
¶ @fovea The sharp part comes / from one tiny pit / in your retina, / called the fovea.
It's about a millimeter / and a half across.
And a huge share / of your brain's visual area / works on just that small middle.
@around Everything around it / is far less detailed.
You never catch it, / because the moment you check, / you look straight at it.
""",
"t3": """
@mirror Test three needs a mirror.
A real one, / not your phone's camera.
Look at your left eye.
Now your right.
Back again.
@jump Your eyes are jumping.
But you'll never see them move.
Ask a friend to watch, / and they'll see it easily.
¶ @film Every time your eyes jump, / your brain turns the picture down, / and you don't notice the gap.
It happens all day long.
And you've probably / never felt it once.
""",
"t4": """
@heart Test four.
Stare at the white dot / in the middle of this heart.
Don't look away.
I'll talk, you stare.
¶ Your eye has three kinds / of color sensors.
This color works two of them hard, / the ones for green and blue.
The third kind, the one for red, / is barely working at all.
So two are getting tired.
One is fresh.
The edges may start to glow.
That's normal.
Keep staring.
Ten more seconds.
[7]
@c3 Three.
@c2 Two.
@c1 One.
[0.3]
@gray Keep looking at the dot.
[3]
See a red heart?
There's no color on this screen.
None.
You're making it.
@cones The tired sensors went quiet, / and the fresh ones took over.
""",
"t5": """
@sky Last one.
This one isn't on your screen.
On a clear day, / look up at a bright blue sky, / far away from the sun.
Never at the sun.
@wait Relax, and wait.
¶ @dots Tiny bright dots.
They dart along curved paths, / and then they're gone.
That isn't dust.
@cells Those are your own / white blood cells, / moving through tiny vessels / in front of your light sensors.
¶ @red Red blood cells / soak up blue light.
White ones don't.
So each one is / a little gap of light, / racing past.
@whole They've been there / your whole life.
You just never looked.
""",
"end": """
@so So.
@r1 A hole, filled in with a guess.
@r2 A sharp window / as wide as your thumb.
@r3 Moments that go missing.
@r4 Colors that were never there.
@r5 And your own blood, / passing by.
¶ @eyes Your eyes don't / show you the world.
They send pieces.
Your brain makes the movie.
¶ @again Now, look at the cross / one more time.
""",
}

def parse(block):
    items, para = [], False
    for line in block.strip().split("\n"):
        line = line.strip()
        if line[0] == "[": items.append({"sil": float(line[1:-1])}); continue
        it = {}
        if line.startswith("¶"): it["p"] = 1; line = line[1:].strip()
        m = re.match(r"@(\w+)\s+(.*)", line)
        if m: it["tag"], line = m.group(1), m.group(2)
        it["c"] = [x.strip() for x in line.split(" / ")]
        items.append(it)
    return items

HERE = os.path.dirname(os.path.abspath(__file__))
cfg = {"voice": "am_michael", "lang": "en-us", "speed": 0.9,
       "chapters": {k: parse(v) for k, v in TEXT.items()}}
with open(os.path.join(HERE, "script.json"), "w") as f:
    f.write('{\n "voice": "am_michael", "lang": "en-us", "speed": 0.9,\n "chapters": {\n')
    f.write(",\n".join('  "%s": [\n%s\n  ]' % (k, ",\n".join("   " + json.dumps(x, ensure_ascii=False) for x in v))
                       for k, v in cfg["chapters"].items()))
    f.write("\n }\n}\n")
doc = open(os.path.join(HERE, "../../../../docs/VIDEO-DAI-1-MAT.md"), encoding="utf-8").read()
doc = re.sub(r"`?\[[\d.]+ s\]`?", " ", " ".join(l[1:] for l in doc.split("\n") if l.startswith("> ")))
words = lambda s: re.findall(r"[A-Za-z']+", s)
mine = [w for v in cfg["chapters"].values() for x in v if "c" in x for c in x["c"] for w in words(c)]
print("số từ lời gốc", len(words(doc)), "script", len(mine), "trùng khớp", words(doc) == mine)
