#!/bin/sh
# Chụp trước (HEAD ở cổng 8126) / sau (8125) cho các bảng ảnh. NODE_PATH phải trỏ tới puppeteer-core.
cd "$(dirname "$0")"
B="env PD_BASE=http://127.0.0.1:8126"
$B node two.js b ext,walk,night,film,planet,country,vwalk 375x553
node two.js a ext,walk,night,film,planet,country,vwalk 375x553
$B node two.js b ext,film,planet 1440x900,1024x768
node two.js a ext,film,planet 1440x900,1024x768,820x1180,1280x720
$B node two.js b ext,walk,planet,country 375x553 4
node two.js a ext,walk,planet,country 375x553 4 light
