#!/bin/sh
# Khung tĩnh: stills.sh [thư mục con] [tỉ lệ %] [giây...]  -> <trung gian>/<thư mục con>/*.png
HERE=$(cd "$(dirname "$0")" && pwd); D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-9/${1:-still}; S=${2:-50}; shift 2
rm -rf $D; mkdir -p $D
while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
PYTHONDONTWRITEBYTECODE=1 nice -n 15 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec \
  --python-exit-code 1 --python "$HERE/render.py" -- 30 $S $D "$@" 2>&1 | grep -E "Error|rror:|line [0-9]|Trace|TIME xong" | head -30
