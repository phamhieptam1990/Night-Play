#!/bin/sh
# Dựng Video 4 (bạch cầu rượt vi khuẩn). make.sh thu | nhap | net | ghep-thu | ghep-nhap | ghep-net  (chạy lại được)
# net: ra video-4/human/video.mp4 và video-4/micro/video.mp4
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-4
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-4
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"
export PYTHONDONTWRITEBYTECODE=1
case $1 in *thu) Q=thu; FPS=10; SCALE=20 ;; *nhap) Q=nhap; FPS=15; SCALE=34 ;; *) Q=net; FPS=30; SCALE=100 ;; esac
mkdir -p $D/$Q $OUT

render() {
  for clip in main pre; do
    while pgrep -x Blender >/dev/null; do sleep 20; done
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
      --python-exit-code 1 --python "$HERE/render.py" -- $clip $FPS $SCALE $D/$Q/raw/$clip >> $D/$Q/render.log 2>&1 < /dev/null \
      || { echo "LỖI kết xuất"; tail -n 20 $D/$Q/render.log; exit 1; }
  done
  grep "xong" $D/$Q/render.log | tail -n 4
}
# mux <thư mục khung jpg> <tệp ra>: ghép hình + mix.wav, hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
mux() {
  $FF -y -v error -framerate $FPS -i $1/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 18 \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/ca.mov
  L="loudnorm=I=-14:TP=-1.6:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $2
  rm -f $D/$Q/ca.mov
  echo "XONG $2"
}
# build <tên kênh> <thư mục jpg> <tệp ra>
build() { rm -rf $2; "$PY" "$HERE/post.py" $FPS $D/$Q/raw $2 "$1"; mux $2 $3; }
assemble() {
  "$PY" "$HERE/sound.py"
  case $Q in
    net)  # một lần dựng hình, hai kênh
      mkdir -p $OUT/human $OUT/micro
      build "Glass Human 3D" $D/$Q/jpg-human $OUT/human/video.mp4
      build "Glass Micro 3D" $D/$Q/jpg-micro $OUT/micro/video.mp4 ;;
    *)    # nháp chỉ cần một bản; đổi tên kênh: KENH="Glass Micro 3D" make.sh ghep-nhap
      build "${KENH:-Glass Human 3D}" $D/$Q/jpg $D/$Q/$Q.mp4 ;;
  esac
}
case $1 in
  thu|nhap|net) rm -f $D/$Q/render.log; render; assemble ;;
  ghep-*) assemble ;;
  *) echo "make.sh thu|nhap|net|ghep-*"; exit 1 ;;
esac
