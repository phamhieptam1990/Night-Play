#!/bin/sh
# shoot.sh <id...> : dựng khung tĩnh 3D (một Blender) rồi ghép nền; log gọn
HERE=$(cd "$(dirname "$0")" && pwd)
W=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/dai-1
export PYTHONDONTWRITEBYTECODE=1
while [ $(pgrep -x Blender | wc -l) -ge 1 ]; do sleep 15; done
for i in "$@"; do rm -f $W/still/$i.png; done
nice -n 15 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
  --python-exit-code 1 --python "$HERE/render.py" -- "$@" > $W/render-$1.log 2>&1 < /dev/null \
  || { echo "LỖI kết xuất $*"; grep -v '^WARN' $W/render-$1.log | tail -n 25; exit 1; }
grep '^TIME' $W/render-$1.log
nice -n 15 "$HERE/../../../../tts-server/.venv/bin/python" "$HERE/comp.py" "$@"
