#!/bin/sh
# Khung tĩnh nửa cỡ rồi ghép tấm: stills.sh <ra.jpg> [giây...]. Khung đã có được giữ; FRESH=1 dựng lại.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/micro-5/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; shift
[ $# -gt 0 ] || set -- 0 3.9 6.1 8.6 10.9 13 15 17.2 21.5 23.4 25.6 28.3
[ -z "$FRESH" ] || for t in "$@"; do n=$(awk "BEGIN{printf \"%05d\", int($t*30+.5)}"); rm -f $D/raw/$n.png; done
mkdir -p $D/raw; rm -rf $D/jpg
while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
  --python-exit-code 1 --python "$HERE/render.py" -- 30 50 $D/raw "$@" > $D/render.log 2>&1 \
  || { grep -v "^$" $D/render.log | tail -n 25; exit 1; }
grep -E "TIME xong|Error" $D/render.log | tail -n 3 || true
mkdir -p $D/sel
rm -f $D/sel/*; for t in "$@"; do n=$(awk "BEGIN{printf \"%05d\", int($t*30+.5)}"); ln -s ../raw/$n.png $D/sel/$n.png; done
"$PY" "$HERE/post.py" 30 $D/sel $D/jpg
"$PY" "$HERE/sheet.py" $D/jpg $OUT ${COLS:-4} ${CW:-540} "$@"
