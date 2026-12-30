#!/bin/sh
# Dựng lớp nền + diễn viên BẢN NÉT 1080x1920 30 khung/giây cho một số khung, theo từng mẻ 30, từ bản sao mã.
#   net.sh <thư mục mã> <tệp danh sách số khung>      (bỏ qua khung đã có; chạy lại được)
# Khoá $D/render.lock: mỗi lúc chỉ một Blender hoặc một Chrome của video này.
CODE=$1; LIST=$2
D=/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-3; C=$D/net; J=$C/frames.json
NODE=/Users/lap60775/.nvm/versions/node/v22.17.0/bin/node
export PYTHONDONTWRITEBYTECODE=1
mkdir -p $C/fg $C/bg
lock() { while ! mkdir $D/render.lock 2>/dev/null; do kill -0 $(cat $D/render.lock/pid 2>/dev/null) 2>/dev/null || rm -rf $D/render.lock; sleep 10; done; echo $$ > $D/render.lock/pid; }
unlock() { rm -rf $D/render.lock; }
trap unlock EXIT
xargs -n 30 < $LIST | while read chunk; do
  [ $(df -g $D | awk 'NR==2{print $4}') -ge 8 ] || { echo "DỪNG: đĩa dưới 8 GB"; exit 1; }
  todo=""; for i in $chunk; do [ -f $C/bg/$(printf %05d $i).jpg ] || todo="$todo $i"; done
  [ -z "$todo" ] && continue
  lock
  fg=""; for i in $todo; do [ -f $C/fg/$(printf %05d $i).png ] || fg="$fg $i"; done
  if [ -n "$fg" ]; then
    while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
    nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec \
      --python-exit-code 1 --python "$CODE/actor.py" -- $J 100 $C/fg $D/env.png $fg > $C/blender.log 2>&1 </dev/null \
      || { tail -n 25 $C/blender.log; exit 1; }
  fi
  nice -n 10 $NODE "$CODE/render.js" $J $C/bg 1080 4 $C/fg $todo > $C/render.log 2>&1 </dev/null || { tail -n 25 $C/render.log; exit 1; }
  unlock
  echo "$(date +%H:%M:%S) xong mẻ tới $(echo $todo | awk '{print $NF}'), còn đĩa $(df -g $D | awk 'NR==2{print $4}') GB"
done
echo "NÉT XONG $LIST"
