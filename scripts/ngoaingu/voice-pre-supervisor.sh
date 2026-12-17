#!/bin/bash
# Giám sát sinh giọng sẵn Ngoại Ngữ: tự phục hồi khi tts-server chết. Chạy:
#   nohup scripts/ngoaingu/voice-pre-supervisor.sh > /dev/null 2>&1 & disown
# Nhật ký: landing/ngoaingu/audio/voice/supervisor.log (cuối có DONE / DONE_PARTIAL n). Env: MAX_ROUNDS (20), WAIT (60), WORKERS (2), TTS_URL.
cd "$(dirname "$0")/../.." || exit 1
V=landing/ngoaingu/audio/voice
LOG=$V/supervisor.log
PY=tts-server/.venv/bin/python
NODE=${NODE:-/Users/lap60775/.nvm/versions/node/v18.20.8/bin/node}
[ -x "$NODE" ] || NODE=node
export TTS_KEY=$(/usr/libexec/PlistBuddy -c "Print :EnvironmentVariables:TTS_KEY" ~/Library/LaunchAgents/vn.nightplay.tts-server.plist 2>/dev/null)
HEALTH=$(echo "${TTS_URL:-http://127.0.0.1:8787/tts.wav}" | sed 's#/[^/]*$#/health#')
MAX_ROUNDS=${MAX_ROUNDS:-20}; WAIT=${WAIT:-60}; WORKERS=${WORKERS:-2}
# thứ tự ưu tiên: P0 mặc định en→ja→ko, lesson, situations, readlisten, am_michael P0; rồi P1 en→ja→ko→am_michael
STEPS=${STEPS:-"en-af_sarah ja-jf_alpha ko-KR lesson-en-af_sarah lesson-ja-jf_alpha lesson-ko-KR situations-en-af_sarah situations-ja-jf_alpha situations-ko-KR readlisten-en-af_sarah en-am_michael lesson-en-am_michael situations-en-am_michael readlisten-en-am_michael p1-en p1-ja p1-ko p1-en-am"}
log() { echo "$(date '+%F %T') $*" >> "$LOG"; }
health_wait() { # đợi /health 200 tối đa 10 phút
  for _ in $(seq 120); do [ "$(curl -s -m5 -o /dev/null -w '%{http_code}' "$HEALTH")" = 200 ] && return 0; sleep 5; done; return 1; }
missing() { total=0; for c in $STEPS; do n=$($PY scripts/ngoaingu/voice-pre-gen.py $V/danh-sach-$c.csv --missing 2>/dev/null); total=$((total + ${n:-0})); done; echo $total; }
SKIPN() { [ -f $V/voice-pre-skip.txt ] && sort -u $V/voice-pre-skip.txt | wc -l | tr -d " " || echo 0; }
log "== supervisor bắt đầu pid $$"
find $V -name '*.part' -delete; find $V -name '*.mp3' -size 0 -delete
for r in $(seq $MAX_ROUNDS); do
  for c in $STEPS; do
    n=$($PY scripts/ngoaingu/voice-pre-gen.py $V/danh-sach-$c.csv --missing 2>/dev/null)
    [ "${n:-0}" = 0 ] && continue
    health_wait || { log "vòng $r: tts-server không lên sau 10 phút, bỏ qua $c"; continue; }
    log "vòng $r · $c · thiếu $n"
    $PY scripts/ngoaingu/voice-pre-gen.py $V/danh-sach-$c.csv --workers $WORKERS 2>&1 | tail -1 >> "$LOG"
    $NODE scripts/ngoaingu/voice-pre-index.js > /dev/null 2>&1
  done
  m=$(missing); log "vòng $r xong · còn thiếu thật $m"
  if [ "$m" = 0 ]; then log "DONE (bỏ qua $(SKIPN) clip lỗi riêng)"; exit 0; fi
  sleep $WAIT
done
m=$(missing); log "DONE_PARTIAL $m"
