#!/bin/bash
# Chạy tiếp sinh giọng sau khi tạm dừng — KHÔNG cần Claude (không tốn quota).
#   bash scripts/ngoaingu/voice-resume.sh        # bật server + sinh tiếp (nhóm ít clip trước)
#   bash scripts/ngoaingu/voice-resume.sh stop   # tạm dừng (dừng sinh + server phụ + watcher)
# Server Kokoro rò bộ nhớ → vòng lặp tự khởi động lại khi bộ nhớ thật >= 3GB (đo bằng top, gồm phần nén/swap).
# Clip đã có được bỏ qua nên chạy lại bao nhiêu lần cũng được. Nhật ký: /tmp/tts-watch.log, /tmp/gen*.log
cd "$(dirname "$0")/../.." || exit 1
V=landing/ngoaingu/audio/voice
G="tts-server/.venv/bin/python scripts/ngoaingu/voice-pre-gen.py"
PL=~/Library/LaunchAgents/vn.nightplay.tts-server.plist

stop_all() {
  pkill -f voice-pre-supervisor.sh; pkill -f "voice-resume-loop"; pkill -f voice-pre-gen.py
  pkill -f "voice-s2-loop"; pkill -f "voice-watch-loop"
  pkill -f "Python tts-server/server.py"   # server phụ (đường dẫn tương đối); server chính do launchd giữ
}
stop_all
[ "$1" = "stop" ] && { echo "Đã tạm dừng sinh giọng (server chính vẫn do launchd giữ)."; exit 0; }

export TTS_KEY=$(/usr/libexec/PlistBuddy -c "Print :EnvironmentVariables:TTS_KEY" "$PL")
mem_mb() { local m; m=$(top -l 1 -pid "$1" -stats mem 2>/dev/null | tail -1 | tr -d ' '); case "$m" in *G) echo 99999;; *M) m=${m%M}; echo ${m%.*};; *) echo 0;; esac; }

# server chính: khởi động lại sạch rồi canh bộ nhớ
launchctl kickstart -k gui/$(id -u)/vn.nightplay.tts-server
nohup bash -c 'exec -a voice-watch-loop bash -c "while true; do for p in \$(pgrep -f \"Python /Users/lap60775/a4b/game/tts-server/server.py\"); do m=\$(top -l 1 -pid \$p -stats mem | tail -1 | tr -d \" \"); case \$m in *G) mb=99999;; *M) mb=\${m%M}; mb=\${mb%.*};; *) mb=0;; esac; [ \${mb:-0} -ge 3000 ] && launchctl kickstart -k gui/$(id -u)/vn.nightplay.tts-server && echo \"\$(date +%T) restart main \$m\" >> /tmp/tts-watch.log; done; sleep 30; done"' >/dev/null 2>&1 &

# server phụ cổng 8797 + vòng canh
nohup bash -c 'exec -a voice-s2-loop bash -c "while true; do PORT=8797 KOKORO_MODEL=kokoro-quant-convinteger.onnx tts-server/.venv/bin/python tts-server/server.py >> /tmp/tts-server2.log 2>&1 & p=\$!; while kill -0 \$p 2>/dev/null; do m=\$(top -l 1 -pid \$p -stats mem | tail -1 | tr -d \" \"); case \$m in *G) mb=99999;; *M) mb=\${m%M}; mb=\${mb%.*};; *) mb=0;; esac; [ \${mb:-0} -ge 3000 ] && { echo \"\$(date +%T) restart s2 \$m\" >> /tmp/tts-watch.log; kill \$p; }; sleep 20; done; sleep 2; done"' >/dev/null 2>&1 &

for i in $(seq 1 40); do curl -s -m2 localhost:8787/health >/dev/null && curl -s -m2 localhost:8797/health >/dev/null && break; sleep 4; done

# Server chính: nhóm nhỏ trước, rồi P1 giọng nam xuôi. Server phụ: P1 Anh nữ rồi P1 giọng nam ngược.
nohup bash -c "exec -a voice-resume-loop bash -c 'for l in readlisten-en-am_michael en-am_michael lesson-en-am_michael situations-en-am_michael p1-ko; do $G $V/danh-sach-\$l.csv --workers 3 >> /tmp/gen6.log 2>&1; done; $G $V/danh-sach-p1-en-am.csv --workers 3 >> /tmp/gen6.log 2>&1'" >/dev/null 2>&1 &
nohup bash -c "TTS_URL=http://127.0.0.1:8797/tts.wav $G $V/danh-sach-p1-en.csv --workers 2 >> /tmp/gen4.log 2>&1; TTS_URL=http://127.0.0.1:8797/tts.wav $G $V/danh-sach-p1-en-am-rev.csv --workers 2 >> /tmp/gen4.log 2>&1" >/dev/null 2>&1 &
echo "Đã chạy tiếp. Xem tiến độ: ls $V/en/am-michael | wc -l   (đích ~ vài nghìn clip nữa)"
