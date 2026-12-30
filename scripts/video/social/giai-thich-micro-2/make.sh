#!/bin/sh
# Dựng Video Micro 2 (DNA). make.sh nhap | net | ghep-nhap | ghep-net  (chia đoạn, chạy lại được, một Blender một lúc)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/micro-2
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/micro-2
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"
export PYTHONDONTWRITEBYTECODE=1
case $1 in *nhap) Q=nhap; FPS=15; SCALE=34 ;; *) Q=net; FPS=30; SCALE=100 ;; esac
mkdir -p $D/$Q $OUT

render() {
  for clip in cell tall dna fold twins; do
    "$PY" - "$HERE" $FPS $clip <<'P' > $D/$Q/list-$clip.txt
import sys; sys.path.insert(0, sys.argv[1]); import timeline as tl
fps = float(sys.argv[2]); f = tl.frames(sys.argv[3], fps)
for i in range(0, len(f), 90): print(" ".join("%.5f" % (x / fps) for x in f[i:i + 90]))
P
    while read secs; do
      while pgrep -x Blender >/dev/null; do sleep 20; done
      nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
        --python-exit-code 1 --python "$HERE/render.py" -- $clip $FPS $SCALE $D/$Q/raw/$clip $secs >> $D/$Q/render.log 2>&1 < /dev/null \
        || { echo "LỖI kết xuất"; tail -n 20 $D/$Q/render.log; exit 1; }
    done < $D/$Q/list-$clip.txt
  done
  grep "xong" $D/$Q/render.log | tail -n 4
}
assemble() {
  "$PY" "$HERE/sound.py"
  rm -rf $D/$Q/jpg; "$PY" "$HERE/post.py" $FPS $D/$Q/raw $D/$Q/jpg
  $FF -y -v error -framerate $FPS -i $D/$Q/jpg/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 18 \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/ca.mov
  # hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
  L="loudnorm=I=-14:TP=-1.6:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  NAME=$OUT/video.mp4; [ $Q = nhap ] && NAME=$D/nhap/nhap.mp4
  $FF -y -v error -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $NAME
  echo "XONG $NAME"
}
case $1 in
  nhap) rm -f $D/$Q/render.log; render; assemble ;;
  net) rm -f $D/$Q/render.log; render; assemble ;;
  ghep-*) assemble ;;
  *) echo "make.sh nhap|net|ghep-nhap|ghep-net"; exit 1 ;;
esac
