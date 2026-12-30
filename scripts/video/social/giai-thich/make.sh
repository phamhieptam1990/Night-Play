#!/bin/sh
# Dựng Video 1. make.sh nhap | net | ghep-nhap | ghep-net   (kết xuất chia đoạn, chạy lại được, một Blender một lúc)
# Thay riêng đoạn mở đầu: sửa script.json + timeline.intro(), chạy voice.py, xoá b2/<net|nhap>/raw-intro, chạy lại make.sh (khung thân bài giữ nguyên, không dựng lại).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/b2
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-1
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"
export PYTHONDONTWRITEBYTECODE=1
case $1 in *nhap) Q=nhap; FPS=15; SCALE=50 ;; *) Q=net; FPS=30; SCALE=100 ;; esac
mkdir -p $D/$Q $OUT

render() {  # $1 = clip
  i=0
  while [ $i -lt 1200 ]; do
    /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
      --python "$HERE/render.py" -- $1 $FPS $SCALE $D/$Q/raw-$1 $i $((i + 150)) >> $D/$Q/render-$1.log 2>&1 \
      || { echo "LỖI kết xuất $1 từ $i"; tail -n 20 $D/$Q/render-$1.log; exit 1; }
    i=$((i + 150))
  done
}
assemble() {
  "$PY" "$HERE/sound.py" $D
  for c in intro body; do
    "$PY" "$HERE/post.py" $c $FPS $D/$Q/raw-$c $D/$Q/jpg-$c
    $FF -y -v error -framerate $FPS -i $D/$Q/jpg-$c/%05d.jpg -i $D/$c-mix.wav -c:v libx264 -preset slow -crf 18 \
      -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/$c.mov
  done
  printf "file '%s'\nfile '%s'\n" $D/$Q/intro.mov $D/$Q/body.mov > $D/$Q/list.txt
  $FF -y -v error -f concat -safe 0 -i $D/$Q/list.txt -c copy $D/$Q/ca.mov
  # hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
  L="loudnorm=I=-14:TP=-1.6:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  NAME=video-1.mp4; [ $Q = nhap ] && NAME=nhap.mp4
  $FF -y -v error -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k -movflags +faststart $OUT/$NAME
  echo "XONG $OUT/$NAME"
}
case $1 in
  nhap|net) rm -f $D/$Q/render-*.log; render intro; render body; assemble ;;
  ghep-*) assemble ;;
  *) echo "make.sh nhap|net|ghep-nhap|ghep-net"; exit 1 ;;
esac
