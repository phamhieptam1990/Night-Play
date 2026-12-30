#!/bin/sh
# Ghép bản nét từ cosmos-2/net/jpg: video.mp4, tờ ảnh mỗi giây, kiểm mép ghép/nhấp nháy/khung đứng/phụ đề, bìa.
#   sh final.sh [crf]   (mặc định 21; tệp quá 80 MB thì tăng)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../.." && pwd)
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-2
OUT=/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-2
PY="$ROOT/tts-server/.venv/bin/python"; ASR=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/asr/venv/bin/python
FF=/Users/lap60775/a4b/luu-phien-24-12/cong-cu-video/node_modules/ffmpeg-static/ffmpeg
export PYTHONDONTWRITEBYTECODE=1
Q=$D/net; CRF=${1:-21}
N=$("$PY" -c "import json; print(len(json.load(open('$Q/frames.json'))['frames']))")
i=0; MISS=0; while [ $i -lt $N ]; do [ -f $Q/jpg/$(printf %05d $i).jpg ] || MISS=$((MISS+1)); i=$((i+1)); done
[ $MISS = 0 ] || { echo "THIẾU $MISS/$N khung"; exit 1; }
"$PY" "$HERE/sound.py"
nice -n 10 $FF -y -v error -framerate 30 -i $Q/jpg/%05d.jpg -i $D/mix.wav -c:v libx264 -preset slow -crf $CRF \
  -pix_fmt yuv420p -r 30 -c:a pcm_s24le $Q/ca.mov
L="loudnorm=I=-14:TP=-1.8:LRA=11"
$FF -hide_banner -i $Q/ca.mov -vn -af $L:print_format=json -f null - 2> $Q/loud.txt
g() { grep "\"$1\"" $Q/loud.txt | sed 's/.*: "//; s/".*//'; }
M="$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
$FF -y -v error -i $Q/ca.mov -c:v copy -af "$M,aresample=48000,aformat=channel_layouts=stereo" -ac 2 -c:a aac -b:a 192k \
  -movflags +faststart $OUT/video.mp4
rm -f $Q/ca.mov
$FF -hide_banner -i $OUT/video.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I:|Peak:)" | tr -s ' '
$FF -hide_banner -i $OUT/video.mp4 -map 0:v -f null - 2>&1 | grep -E "Duration|Video:|frame=" | tail -n 3
ls -l $OUT/video.mp4 | awk '{printf "dung lượng %.1f MB\n", $5/1048576}'
"$PY" "$HERE/sheet.py" seconds $Q/jpg 30 $OUT/anh-tung-giay.jpg
(cd "$HERE" && "$PY" checks.py $Q/frames.json $Q/jpg $OUT/chuyen-canh.jpg)
$FF -y -v error -i $OUT/video.mp4 -vn -ac 1 -ar 16000 $Q/am-video.wav
(cd "$HERE" && $ASR align.py $Q/am-video.wav | tail -n 1 && $ASR asr.py $Q/am-video.wav | tail -n 1)
"$PY" "$HERE/cover.py" $Q/bg/00045.jpg $OUT/bia.jpg
echo "XONG $OUT/video.mp4"
