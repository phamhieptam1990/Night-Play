#!/bin/bash
# Tải mp3 giọng thu sẵn lên R2 (bucket nightplay-voice). Chạy từ gốc repo: bash scripts/learn/voice-r2-upload.sh [số luồng, mặc định 16]
# Tệp đã có trên R2 bị ghi đè (an toàn). Cần wrangler đã đăng nhập.
cd "$(dirname "$0")/../.."
( cd shared/audio/voice && find vi en -type f \( -name '*.mp3' -o -name '*.ogg' -o -name '*.wav' \); echo index.json ) | xargs -P "${1:-16}" -n 1 bash scripts/learn/voice-r2-put.sh
echo FINISHED
