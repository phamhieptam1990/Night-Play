#!/bin/bash
# chạy lần lượt mọi robot ở mọi cỡ; mỗi lượt một dòng vào $OUT/ket-qua.txt. Dùng: run-all.sh [nhóm: b05 b20 sotay b09 extra]
export NODE_PATH=${NODE_PATH:-/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules} OUT=${OUT:-/Users/lap60775/a4b/luu-phien-24-12/th-kiem}
mkdir -p "$OUT"; cd "$(dirname "$0")"
SIZES=("375 553 1 m" "390 844 1 tall" "375 553 4 fs4" "844 390 1 ls" "1440 900 1 pc" "768 1024 1 ip768" "1024 768 1 ip1024" "820 1180 1 ip820" "1366 1024 1 ip1366" "1280 720 1 pc1280" "1920 1080 1 pc1920")
# chọn cỡ: CO="m ip1024 pc1920" run-all.sh b05
if [ -n "$CO" ]; then S2=(); for z in "${SIZES[@]}"; do [[ " $CO " == *" ${z##* } "* ]] && S2+=("$z"); done; SIZES=("${S2[@]}"); fi
line() { echo "$1 $2 :: $(grep -E '^\{|fail' <<<"$3" | head -3 | cut -c1-420)" >> "$OUT/ket-qua.txt"; }
for g in "$@"; do
  case $g in
    b05|b20|b09) s=walk-$g.js; [ $g = b05 ] && s=walk.js
      for z in "${SIZES[@]}"; do line $g "$z" "$(node $s $z 2>&1)"; done ;;
    sotay) for b in b05 b20 b09; do for z in "375 553 4 sfs4" "390 844 1 st" "768 1024 1 ips768" "1440 900 1 spc"; do
      line sotay-$b "$z" "$(node sotay.js $b $z 2>&1)"; done; done ;;
    extra) for f in extra.js extra-b20.js extra-b09.js; do echo "$f :: $(node $f 2>&1 | tail -3 | tr '\n' ' ' | cut -c1-600)" >> "$OUT/ket-qua.txt"; done ;;
  esac
done
echo XONG >> "$OUT/ket-qua.txt"
