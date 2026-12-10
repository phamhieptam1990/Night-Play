/* P2d: câu do voice-miss-crawl.js tìm thấy còn đọc bằng giọng máy (scripts/learn/voice-miss.txt, mỗi dòng "vi|câu" hoặc "en|câu") → danh-sach-thieu.csv.
   Chạy: node scripts/learn/voice-collect-miss.js */
"use strict";
const fs = require("fs"), path = require("path"), { collector } = require("./voice-csv.js"), c = collector("thieu");
for (const l of fs.readFileSync(path.join(__dirname, "voice-miss.txt"), "utf8").split("\n").filter(Boolean)) { const i = l.indexOf("|"); c.addFixed(l.slice(0, i), l.slice(i + 1)); }
c.write("danh-sach-thieu.csv");
