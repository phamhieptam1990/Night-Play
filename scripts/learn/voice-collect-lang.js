/* P1: rút chữ cần giọng từ learn/lang (từ vựng, câu mẫu, đọc hiểu Tiếng Việt + Tiếng Anh) → shared/audio/voice/danh-sach-lang.csv
   Chạy: node scripts/learn/voice-collect-lang.js */
"use strict";
const { collector, V } = require("./voice-csv.js");
const D = require("../../learn/lang-skills.js").DATA, c = collector("lang");
/* các khoá dữ liệu mà chữ không dấu là TIẾNG ANH; còn lại không dấu là âm tiết/từ tiếng Việt */
const EN = new Set("colors numWords tensWords themes meanings aWords anWords plurals irregularPlural verbs subj3 subjPl wh days months greetings readEn".split(" "));
const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const SKIP = new Set(["g", "k", "s", "d"]);   /* khoá trường (khối lớp, mã loại) không phải chữ để đọc */
function walk(o, top, key) {
  if (Array.isArray(o)) o.forEach(x => walk(x, top, key));
  else if (o && typeof o === "object") for (const k of Object.keys(o)) { if (!/^(g|k|sz)$/.test(k) || typeof o[k] === "object") walk(o[k], top, k); }
  else if (typeof o === "string") {
    let t = o.replace(/_{2,}/g, VI.test(o) || !EN.has(top) ? " chỗ trống " : " blank ");
    if (t.length < 2 || /^[A-Za-z]$/.test(t) || (key && SKIP.has(key) && t.length < 3)) return;
    c.add(VI.test(t) || !EN.has(top) ? "vi" : "en", t);
  }
}
for (const k of Object.keys(D)) walk(D[k], k, "");
/* tên âm phụ âm (bờ, cờ…) và số 0–20, chục: đã có trong dữ liệu; thêm thứ trẻ nghe nhiều */
for (const [a, b] of [["Hello!", 1], ["Good job!", 1], ["Try again!", 1], ["What is this?", 1], ["Listen and choose", 1]]) c.add("en", a);
c.write("danh-sach-lang.csv");
