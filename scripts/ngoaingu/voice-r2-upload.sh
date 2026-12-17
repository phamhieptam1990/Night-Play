#!/bin/bash
# Đẩy clip giọng sinh sẵn Ngoại Ngữ lên R2 (nightplay-voice, tiền tố ngoaingu/). Chạy lại được: ghi sổ tệp đã đẩy vào voice/.r2-done.txt.
# Dùng: bash scripts/ngoaingu/voice-r2-upload.sh [số luồng, mặc định 12]
export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"
cd "$(dirname "$0")/../.."
V=landing/ngoaingu/audio/voice; DONE=$V/.r2-done.txt; touch "$DONE"
export V DONE
comm -23 <( cd $V && find en ja ko -type f -name '*.mp3' | LC_ALL=C sort ) <( LC_ALL=C sort -u "$DONE" ) > "$V/.r2-todo.txt"
echo "cần đẩy: $(wc -l < $V/.r2-todo.txt) mp3"
put() { f="$1"; for t in 1 2 3; do ./node_modules/.bin/wrangler r2 object put "nightplay-voice/ngoaingu/$f" --file "$V/$f" --content-type audio/mpeg --remote >/dev/null 2>&1 && { echo "$f" >> "$DONE"; return 0; }; sleep 2; done; echo "LỖI $f"; }
export -f put
xargs -P "${1:-12}" -I{} bash -c 'put {}' < "$V/.r2-todo.txt"
# index luôn ghi đè
for i in $V/index.*.json; do b=$(basename $i); case $b in index._test*) continue;; esac
  ./node_modules/.bin/wrangler r2 object put "nightplay-voice/ngoaingu/$b" --file "$i" --content-type application/json --cache-control "public, max-age=300" --remote >/dev/null 2>&1 || echo "LỖI $b"; done
echo FINISHED
