#!/bin/bash
# Tải MỘT tệp giọng lên R2 (dùng bởi voice-r2-upload.sh). $1 = đường dẫn tương đối trong shared/audio/voice
export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"
cd "$(dirname "$0")/../.."
f="$1"; ct=audio/mpeg; case "$f" in *.json) ct=application/json;; *.ogg) ct=audio/ogg;; *.wav) ct=audio/wav;; esac
for t in 1 2 3; do ./node_modules/.bin/wrangler r2 object put "nightplay-voice/$f" --file "shared/audio/voice/$f" --content-type "$ct" --remote >/dev/null 2>&1 && exit 0; sleep 2; done
echo "LỖI $f"
