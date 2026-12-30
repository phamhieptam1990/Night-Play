#!/bin/sh
# Khung tĩnh cỡ nhỏ rồi ghép một tấm để duyệt: stills.sh <ra.jpg> <tỉ lệ %> <giây...>
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-3/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; SCALE=$2; shift 2
rm -rf $D/raw $D/jpg; mkdir -p $D
for clip in hand vessel; do
  secs=$("$PY" -c "import sys; sys.path.insert(0, sys.argv[1]); import timeline as tl
ok = lambda c, t: (t < tl.IN[1] or t >= tl.OUT[0]) if c == 'hand' else tl.IN[0] <= t < tl.OUT[1]
print(' '.join(x for x in sys.argv[3:] if ok(sys.argv[2], float(x))))" "$HERE" $clip "$@")
  [ -z "$secs" ] && continue
  while pgrep -x Blender >/dev/null; do sleep 20; done
  nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
    --python "$HERE/render.py" -- $clip 30 $SCALE $D/raw/$clip $secs > $D/$clip.log 2>&1 || { grep -v "^$" $D/$clip.log | tail -n 25; exit 1; }
  grep -E "xong|VẠCH|Error" $D/$clip.log | head -5
done
"$PY" "$HERE/post.py" 30 $D/raw $D/jpg
"$PY" "$HERE/sheet.py" $D/jpg $OUT 5 432
