/* P3: rút mọi CÂU ĐỀ mà game đọc to (q.speak / đề) từ bộ sinh câu hỏi learn/content/qtypes.js → shared/audio/voice/danh-sach-speak.csv
   - câu không có số: sinh nguyên câu;  - câu có số: sinh phần chữ giữa các số ("cộng", "bằng", "Đúng hay sai?"…) + mọi mảnh số (VoiceParts.allNumberPieces).
   Phải mô phỏng đúng learn/js/speak.js (ký hiệu × + − ÷ = % → chữ, "?" bỏ, "__" → chỗ trống). Chạy: node scripts/learn/voice-collect-speak.js [số mẫu mỗi kiểu, mặc định 120] */
"use strict";
const { collector, V } = require("./voice-csv.js"), P = require("../../learn/voice-parts.js"), T = require("../../learn/content/qtypes.js");
const N = +process.argv[2] || 120, c = collector("speak");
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
for (const subj of ["toan", "tviet", "tanh"]) for (let g = 1; g <= 5; g++) for (const ui of ["vi", "en"]) for (const kind of T.kindsFor(subj, g)) for (let i = 0; i < N; i++) {
  let q; try { q = T.make(kind, subj, g, ui); } catch (e) { continue; } if (!q || !q.q) continue;
  const txt = spoken(q, ui, subj), sl = q.speakLang;
  if (!sl && (subj === "tanh" ? ui === "vi" : subj === "tviet" && ui === "en")) { V.splitMix(txt, ui === "vi" ? "vi" : "en").forEach(s => addText(s.l, s.t)); continue; }   /* speak.js → Voice.sayMix: tách đoạn Việt/Anh */
  addText(sl || (subj === "tanh" ? "en" : ui), txt);   /* khớp speak.js: Tiếng Anh đọc giọng Anh, môn khác theo giao diện */
}
for (const lang of ["vi", "en"]) P.allNumberPieces(lang).forEach(w => c.add(lang, w));
c.write("danh-sach-speak.csv");
