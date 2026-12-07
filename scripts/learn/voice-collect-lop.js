/* P2b Lớp (learn/lop, bài học learn/content/lessons/*.js): mọi chữ có thể được đọc: t/yes/no/say/rhyme (Việt), en[] (Anh), opts (Anh nếu optlang=en), pts, q ở tryit.
   Giọng theo bai.js: môn Anh đọc sayMix (Việt+Anh tách đoạn), môn khác một giọng Việt. Chạy: node scripts/learn/voice-collect-lop.js → danh-sach-lop.csv */
"use strict";
const fs = require("fs"), path = require("path");
const { collector } = require("./voice-csv.js");
const dir = path.join(__dirname, "../../learn/content/lessons"), c = collector("lop");
const lessons = [];
global.window = global; global.LearnLessons = { reg: l => lessons.push(l) };
for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".js") && x !== "index.js").sort()) { try { require(path.join(dir, f)); } catch (e) { console.log("bỏ qua " + f + ": " + e.message); } }
let n = 0;
const VIKEYS = ["t", "yes", "no", "say", "rhyme", "q", "hint", "pts"], ARR = new Set(["pts"]);
const walk = (o, subj, optEn) => {
  if (Array.isArray(o)) return o.forEach(x => typeof x === "string" ? (c.addUi(x, "vi", subj), n++) : walk(x, subj, optEn));
  if (!o || typeof o !== "object") return;
  const oe = o.optlang === "en" || optEn;
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === "string" && VIKEYS.includes(k)) { c.addUi(v, "vi", subj); n++; }
    else if (k === "en" && Array.isArray(v)) v.forEach(x => { if (typeof x === "string") { c.addFixed("en", x); n++; } });
    else if (k === "opts" && Array.isArray(v)) v.forEach(x => { if (typeof x === "string") { oe ? c.addFixed("en", x) : c.addUi(x, "vi", subj); n++; } });
    else if (k === "pts" && Array.isArray(v)) v.forEach(x => { if (typeof x === "string") { c.addUi(x, "vi", subj); n++; } });
    else if (v && typeof v === "object" && k !== "art") walk(v, subj, oe);
  }
};
lessons.forEach(l => { walk(l.screens, l.subj, false); walk(l.tryit, l.subj, false); });
console.log(lessons.length + " bài, " + n + " chuỗi");
c.write("danh-sach-lop.csv");
