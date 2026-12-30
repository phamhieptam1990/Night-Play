#!/bin/sh
# Video 2 Glass Cosmos 3D (bộ đồ rách). Chạy lại được, bỏ qua khung đã có.
#   make.sh giong           thu giọng + kiểm asr + mốc phụ đề
#   make.sh tinh [--moi]    8 khung tĩnh 1080x1920 -> cosmos-2/khung-1.jpg (--moi: xoá khung tĩnh cũ của mình rồi dựng lại)
#   make.sh nhap            nháp 540x960 15 khung/giây có tiếng -> nhap-1.mp4 + tờ ảnh mỗi giây, chỗ chuyển cảnh, bia.jpg
#                           (đổi director/shader/actor thì xoá thư mục cosmos-2/nhap trước)
#   make.sh net <cảnh...>   khung nét 1080x1920 30 khung/giây của các cảnh đã duyệt (số cảnh trong frames.json), chỉ dựng khung
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-2
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-2
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
NODE=/Users/lap60775/.nvm/versions/node/v22.17.0/bin/node
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
export PYTHONDONTWRITEBYTECODE=1
mkdir -p $D $OUT
env_png() {
  [ -f $D/env.png ] && return
  "$PY" "$HERE/env.py" json $D/env.json; $NODE "$HERE/render.js" $D/env.json $D/env 1080 4 - >/dev/null
  "$PY" "$HERE/env.py" crop $D/env/00000.jpg $D/env.png; rm -rf $D/env $D/env.json
}
# mux <thư mục jpg> <tệp ra>: hai lượt loudnorm -14 LUFS, đỉnh <= -1 dBTP
mux() {
  $FF -y -v error -framerate $FPS -i $1/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 21 \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $Q/ca.mov
  L="loudnorm=I=-14:TP=-1.8:LRA=11"
  $FF -hide_banner -i $Q/ca.mov -vn -af $L:print_format=json -f null - 2> $Q/loud.txt
  g() { grep "\"$1\"" $Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -i $Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $2
  rm -f $Q/ca.mov
  $FF -hide_banner -i $2 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I:|Peak:)" | tr -s ' '
}
case $1 in
  net)
    shift; Q=$D/net; mkdir -p $Q
    "$PY" "$HERE/director.py" 30 $Q/frames.json >/dev/null
    IDS=$("$PY" -c "import json,sys; J=json.load(open('$Q/frames.json')); w=set(map(int,sys.argv[1:])); print(*[i for i,f in enumerate(J['frames']) if f['shot'] in w])" "$@")
    env_png
    while [ "$(pgrep -x Blender | wc -l)" -ge 2 ]; do sleep 15; done
    nice -n 15 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
      --python "$HERE/actor.py" -- $Q/frames.json 100 $Q/fg $D/env.png $(for i in $IDS; do [ -f $Q/fg/$(printf %05d $i).png ] || echo $i; done) 999999 \
      > $Q/blender.log 2>&1 </dev/null || { tail -n 25 $Q/blender.log; exit 1; }
    nice -n 15 $NODE "$HERE/render.js" $Q/frames.json $Q/bg 1080 6 $Q/fg $IDS > $Q/render.log 2>&1 || { tail -n 20 $Q/render.log; exit 1; }
    nice -n 15 "$PY" "$HERE/post.py" $Q/frames.json $Q/bg $Q/jpg $Q/fg $IDS >/dev/null
    echo "XONG net $* ($(echo $IDS | wc -w) khung)" ;;
  nhap)
    Q=$D/nhap2; FPS=15; mkdir -p $Q
    "$PY" "$HERE/director.py" $FPS $Q/frames.json >/dev/null
    env_png
    while [ "$(pgrep -x Blender | wc -l)" -ge 2 ]; do sleep 15; done
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
      --python "$HERE/actor.py" -- $Q/frames.json 50 $Q/fg $D/env.png > $Q/blender.log 2>&1 </dev/null \
      || { tail -n 25 $Q/blender.log; exit 1; }
    nice -n 10 $NODE "$HERE/render.js" $Q/frames.json $Q/bg 540 4 $Q/fg > $Q/render.log 2>&1 || { tail -n 20 $Q/render.log; exit 1; }
    nice -n 10 "$PY" "$HERE/post.py" $Q/frames.json $Q/bg $Q/jpg $Q/fg >/dev/null
    "$PY" "$HERE/sound.py"
    mux $Q/jpg $OUT/nhap-2.mp4
    "$PY" "$HERE/sheet.py" seconds $Q/jpg $FPS $OUT/anh-tung-giay-nhap-2.jpg
    (cd "$HERE" && "$PY" checks.py $Q/frames.json $Q/jpg $OUT/chuyen-canh-nhap-2.jpg)
    echo "XONG $OUT/nhap-2.mp4" ;;
  giong) "$PY" "$HERE/voice.py"; (cd "$HERE" && $ASR asr.py && $ASR align.py --ghi) ;;
  tinh)
    # tinh [--moi] [tên ảnh ghép] [giây...]  (mặc định khung-1, 8 mốc trong director.STILLS)
    shift; MOI=; [ "$1" = --moi ] && { MOI=1; shift; }; NAME=${1:-khung-1}; [ $# -gt 0 ] && shift
    C=$D/tinh-$NAME; [ -n "$MOI" ] && rm -rf $C; mkdir -p $C
    IDS=$("$PY" "$HERE/director.py" 30 $C/frames.json "$@")
    env_png
    while [ "$(pgrep -x Blender | wc -l)" -ge 2 ]; do sleep 15; done
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
      --python "$HERE/actor.py" -- $C/frames.json 100 $C/fg $D/env.png $IDS > $C/blender.log 2>&1 </dev/null \
      || { tail -n 25 $C/blender.log; exit 1; }
    nice -n 10 $NODE "$HERE/render.js" $C/frames.json $C/bg 1080 6 $C/fg $IDS > $C/render.log 2>&1 || { tail -n 20 $C/render.log; exit 1; }
    grep -i "page:" $C/render.log | head -n 8 || true
    nice -n 10 "$PY" "$HERE/post.py" $C/frames.json $C/bg $C/jpg $C/fg $IDS >/dev/null
    "$PY" "$HERE/sheet.py" grid $C/jpg $OUT/$NAME.jpg
    echo "XONG $OUT/$NAME.jpg" ;;
  *) echo "make.sh giong|tinh [--moi]|nhap|net <cảnh...>"; exit 1 ;;
esac
