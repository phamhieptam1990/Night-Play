#!/bin/bash
# Đẩy clip giọng sinh sẵn Ngoại Ngữ lên R2 (nightplay-voice, tiền tố ngoaingu/). Chạy lại được: tệp đã có trong r2-done.txt bị bỏ qua.
# Dùng:
#   bash scripts/ngoaingu/voice-pre-r2-push.sh                    # mặc định: en/af-sarah ja/jf-alpha ko/kr
#   bash scripts/ngoaingu/voice-pre-r2-push.sh en/am-michael      # giọng khác: <ngôn ngữ>/<thư mục giọng>
# Chạy nền: nohup scripts/ngoaingu/voice-pre-r2-push.sh > landing/ngoaingu/audio/voice/r2-upload.log 2>&1 & disown
# Biến: PARALLEL (số luồng, mặc định 14). Tệp: r2-done.txt (đã đẩy), r2-errors.log (lỗi), r2-upload.log (nhật ký).
# Index chỉ đẩy khi mọi mp3 của cặp đó đã nằm trong r2-done.txt (còn thiếu thì bỏ qua index, chạy lại sau).
cd "$(dirname "$0")/../.." || exit 1
HERE=scripts/ngoaingu
V=landing/ngoaingu/audio/voice
DONE=$V/r2-done.txt
PAR=${PARALLEL:-14}
PAIRS=("$@")
[ ${#PAIRS[@]} -eq 0 ] && PAIRS=(en/af-sarah ja/jf-alpha ko/kr)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"
touch "$DONE"

# In các mp3 của cặp chưa có trong r2-done.txt
pending() { # $1 = lang, $2 = giọng
  (cd "$V" && find "$1/$2" -name '*.mp3' | LC_ALL=C sort) > "$TMP/all.txt"
  LC_ALL=C sort -u "$DONE" > "$TMP/done.sorted"
  LC_ALL=C comm -23 "$TMP/all.txt" "$TMP/done.sorted"
}

for p in "${PAIRS[@]}"; do
  lang=${p%%/*}; voice=${p#*/}
  [ -d "$V/$lang/$voice" ] || { echo "BỎ QUA $p: không có thư mục $V/$lang/$voice"; continue; }
  pending "$lang" "$voice" > "$TMP/todo.txt"
  echo "START $(date +%T) $p todo=$(wc -l < "$TMP/todo.txt")"
  xargs -P "$PAR" -n 1 "$HERE/voice-pre-r2-put.sh" < "$TMP/todo.txt"
  left=$(pending "$lang" "$voice" | wc -l | tr -d ' ')
  echo "MP3 DONE $(date +%T) $p còn thiếu=$left"
  if [ "$left" -eq 0 ]; then
    "$HERE/voice-pre-r2-put.sh" "index.$lang.$voice.json" && echo "INDEX DONE $(date +%T) index.$lang.$voice.json" \
      && echo ">>> NHỚ: tăng INDEX_VER trong landing/ngoaingu/js/learn/voice-pre-key.js rồi deploy (Cloudflare giữ index 1 năm)."
  else
    echo "CHƯA ĐẨY INDEX $p: còn $left tệp (xem r2-errors.log), chạy lại lệnh sau"
  fi
done
echo FINISHED
