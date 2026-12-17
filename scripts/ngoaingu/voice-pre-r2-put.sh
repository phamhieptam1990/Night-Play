#!/bin/bash
# Đẩy 1 tệp lên R2 (nightplay-voice, tiền tố ngoaingu/). Gọi bởi voice-pre-r2-push.sh qua xargs; không chạy tay trừ khi đẩy lẻ.
# Dùng: bash scripts/ngoaingu/voice-pre-r2-put.sh <đường dẫn tương đối trong landing/ngoaingu/audio/voice/>
# Thành công → ghi vào r2-done.txt; thất bại sau 4 lần → ghi vào r2-errors.log.
export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
V=$REPO/landing/ngoaingu/audio/voice
DONE=$V/r2-done.txt
ERR=$V/r2-errors.log
f="$1"
ct=audio/mpeg; cc='public, max-age=31536000, immutable'
case "$f" in *.json) ct=application/json; cc='public, max-age=300';; esac
cd "$REPO" || exit 1
for t in 1 2 3 4; do
  ./node_modules/.bin/wrangler r2 object put "nightplay-voice/ngoaingu/$f" --file "$V/$f" --content-type "$ct" --cache-control "$cc" --remote >/dev/null 2>&1 && { echo "$f" >> "$DONE"; exit 0; }
  sleep 2
done
echo "LỖI $f" >> "$ERR"
