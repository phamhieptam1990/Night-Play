#!/bin/sh
# Khung tĩnh nửa cỡ rồi ghép: stills.sh <ra.jpg> <giây...>. Khung đã có (cùng mã) được bỏ qua.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-7/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; shift
H=$(cd "$HERE" && cat timeline.py common.py eyes.py heart.py hands.py pump.py figure.py wrist.py organs_pulse.py scene.py render.py \
  | shasum | cut -c1-10)
RAW=$D/raw-$H; mkdir -p $RAW
for x in $D/raw-*; do [ "$x" = "$RAW" ] || rm -rf "$x"; done
rm -rf $D/jpg $D/pick; mkdir -p $D/pick
while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python "$HERE/render.py" -- 30 50 $RAW "$@" > $D/render.log 2>&1 || { grep -v "^$" $D/render.log | tail -n 25; exit 1; }
grep -E "TIME xong|Error" $D/render.log | tail -n 3 || true
for s in "$@"; do n=$(printf "%05d" $("$PY" -c "print(int(round($s*30)))")); cp $RAW/$n.png $D/pick/; done
"$PY" "$HERE/post.py" 30 $D/pick $D/jpg
"$PY" "$HERE/sheet.py" $D/jpg $OUT ${COLS:-4} ${CW:-540} 30
