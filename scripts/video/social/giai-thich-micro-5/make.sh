#!/bin/sh
# Dựng Video Micro 5. make.sh nhap | net | ghep-nhap | ghep-net. Khung đã có được bỏ qua (chạy lại được);
# đổi mã cảnh thì tự xoá khung raw của góc đó trước khi chạy lại.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/micro-5
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/micro-5
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"; export PYTHONDONTWRITEBYTECODE=1
case $1 in *nhap) Q=nhap; FPS=15; SCALE=50 ;; *) Q=net; FPS=30; SCALE=100 ;; esac
mkdir -p $D/$Q $OUT

render() {
  # mỗi dòng: một góc máy, tối đa 60 khung một lượt Blender
  "$PY" - "$HERE" $FPS <<'P' > $D/$Q/list.txt
import sys; sys.path.insert(0, sys.argv[1]); import timeline as tl
fps = float(sys.argv[2]); g = {}
for i in range(int(round(tl.DUR * fps))): g.setdefault(tl.state(i / fps)["shot"], []).append("%.5f" % (i / fps))
for v in g.values():
    for k in range(0, len(v), 60): print(" ".join(v[k:k + 60]))
P
  while read secs; do
    [ $(df -g /Users | awk 'NR==2{print $4}') -ge 8 ] || { echo "DỪNG: đĩa dưới 8 GB"; exit 1; }
    while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
      --python-exit-code 1 --python "$HERE/render.py" -- $FPS $SCALE $D/$Q/raw $secs >> $D/$Q/render.log 2>&1 < /dev/null \
      || { echo "LỖI kết xuất"; tail -n 20 $D/$Q/render.log; exit 1; }
  done < $D/$Q/list.txt
}
assemble() {
  "$PY" "$HERE/sound.py"
  rm -rf $D/$Q/jpg; "$PY" "$HERE/post.py" $FPS $D/$Q/raw $D/$Q/jpg
  if [ $Q = nhap ]; then SIZE="-vf scale=540:960"; NAME=$D/nhap/nhap.mp4; CRF=21; else SIZE=""; NAME=$OUT/video.mp4; CRF=19; fi
  $FF -y -v error -framerate $FPS -i $D/$Q/jpg/%05d.jpg -i $D/mix.wav $SIZE -c:v libx264 -preset slow -crf $CRF \
    -maxrate 18M -bufsize 36M -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/ca.mov
  # hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
  L="loudnorm=I=-14:TP=-1.6:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $NAME
  rm -f $D/$Q/ca.mov
  if [ $Q = nhap ]; then "$PY" "$HERE/seconds.py" $D/$Q/jpg $FPS $D/nhap/anh-tung-giay.jpg
  else "$PY" "$HERE/seconds.py" $D/$Q/jpg $FPS $OUT/anh-tung-giay.jpg; fi
  "$PY" "$HERE/check_loop.py" $D/$Q/jpg
  echo "XONG $NAME"
}
case $1 in
  nhap|net) render; assemble ;;
  ghep-*) assemble ;;
  *) echo "make.sh nhap|net|ghep-nhap|ghep-net"; exit 1 ;;
esac
