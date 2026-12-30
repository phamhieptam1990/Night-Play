#!/bin/sh
# Khung tĩnh để duyệt (nửa cỡ, mỗi ô 540x960): khung.sh <ra.jpg> [giây...]
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/micro-4/stills
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
OUT=$1; shift
[ $# -gt 0 ] || set -- 5 9 13 15.5 18 21 22.5 23.5
rm -rf $D/raw $D/jpg $D/top.png; mkdir -p $D
[ -z "$(ls $D/raw 2>/dev/null)" ] || { echo "chưa xoá được khung cũ"; exit 1; }
blender() {
  while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 10; done
  nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
    --python-exit-code 1 "$@" > $D/render.log 2>&1 || { grep -v "^$" $D/render.log | tail -n 25; exit 1; }
}
blender --python "$HERE/render.py" -- 30 50 $D/raw "$@" 0
blender --python "$HERE/mite_top.py" -- $D/top.png
"$PY" "$HERE/post.py" 30 $D/raw $D/jpg
"$PY" "$HERE/khung.py" $D $OUT "$@"
