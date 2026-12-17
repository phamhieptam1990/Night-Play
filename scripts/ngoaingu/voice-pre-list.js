/* Thống kê (và xuất csv) chuỗi cần giọng sinh sẵn cho nút loa Ngoại Ngữ.
   node scripts/ngoaingu/voice-pre-list.js            → bảng số liệu
   node scripts/ngoaingu/voice-pre-list.js --csv [--voice af_heart] [--lang en] [--max-prio 0]  → ghi landing/ngoaingu/audio/voice/danh-sach-<lang>.csv
   Khử trùng theo (lang, norm(text)); bỏ chuỗi > 280 ký tự. Cột csv: prio,nguon,tep,ngon_ngu,giong,cau */
"use strict";
const fs = require("fs"), path = require("path");
const K = require("../../landing/ngoaingu/js/learn/voice-pre-key.js"), { collect } = require("./voice-pre-sources.js");
const OUT = path.join(__dirname, "../../landing/ngoaingu/audio/voice");
const arg = n => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const SEC = { en: 1, vi: 2, ja: 2, ko: 2 };   // giây sinh / clip (đo ở Học Vui: en ~0,9, vi ~2)
const OVR = new Set(["khoá-câu", "luyện-nghe-đọc", "tình-huống-gợi-ý", "tình-huống-thoại", "ngữ-pháp-câu"]);   // P1 cũ chuyển sang nhóm bài/tình huống/nghe-đọc
const GR = { lesson: [10, 19], situations: [20, 29], readlisten: [30, 39] }, inG = (r, g) => r.prio >= GR[g][0] && r.prio <= GR[g][1];
const seen = new Map(), skipped = {};
collect((lang, prio, src, text) => {
  if (text.length > K.MAXLEN) { skipped[lang] = (skipped[lang] || 0) + 1; return; }
  const k = lang + "|" + K.norm(text); if (!K.norm(text)) return;
  const o = seen.get(k); if (!o) seen.set(k, { lang, prio, src, text }); else if (prio < o.prio || (prio >= 10 && OVR.has(o.src))) { o.prio = prio; o.src = src; }   // lesson (≥10) gom cả khoá-câu P1
});
const rows = [...seen.values()], est = r => Math.max(2500, Math.round(r.text.length / 14 * 4000) + 1500);   // 32 kbps = 4 KB/s, ~14 ký tự/giây
if (process.argv.includes("--csv")) {
  const L = arg("lang"), mp = arg("max-prio") == null ? 2 : +arg("max-prio"), V = arg("voice"), q = x => '"' + String(x).replace(/"/g, '""') + '"';
  fs.mkdirSync(OUT, { recursive: true });
  const G = arg("group");   // --group lesson|situations|readlisten: ghi danh-sach-<nhóm>-<lang>-<giọng>.csv
  for (const lang of Object.keys(SEC).filter(l => !L || l === L)) {
    const v = V || K.voiceFor(lang), rs = rows.filter(r => r.lang === lang && (G ? inG(r, G) : r.prio <= mp)).sort((a, b) => a.prio - b.prio);
    fs.writeFileSync(path.join(OUT, "danh-sach-" + (G ? G + "-" + lang + "-" + v : lang) + ".csv"), "prio,nguon,tep,ngon_ngu,giong,cau\n" + rs.map(r => [r.prio, r.src, K.file(lang, v, r.text), lang, v, r.text].map(q).join(",")).join("\n") + "\n");
    console.log("✓ " + rs.length + " dòng → audio/voice/danh-sach-" + lang + ".csv (giọng " + v + ")");
  }
  process.exit(0);
}
let tc = 0, tb = 0, ts = 0;
console.log("lang  prio  clip     MB(ước)  phút sinh");
for (const lang of Object.keys(SEC)) for (const p of [0, 1, 2, "lesson", "situations", "readlisten"]) {
  const rs = rows.filter(r => r.lang === lang && (typeof p === "string" ? inG(r, p) : r.prio === p)); if (!rs.length) continue;
  const b = rs.reduce((s, r) => s + est(r), 0), mb = b / 1048576, mi = rs.length * SEC[lang] / 60;
  tc += rs.length; tb += b; ts += mi; console.log(lang.padEnd(6) + (typeof p === "string" ? p : "P" + p).padEnd(6) + String(rs.length).padEnd(9) + mb.toFixed(1).padEnd(9) + mi.toFixed(0));
}
console.log("TỔNG  " + "".padEnd(6) + String(tc).padEnd(9) + (tb / 1048576).toFixed(1).padEnd(9) + ts.toFixed(0) + "   (ước 8KB/clip: " + (tc * 8 / 1024).toFixed(0) + " MB)  bỏ >280 ký tự: " + JSON.stringify(skipped));
const by = {}; rows.forEach(r => { const k = r.lang + " P" + r.prio + " " + r.src; by[k] = (by[k] || 0) + 1; });
console.log("Theo nguồn (sau khử trùng, tính cho nguồn đầu tiên gặp):"); Object.keys(by).sort().forEach(k => console.log("  " + k.padEnd(34) + by[k]));
