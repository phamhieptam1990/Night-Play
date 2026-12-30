#!/bin/sh
# make.sh giong | hinh | nhap | net | kiem   (video dài 1)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/dai-1
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/dai-1
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
export PYTHONDONTWRITEBYTECODE=1
renice -n 15 -p $$ >/dev/null   # mọi việc con chạy nice 15, lần lượt
mkdir -p $D/voice $D/still $D/seg $OUT
case $1 in
  giong)
    "$PY" "$HERE/mkscript.py"; "$PY" "$HERE/voice.py"
    (cd "$HERE" && $ASR align.py --ghi 2>&1 | grep -v Warn | tail -6 && $ASR asr.py 2>&1 | grep -v Warn | tail -9) ;;
  hinh)
    "$HERE/shoot.sh" a b c d e f g h i ;;
  nhap|net)
    # nhap: 960x540 15 hình/giây; net: 1920x1080 30 hình/giây, dựng-ghép-xoá theo từng cảnh (build.py).
    if [ $1 = net ]; then R=1920x1080; F=30; NAME=video.mp4; else R=960x540; F=15; NAME=nhap.mp4; fi
    while [ $(pgrep -x Blender | wc -l) -ge 1 ]; do sleep 15; done
    if [ $1 = net ]; then
      (cd "$HERE" && "$PY" build.py $2 $3)
      if [ -n "$2" ]; then exit 0; fi
    else
      /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
        --python "$HERE/anim.py" -- $R $F 12 > $D/anim-$1.log 2>&1 < /dev/null || { echo "LỖI hoạt hình"; tail -n 25 $D/anim-$1.log; exit 1; }
      "$PY" "$HERE/video.py" $R $F
    fi
    "$PY" "$HERE/sound.py"
    $FF -y -v error -f concat -safe 0 -i $D/seg/${R}_$F/list.txt -c copy $D/seg/all-$1.mp4
    # hai lượt loudnorm: -14 LUFS, đỉnh <= -1 dBTP
    L="loudnorm=I=-14:TP=-2.0:LRA=11"
    $FF -hide_banner -i $D/mix.wav -af $L:print_format=json -f null - 2> $D/loud.txt
    g() { grep "\"$1\"" $D/loud.txt | sed 's/.*: "//; s/".*//'; }
    M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh)"
    $FF -y -v error -i $D/seg/all-$1.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy \
      -af "$M:offset=$(g target_offset):linear=true,aresample=48000,alimiter=limit=0.76:level=false:attack=2:release=40,aformat=channel_layouts=stereo" \
      -ac 2 -c:a aac -b:a 192k -shortest -movflags +faststart $OUT/$NAME
    rm -f $D/seg/all-$1.mp4
    echo "XONG $OUT/$NAME" ;;
  kiem) "$PY" "$HERE/check.py" $2; "$PY" "$HERE/sheet.py" $([ "$2" = net ] && echo $OUT/video.mp4) ;;
  *) echo "make.sh giong|hinh|nhap|net|kiem"; exit 1 ;;
esac
