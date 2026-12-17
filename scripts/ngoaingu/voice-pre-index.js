/* Sinh landing/ngoaingu/audio/voice/index.<lang>.<voice-slug>.json từ các mp3 đã có: node scripts/ngoaingu/voice-pre-index.js
   h = nối các token 8 hex (nửa sau hash16 của tên tệp) → ~8 ký tự/clip. */
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../../landing/ngoaingu/audio/voice");
let n = 0;
for (const lang of fs.existsSync(D) ? fs.readdirSync(D) : []) {
  if (!fs.statSync(path.join(D, lang)).isDirectory()) continue;
  for (const v of fs.readdirSync(path.join(D, lang))) {
    const d = path.join(D, lang, v); if (!fs.statSync(d).isDirectory()) continue;
    const t = fs.readdirSync(d).filter(f => /^[0-9a-f]{16}\.mp3$/.test(f) && fs.statSync(path.join(d, f)).size > 0).map(f => f.slice(8, 16)).sort();
    fs.writeFileSync(path.join(D, "index." + lang + "." + v + ".json"), JSON.stringify({ v: 1, n: t.length, h: t.join("") }));
    console.log("✓ " + lang + "/" + v + ": " + t.length + " clip, index " + (t.length * 8 / 1024).toFixed(0) + " KB"); n++;
  }
}
if (!n) console.log("chưa có clip nào");
