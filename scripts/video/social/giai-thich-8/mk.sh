#!/bin/sh
# Dựng lại model.blend
cd "$(dirname "$0")"; while [ $(pgrep -x Blender | wc -l) -ge 2 ]; do sleep 15; done
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 --python model.py 2>&1 | grep -E "Error|XONG|line " | cut -c1-120
