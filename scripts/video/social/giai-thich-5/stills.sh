#!/bin/sh
# Khung tĩnh nửa cỡ rồi ghép một tấm: stills.sh <ra.jpg> <giây...>  (giây 2.0 luôn dựng kèm cho ô định vị)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-5/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; shift
rm -rf $D/raw $D/jpg; mkdir -p $D
while pgrep -x Blender >/dev/null; do sleep 20; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python "$HERE/render.py" -- 30 50 $D/raw "$@" 2.0 > $D/render.log 2>&1 || { grep -v "^$" $D/render.log | tail -n 25; exit 1; }
grep -E "TIME|Error" $D/render.log | tail -n 3
"$PY" "$HERE/post.py" 30 $D/raw $D/jpg
"$PY" "$HERE/sheet.py" $D/jpg $OUT 4 540 30
