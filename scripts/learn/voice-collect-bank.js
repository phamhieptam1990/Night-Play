/* P3b: câu đề của NGÂN HÀNG dựng sẵn (learn/content/bank*.js: stem vi/en + đoạn đọc hiểu) mà game đọc to qua speak.js → danh-sach-ngan-hang.csv.
   Mô phỏng như voice-collect-speak.js (câu có số ghép được thì chỉ lấy khung chữ; số đã có mảnh). Chạy: node scripts/learn/voice-collect-bank.js */
"use strict";
const fs = require("fs"), path = require("path");
const { collector, V } = require("./voice-csv.js"), P = require("../../learn/voice-parts.js");
const c = collector("nganhang");
global.window = global;
const dir = path.join(__dirname, "../../learn/content");
["bank.js", "bank-tviet-util.js", "bank-toan-lib.js"].forEach(f => require(path.join(dir, f)));
fs.readdirSync(dir).filter(f => /^bank-.*\.js$/.test(f) && !/(-util|-lib)\.js$/.test(f)).sort().forEach(f => { try { require(path.join(dir, f)); } catch (e) { console.log("bỏ qua " + f + ": " + e.message); } });
const MAP = { vi: { "×": " nhân ", "+": " cộng ", "−": " trừ ", "÷": " chia ", "=": " bằng ", "%": " phần trăm " }, en: { "×": " times ", "+": " plus ", "−": " minus ", "÷": " divided by ", "=": " equals ", "%": " percent " } };
const EMO = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu;
function spoken(q, lang, subj) {
  const m = MAP[lang], blank = lang === "vi" ? " chỗ trống " : " blank ";
  if (q.speak != null) return String(q.speak).replace(EMO, " ").replace(/[×+−÷=%]/g, x => m[x]).replace(/(\d)\s*-\s*(?=\d)/g, "$1" + m["−"]).replace(/\s+/g, " ").trim();
  const t = String(q.q).split(/<br\s*\/?>/i).map(x => x.replace(/<[^>]+>/g, "")).filter(x => /\p{L}/u.test(x.replace(EMO, ""))).join(". ").replace(EMO, " ");
  return t.replace(/[×+−÷=%]/g, x => m[x]).replace(/\?/g, " ").replace(/_+/g, blank).replace(/\s+/g, " ").trim();
}
function addText(lang, text) {
  if (!text) return;
  const sp = P.split(text);
  if (sp && sp.some(p => p.n != null)) { sp.forEach(p => { if (p.t) c.add(lang, p.t); }); return; }   /* có số ghép được: chỉ khung chữ */
  c.add(lang, text);
}
let n = 0;
for (const b of global.LEARN_BANK || []) for (const ui of ["vi", "en"]) {
  const stem = typeof b.stem === "string" ? b.stem : (b.stem && (b.stem[ui] || b.stem.vi)); if (!stem) continue;
  const q = { q: (b.passage && ui === "vi" ? b.passage + ". " : "") + stem, speak: b.speak && (b.speak[ui] || (typeof b.speak === "string" ? b.speak : null)) };
  const txt = spoken(q, ui, b.subj); if (!txt) continue; n++;
  if (b.subj === "tanh" ? ui === "vi" : b.subj === "tviet" && ui === "en") { V.splitMix(txt, ui).forEach(s => addText(s.l, s.t)); continue; }
  addText(b.subj === "tanh" ? "en" : ui, txt);
}
console.log((global.LEARN_BANK || []).length + " câu ngân hàng, " + n + " lời đọc");
c.write("danh-sach-ngan-hang.csv");
