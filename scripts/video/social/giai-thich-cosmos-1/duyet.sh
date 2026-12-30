#!/bin/sh
# Khung tĩnh 1080x1920 để duyệt: sh duyet.sh <giây...> -> cosmos-1/duyet/jpg/<số khung>.jpg (30 khung/giây)
set -e
cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1
W=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-1; C=$W/duyet
PY=../../../../tts-server/.venv/bin/python; NODE=/Users/lap60775/.nvm/versions/node/v22.17.0/bin/node
mkdir -p $C; $PY director.py 30 $C/frames.json >/dev/null
IDS=$(for s in "$@"; do $PY -c "print(int(round($s*30)))"; done)
for i in $IDS; do f=$(printf %05d $i); rm -f $C/fg/$f.* $C/bg/$f.* $C/jpg/$f.jpg; done
while pgrep -x Blender >/dev/null; do sleep 20; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python actor.py -- $C/frames.json 100 $C/fg $W/env.png $IDS > $C/blender.log 2>&1 </dev/null || { tail -n 25 $C/blender.log; exit 1; }
nice -n 10 $NODE render.js $C/frames.json $C/bg 1080 6 $C/fg $IDS >/dev/null
nice -n 10 $PY post.py $C/frames.json $C/bg $C/jpg $IDS >/dev/null
$PY - $C $IDS <<'P'
import sys
from PIL import Image, ImageDraw
c, ids = sys.argv[1], [int(x) for x in sys.argv[2:]]
cols = min(4, len(ids)); rows = (len(ids) + cols - 1) // cols
W = Image.new("RGB", (720 * cols, 1280 * rows))
for k, i in enumerate(ids):
    im = Image.open(f"{c}/jpg/{i:05d}.jpg").convert("RGB").resize((720, 1280), Image.LANCZOS)
    ImageDraw.Draw(im).text((10, 8), "%.1fs" % (i / 30), fill=(255, 230, 0))
    W.paste(im, ((k % cols) * 720, (k // cols) * 1280))
W.save(c + "/ghep.jpg", quality=90)
P
