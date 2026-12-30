# Chờ tới khi cả máy còn dưới 2 tiến trình dựng (Blender + Chrome không giao diện).
busy() { echo $(( $(pgrep -x Blender | wc -l) + $(ps ax -o command | grep -E "MacOS/Google Chrome( for Testing)? .*(--headless|--enable-automation|--allow-pre-commit-input)" | grep -v grep | grep -vc -- "--type=") )); }
wait_slot() { while [ $(busy) -ge 2 ]; do sleep 3; done; }
