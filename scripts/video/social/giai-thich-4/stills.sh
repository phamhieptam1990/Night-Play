#!/bin/sh
# Khung thử: stills.sh <ra.jpg> <tỉ lệ %> <giây...>
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-4/stills
OUT=$1; SCALE=$2; shift 2
export PYTHONDONTWRITEBYTECODE=1
rm -rf $D; mkdir -p $D/raw/main $D/raw/pre
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python "$HERE/render.py" -- main 30 $SCALE $D/raw/main "$@" > $D/render.log 2>&1 < /dev/null || { tail -n 25 $D/render.log; exit 1; }
for f in $D/raw/main/*.png; do cp $f $D/raw/pre/; done
"$ROOT/tts-server/.venv/bin/python" "$HERE/post.py" 30 $D/raw $D/jpg
"$ROOT/tts-server/.venv/bin/python" "$HERE/sheet.py" $D/jpg $OUT 6 360 30
grep TIME $D/render.log | tail -n 1
