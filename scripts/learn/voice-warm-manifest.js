/* Sinh shared/audio/voice/warm.json: danh sách clip NẠP TRƯỚC theo trang game (Voice.prefetchGroup, learn/voice-prefetch.js). Chạy: node scripts/learn/voice-warm-manifest.js
   Chỉ các nhóm nhỏ, câu cố định của game (Khu Chợ, Vườn Thú, Quán Kem). Không gồm danh-sach-vuonthu-ghep (720 câu ghép, quá nặng) hay truyện/lớp (đã nạp theo bài). */
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../../shared/audio/voice");
const idx = JSON.parse(fs.readFileSync(path.join(D, "index.json"), "utf8"));
const GROUPS = { khucho: "danh-sach-khucho.csv", vuonthu: "danh-sach-vuonthu.csv", quankem: "danh-sach-quankem.csv" };
const parse = t => t.trim().split(/\r?\n/).slice(1).map(l => { const m = l.match(/^"?([^",]*)"?,"?([^",]*)"?,"?([^",]*)"?,/); return m && { tep: m[2], lang: m[3] }; }).filter(Boolean);
const out = {};
for (const [g, f] of Object.entries(GROUPS)) {
  const ids = new Set();
  parse(fs.readFileSync(path.join(D, f), "utf8")).forEach(r => { const id = r.lang + "/" + r.tep.replace(/\.[a-z0-9]+$/, ""); if (idx[id]) ids.add(id); });
  out[g] = [...ids];
}
fs.writeFileSync(path.join(D, "warm.json"), JSON.stringify(out));
console.log(Object.entries(out).map(([k, v]) => k + ": " + v.length).join(" · "), "→ warm.json");
