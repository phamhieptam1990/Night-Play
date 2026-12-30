#!/bin/sh
# Tờ 8 khung tĩnh cỡ đủ để duyệt: stills3.sh <ra.jpg>
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-5/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
rm -rf $D/raw $D/jpg; mkdir -p $D
while pgrep -x Blender >/dev/null; do sleep 10; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python "$HERE/render.py" -- 30 50 $D/raw 2.0 5.0 9.0 10.7 14.0 16.5 19.5 24.0 29.5 > $D/render.log 2>&1 \
  || { grep -v "^$" $D/render.log | tail -n 20; exit 1; }
"$PY" "$HERE/post.py" 30 $D/raw $D/jpg
mkdir -p $D/sheet; mv $D/jpg/00060.jpg $D/khung-2s.jpg
"$PY" "$HERE/sheet.py" $D/jpg $1 4 540 30
