#!/bin/sh
# Dựng Video 9 (sỏi amidan). make.sh giong | nhap | net | ghep-nhap | ghep-net  (khung đã có được bỏ qua)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/human-9
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/video-9
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
export PYTHONDONTWRITEBYTECODE=1
case $1 in *nhap) Q=nhap; FPS=15; SCALE=50 ;; *) Q=net; FPS=30; SCALE=100 ;; esac
H=$(cd "$HERE" && cat timeline.py kit.py mouth.py head.py cutset.py cuttonsil.py sets.py germs.py inside.py portal.py scene.py render.py \
| shasum | cut -c1-10)
RAW=$D/$Q/raw-$H; mkdir -p $D/$Q $OUT $RAW

render() {
  "$PY" - "$HERE" $FPS <<'P' > $D/$Q/list.txt
import sys; sys.path.insert(0, sys.argv[1]); import timeline as tl
fps = float(sys.argv[2]); n = int(round(tl.DUR * fps))
for i in range(0, n, 90): print(" ".join("%.5f" % (x / fps) for x in range(i, min(n, i + 90))))
P
  while read secs; do
    while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
    nice -n 15 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
      --python-exit-code 1 --python "$HERE/render.py" -- $FPS $SCALE $RAW $secs >> $D/$Q/render.log 2>&1 < /dev/null \
      || { echo "LỖI kết xuất"; tail -n 20 $D/$Q/render.log; exit 1; }
  done < $D/$Q/list.txt
  grep "xong" $D/$Q/render.log | tail -n 2
}
assemble() {
  "$PY" "$HERE/sound.py"
  rm -rf $D/$Q/jpg; "$PY" "$HERE/post.py" $FPS $RAW $D/$Q/jpg
  if [ $Q = nhap ]; then SIZE="-vf scale=540:960"; NAME=$OUT/nhap.mp4; else SIZE=""; NAME=$OUT/${RA:-video.mp4}; fi
  $FF -y -v error -threads 3 -framerate $FPS -i $D/$Q/jpg/%05d.jpg -i $D/mix.wav $SIZE -c:v libx264 -preset slow -crf 19 \
    -pix_fmt yuv420p -r $FPS -c:a pcm_s24le $D/$Q/ca.mov
  # hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
  L="loudnorm=I=-14:TP=-1.6:LRA=11"
  $FF -hide_banner -i $D/$Q/ca.mov -vn -af $L:print_format=json -f null - 2> $D/$Q/loud.txt
  g() { grep "\"$1\"" $D/$Q/loud.txt | sed 's/.*: "//; s/".*//'; }
  M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  $FF -y -v error -threads 3 -i $D/$Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
    -movflags +faststart $NAME
  rm -f $D/$Q/ca.mov
  "$PY" "$HERE/seconds.py" $D/$Q/jpg $FPS $OUT/anh-tung-giay$([ $Q = nhap ] && echo -nhap).jpg
  echo "XONG $NAME"
}
case $1 in
  giong) "$PY" "$HERE/voice.py"; (cd "$HERE" && $ASR asr.py && $ASR align.py --ghi) ;;
  nhap|net) rm -f $D/$Q/render.log; render; assemble ;;
  ghep-*) assemble ;;
  *) echo "make.sh giong|nhap|net|ghep-nhap|ghep-net"; exit 1 ;;
esac
