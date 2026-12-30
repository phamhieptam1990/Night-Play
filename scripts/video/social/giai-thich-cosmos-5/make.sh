#!/bin/sh
# Video 5 Glass Cosmos 3D (bay trên Titan). Chạy lại được, bỏ qua khung đã có (đổi shots/shader thì dùng "lam").
#   make.sh giong            thu giọng + kiểm asr + mốc phụ đề
#   make.sh tinh             12 khung tĩnh 1080x1920 -> khung-1.jpg
#   make.sh lam <giây...>    xoá rồi dựng lại các khung tĩnh đó, ghép lại khung-1.jpg (ONLY=1: không ghép)
#   make.sh nhap             nháp 540x960 15 khung/giây có tiếng + tờ ảnh
#   make.sh net              bản nét 1080x1920 30 khung/giây -> video.mp4 (CHỈ khi đã duyệt)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-5
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-5
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
NODE=/Users/lap60775/.nvm/versions/node/v22.17.0/bin/node
export PYTHONDONTWRITEBYTECODE=1
mkdir -p $D $OUT
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
C=$D/tinh; FPS=30; SCALE=100; WIDTH=1080; SAMPLES=4
[ "$1" = nhap ] && { C=$D/nhap; FPS=15; SCALE=50; WIDTH=540; SAMPLES=3; }
[ "$1" = net ] && C=$D/net
J=$C/frames.json

ids() { for s in "$@"; do "$PY" -c "print(int(round($s*30)))"; done; }
free() { [ $(df -g $D | awk 'NR==2{print $4}') -ge 8 ] || { echo "DỪNG: đĩa dưới 8 GB"; exit 1; }; }
busy() {                       # số tiến trình dựng đang chạy trên cả máy (Blender + Chrome dựng hình)
  b=$(pgrep -x Blender | wc -l)
  c=$(ps ax -o command | grep -- '--headless' | grep 'Google Chrome' | grep -v -- '--type=' | grep -vc grep || true)
  echo $((b + c))
}
slot() { while [ $(busy) -ge 2 ]; do sleep 4; done; }
lock() { while ! mkdir $D/render.lock 2>/dev/null; do kill -0 $(cat $D/render.lock/pid 2>/dev/null) 2>/dev/null || rm -rf $D/render.lock; sleep 10; done; echo $$ > $D/render.lock/pid; }
trap 'if [ "$(cat $D/render.lock/pid 2>/dev/null)" = $$ ]; then rm -rf $D/render.lock; fi' EXIT
batch() {                      # batch <chỉ số...> (tối đa một mẻ)
  free; mkdir -p $C/fg $C/bg
  [ -f $D/env.png ] || "$PY" "$HERE/env.py" $D/env.png
  todo=""; for i in "$@"; do [ -f $C/bg/$(printf %05d $i).jpg ] || todo="$todo $i"; done
  [ -z "$todo" ] && return 0
  lock
  fg=""; for i in $todo; do [ -f $C/fg/$(printf %05d $i).png ] || fg="$fg $i"; done
  if [ -n "$fg" ]; then
    slot
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
      --python-exit-code 1 --python "$HERE/actor.py" -- $J $SCALE $C/fg $D/env.png $fg > $C/blender.log 2>&1 </dev/null \
      || { tail -n 25 $C/blender.log; exit 1; }
  fi
  slot
  nice -n 10 $NODE "$HERE/render.js" $J $C/bg $WIDTH $SAMPLES $C/fg $todo > $C/render.log 2>&1 </dev/null || { tail -n 25 $C/render.log; exit 1; }
  rm -rf $D/render.lock
  grep -i "error" $C/render.log | head -n 3 || true
}
build() {                      # build <chỉ số...>: dựng theo mẻ 30 rồi chèn chữ
  echo "$@" | tr ' ' '\n' | xargs -n 30 | while read chunk; do batch $chunk; done
  todo=""; for i in "$@"; do f=$C/jpg/$(printf %05d $i).jpg; { [ -f $f ] && [ $f -nt $C/bg/$(printf %05d $i).jpg ]; } || todo="$todo $i"; done
  [ -z "$todo" ] || nice -n 10 "$PY" "$HERE/post.py" $J $C/bg $C/jpg $todo >/dev/null
}
director() { mkdir -p $C; (cd "$HERE" && "$PY" director.py $FPS $J >/dev/null); }
stills() { (cd "$HERE" && "$PY" -c "import shots; print(*shots.STILLS)"); }
sheet() { build $(ids $(stills)); "$PY" "$HERE/sheet.py" grid $C/jpg $OUT/khung-1.jpg $(ids $(stills)); echo "XONG $OUT/khung-1.jpg"; }
all() { "$PY" -c "import json;print(*range(len(json.load(open('$J'))['frames'])))"; }
mux() {                        # hai lượt loudnorm -14 LUFS, đỉnh <= -1 dBTP
  $FF -y -v error -framerate $FPS -i $C/jpg/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf 19 -maxrate 16M -bufsize 32M \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $C/ca.mov
  L="loudnorm=I=-14:TP=-1.8:LRA=11"
  $FF -hide_banner -i $C/ca.mov -vn -af $L:print_format=json -f null - 2> $C/loud.txt
  g() { grep "\"$1\"" $C/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -i $C/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $1
  rm -f $C/ca.mov
}
cuts() { (cd "$HERE" && "$PY" -c "import shots as s;print(*[c for c,_ in s.SHOTS[1:]])"); }
case $1 in
  giong) cd "$HERE" && "$PY" voice.py && $ASR asr.py && $ASR align.py --ghi ;;
  tinh) director; sheet ;;
  lam)
    shift; director
    for i in $(ids "$@"); do f=$(printf %05d $i); rm -f $C/fg/$f.png $C/bg/$f.jpg $C/jpg/$f.jpg; done
    build $(ids "$@"); [ -n "$ONLY" ] || sheet ;;
  nhap) director; build $(all); cd "$HERE"; "$PY" sound.py; mux $OUT/nhap-1.mp4
    "$PY" sheet.py seconds $C/jpg $FPS $OUT/anh-tung-giay-nhap.jpg
    "$PY" sheet.py cuts $C/jpg $FPS $OUT/chuyen-canh-nhap.jpg $(cuts); echo "XONG $OUT/nhap-1.mp4" ;;
  net) director; build $(all); cd "$HERE"; "$PY" sound.py; mux $OUT/video.moi.mp4; mv $OUT/video.moi.mp4 $OUT/video.mp4
    "$PY" sheet.py seconds $C/jpg 30 $OUT/anh-tung-giay.jpg; "$PY" qa.py $C; echo "XONG $OUT/video.mp4" ;;
  *) echo "make.sh giong|tinh|lam <giây...>|nhap|net"; exit 1 ;;
esac
