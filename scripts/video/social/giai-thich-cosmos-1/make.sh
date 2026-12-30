#!/bin/sh
# Video 1 Glass Cosmos 3D (rơi vào hố đen). Chạy lại được, bỏ qua khung đã có (đổi director/shader thì xoá thư mục khung).
#   make.sh giong                 thu giọng + kiểm asr + mốc phụ đề
#   make.sh tinh <giây...>        khung tĩnh 540x960 -> cosmos-1/khung-dep.jpg
#   make.sh nhap                  bản nháp 540x960 15 khung/giây + tờ ảnh mỗi giây
#   make.sh net                   bản nét 1080x1920 30 khung/giây (CHỈ chạy sau khi được duyệt)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-1
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-1
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
NODE=/Users/lap60775/.nvm/versions/node/v22.17.0/bin/node
export PYTHONDONTWRITEBYTECODE=1
mkdir -p $D $OUT
V=-2                                   # vòng nháp: tên tệp giao, giữ bản vòng trước
case $1 in net) Q=net; FPS=30; SCALE=100; W=1080; SAMPLES=6 ;; *) Q=nhap; FPS=15; SCALE=50; W=540; SAMPLES=4 ;; esac
J=$D/$Q/frames.json

director() { mkdir -p $D/$Q; "$PY" "$HERE/director.py" $FPS $J; }
# env: ảnh phản chiếu cho kính mũ (dựng một lần)
env_png() {
  [ -f $D/env.png ] && return
  "$PY" "$HERE/env.py" json $D/env.json; $NODE "$HERE/render.js" $D/env.json $D/env 720 6 -
  "$PY" "$HERE/env.py" crop $D/env/00000.jpg $D/env.png; rm -rf $D/env $D/env.json
}
# layers [chỉ số...]: lớp diễn viên (Blender), một tiến trình một lúc
layers() {
  env_png
  while pgrep -x Blender >/dev/null; do sleep 20; done
  nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
    --python-exit-code 1 --python "$HERE/actor.py" -- $J $SCALE $D/$Q/fg $D/env.png "$@" > $D/$Q/blender.log 2>&1 < /dev/null \
    || { tail -n 25 $D/$Q/blender.log; exit 1; }
  grep TIME $D/$Q/blender.log | tail -n 2 || true
}
compose() { nice -n 10 $NODE "$HERE/render.js" $J $D/$Q/bg $W $SAMPLES $D/$Q/fg "$@"; }
# mux <thư mục jpg> <tệp ra>: hai lượt loudnorm -14 LUFS, đỉnh <= -1 dBTP
mux() {
  $FF -y -v error -framerate $FPS -i $1/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 19 \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/ca.mov
  L="loudnorm=I=-14:TP=-1.8:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $2
  rm -f $D/$Q/ca.mov
}
video() {
  director; layers; compose
  "$PY" "$HERE/post.py" $J $D/$Q/bg $D/$Q/jpg
  "$PY" "$HERE/sound.py"
  mux $D/$Q/jpg $1
  "$PY" "$HERE/sheet.py" seconds $D/$Q/jpg $FPS $2
  echo "XONG $1"
}
case $1 in
  giong) "$PY" "$HERE/voice.py"; (cd "$HERE" && $ASR asr.py && $ASR align.py --ghi) ;;
  tinh)
    shift; rm -rf $D/tinh; FPS=30; SCALE=50; J=$D/tinh/frames.json; Q=tinh; director
    IDS=$(for s in "$@"; do "$PY" -c "print(int(round($s*30)))"; done)
    layers $IDS; compose $IDS
    "$PY" "$HERE/post.py" $J $D/tinh/bg $D/tinh/jpg $IDS
    "$PY" "$HERE/sheet.py" grid $D/tinh/jpg $OUT/khung-dep$V.jpg ;;
  nhap) video $OUT/nhap$V.mp4 $OUT/anh-tung-giay-nhap$V.jpg ;;
  net) rm -rf $D/nhap $D/tinh    # khung nháp của chính script này: giữ thư mục dưới 3 GB
    video $OUT/video.mp4 $OUT/anh-tung-giay.jpg ;;
  *) echo "make.sh giong|tinh <giây...>|nhap|net"; exit 1 ;;
esac
