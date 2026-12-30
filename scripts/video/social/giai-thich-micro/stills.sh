#!/bin/sh
# Khung tĩnh để duyệt: stills.sh <ra.jpg> <giây...>   (nửa cỡ, qua đủ hậu kỳ)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); PY=/Users/lap60775/a4b/game/tts-server/.venv/bin/python
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/micro-1/stills; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; shift; rm -rf $D; mkdir -p $D
"$PY" - "$HERE" "$@" > $D/want.txt <<'P'
import sys; sys.path.insert(0, sys.argv[1]); import timeline as tl
for clip in ("hand", "micro"):
    have = set(tl.frames(clip, 30))
    print(clip, *[x for x in sys.argv[2:] if int(round(float(x) * 30)) in have])
P
while read clip secs; do
  [ -z "$secs" ] && continue
  nice /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
    --python "$HERE/render.py" -- $clip 30 50 $D/raw-$clip $secs > $D/$clip.log 2>&1 || { tail -n 25 $D/$clip.log; exit 1; }
  grep "TIME $clip xong" $D/$clip.log
done < $D/want.txt
"$PY" "$HERE/sheet.py" $OUT "$@"
