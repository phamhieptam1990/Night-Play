#!/bin/sh
# Dựng vài khung mốc (540x960) để soát mô hình: keys.sh <ra.jpg> intro "giây..." body "giây..."
HERE=$(cd "$(dirname "$0")" && pwd); D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/b2
OUT=$1; rm -rf $D/keys; mkdir -p $D/keys
for c in "$2:$3" "$4:$5"; do
  clip=${c%%:*}; secs=${c#*:}; [ -z "$clip" ] && continue
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
    --python "$HERE/render.py" -- $clip 10 50 $D/keys/$clip 0 9999 $secs > $D/keys/$clip.log 2>&1 || { tail -n 20 $D/keys/$clip.log; exit 1; }
  grep "xong" $D/keys/$clip.log
done
n=0; for f in $D/keys/intro/0*.png $D/keys/body/0*.png; do [ -f $f ] && { cp $f $D/keys/s$(printf %02d $n).png; n=$((n+1)); }; done
/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg -y -v error -i $D/keys/s%02d.png \
  -vf "scale=360:-1,tile=$(( n > 7 ? 7 : n ))x$(( (n + 6) / 7 ))" -frames:v 1 $OUT
