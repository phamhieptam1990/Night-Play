/* Dùng chung cho các bộ rút câu cần giọng: gom (ngôn_ngữ, câu), khử trùng theo khoá, ghi csv cho voice-gen.py.
   Cột: nhan_vat (nguồn), tep (<mã>.mp3), ngon_ngu, cau (chữ gốc), doc (chữ đưa cho máy đọc, đã qua Voice.spoken; số đã đổi thành chữ nếu dùng addFixed/addUi).
   add(lang, text[, doc])  thêm đúng câu đó.
   addFixed(lang, text)    văn bản CỐ ĐỊNH (truyện, lời thoại): nguyên câu, chữ số → chữ để máy đọc đúng và liền mạch.
   addUi(text, ui, who)    mô phỏng Voice.speak(text, who, ui): không dấu Việt → một giọng; có dấu Việt mà ui=en hoặc môn Anh → tách đoạn Việt/Anh (splitMix). */
"use strict";
const fs = require("fs"), path = require("path"), V = require("../../learn/voice.js"), P = require("../../learn/voice-parts.js");
const DIR = path.join(__dirname, "../../shared/audio/voice");
const VI_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const clean = t => String(t == null ? "" : t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const words = (t, lang) => t.replace(/\d+/g, m => { const w = m.length <= 6 ? P.numPieces(+m, lang) : null; return w ? w.join(" ") : m; });
function collector(src) {
  const rows = [], seen = new Set();
  const add = (lang, text, doc) => {
    text = clean(text);
    if (!/[\p{L}\p{N}]/u.test(text)) return;                       /* chỉ dấu/emoji: không đọc */
    const k = V.key(lang, text); if (seen.has(lang + k)) return; seen.add(lang + k);
    rows.push([src, k + ".mp3", lang, text, doc != null ? doc : V.spoken(text, lang)]);
  };
  const addFixed = (lang, text) => { text = clean(text); if (text) add(lang, text, V.spoken(words(text, lang), lang)); };
  const addUi = (text, ui, who) => {
    text = clean(text); if (!text) return; ui = ui === "en" ? "en" : "vi";
    if (!VI_RE.test(text)) return addFixed(who === "tviet" && /^[A-Za-z]{1,3}[\s.!?,]*$/.test(text) ? "vi" : who === "tanh" ? "en" : ui, text);
    if (ui === "en" || who === "tanh") return V.splitMix(text, ui).forEach(s => addFixed(s.l, s.t));
    addFixed("vi", text);
  };
  const write = name => {
    fs.mkdirSync(DIR, { recursive: true });
    const q = x => '"' + String(x).replace(/"/g, '""') + '"';
    fs.writeFileSync(path.join(DIR, name), "nhan_vat,tep,ngon_ngu,cau,doc\n" + rows.map(r => r.map(q).join(",")).join("\n") + "\n");
    const by = {}; rows.forEach(r => by[r[2]] = (by[r[2]] || 0) + 1);
    console.log("✓ " + rows.length + " câu " + JSON.stringify(by) + " → shared/audio/voice/" + name);
  };
  return { add, addFixed, addUi, write, rows };
}
module.exports = { collector, V };
