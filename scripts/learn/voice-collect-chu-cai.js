/* Bảng chữ cái Tiếng Việt: (1) tiếng đứng riêng (chữ cái, âm, tên âm; nhan_vat "am") và (2) mọi câu bài lớp 1 có chữ/âm đứng riêng (nhan_vat "cau")
   → shared/audio/voice/danh-sach-chu-cai.csv. Cột doc = chữ đưa cho máy đọc. Chạy: node scripts/learn/voice-collect-chu-cai.js
   Sinh giọng cho tiếng đứng riêng KHÔNG dùng voice-gen.py thường (VieNeu hay đọc sai tiếng một âm tiết): phải sinh nhiều bản rồi chọn và nghe thử. */
"use strict";
const fs = require("fs"), path = require("path");
const { collector, V } = require("./voice-csv.js");
const P = require("../../learn/voice-parts.js");
const c = collector("chucai");
const DIR = path.join(__dirname, "../../learn/content/lessons");
const LETTERS = require("../../learn/lang-skills.js").DATA.letters;

/* 1. tiếng đứng riêng: [đọc là, ...các chuỗi được phát] */
const AM = {
  "a": ["a"], "á": ["ă", "á"], "ớ": ["â", "ớ", "ấ"], "e": ["e"], "ê": ["ê"], "i": ["i"], "o": ["o"], "ô": ["ô"], "ơ": ["ơ"], "u": ["u"], "ư": ["ư"],
  "bờ": ["b", "bờ"], "cờ": ["c", "cờ"], "dờ": ["d", "dờ"], "đờ": ["đ", "đờ"], "gờ": ["g", "gờ", "gh"], "hờ": ["h", "hờ"], "ca": ["k"], "lờ": ["l", "lờ"],
  "mờ": ["m", "mờ"], "nờ": ["n", "nờ"], "pờ": ["p", "pờ"], "quờ": ["q", "quờ", "qu"], "rờ": ["r", "rờ"], "sờ": ["s", "sờ"], "tờ": ["t", "tờ"],
  "vờ": ["v", "vờ"], "xờ": ["x", "xờ"], "i dài": ["y", "i dài"], "chờ": ["ch", "chờ"], "giờ": ["gi", "giờ"], "khờ": ["kh", "khờ"], "ngờ": ["ng", "ngh", "ngờ"],
  "nhờ": ["nh", "nhờ"], "phờ": ["ph", "phờ"], "thờ": ["th", "thờ"], "trờ": ["tr", "trờ"],
  "a hoa": ["a hoa"], "á hoa": ["ă hoa", "á hoa"], "ớ hoa": ["ớ hoa", "ấ hoa"], "bờ hoa": ["bờ hoa"], "cờ hoa": ["cờ hoa"], "dờ hoa": ["dờ hoa"]
};
for (const [doc, texts] of Object.entries(AM)) for (const t of texts) c.rows.push(["am", V.key("vi", t) + ".mp3", "vi", t, doc]);
const isolated = new Set(c.rows.map(r => r[1]));

/* 2. câu: chỉ giữ câu có chữ/âm đứng riêng */
const W = "(?![\\p{L}\\p{N}²³])", B = "(^|[^\\p{L}\\p{N}°²³])";
const HAS = [new RegExp(B + "(ngh|ch|th|tr|kh|ph|nh|ng|gh|gi|qu|[bcdđghklmnpqrstvxyăâ])" + W, "iu"),
  new RegExp("(bạn|chữ|chữ cái|âm)\\s+(a|á|e|ê|i|o|ô|ơ|u|ư|ớ|ấ|[bcdđghklmnpqrstvxy]ờ|ca|i dài)( hoa)?" + W, "iu")];
const said = new Set();
const add = (text, doc) => {
  text = String(text || "").replace(/<[^>]+>/g, " ").replace(/[\u{1F000}-\u{1FFFF}☀-➿⭐️]/gu, "").replace(/\s+/g, " ").trim();
  if (!text || !HAS.some(r => r.test(text))) return;
  const file = V.key("vi", text) + ".mp3"; if (isolated.has(file) || said.has(file)) return; said.add(file);
  if (doc == null) { const sp = P.split(text); if (sp && sp.some(p => p.n != null)) return;
    doc = V.spoken(text, "vi").replace(/(^|[^\p{L}])Em (ăn|đi|có)(?!\p{L})/gu, (m, a, v) => /(^|\s)Bé /.test(text) ? a + "Bé " + v : m); }
  c.rows.push(["cau", file, "vi", text, doc]);
};
const lessons = []; global.window = global; global.LearnLessons = { reg: l => lessons.push(l) };
for (const f of fs.readdirSync(DIR).filter(x => /^VI-G1-.*\.js$/.test(x)).sort()) require(path.join(DIR, f));
const KEYS = ["t", "yes", "no", "say", "q", "hint", "done", "listen"];
const walk = o => {
  if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== "object") return;
  if (o.k === "sum" && o.pts) add([o.t].concat(o.pts).join(". "));
  if (o.chips) o.chips.forEach(x => add(x[1]));
  for (const [k, v] of Object.entries(o)) { if (typeof v === "string" && KEYS.includes(k)) add(v); else if (k === "pts") v.forEach(x => add(x)); else if (v && typeof v === "object" && k !== "art") walk(v); }
};
lessons.forEach(l => { walk(l.screens); walk(l.tryit); });
require("../../learn/content/buddies.js"); require("../../learn/content/buddies-ext.js");
const BUD = global.LEARN_BUDDIES;
const letterKeys = Object.keys(BUD).filter(k => !/^\d+$/.test(k));
for (const k of letterKeys) {
  const d = BUD[k]; add(d.say + ". " + d.rhyme); add(d.name);
  add("Bạn này chưa phải. Tìm bạn " + d.say.toLowerCase() + " nhé!"); add("Giỏi quá! Em tìm hết bạn " + d.say.replace("Số ", "") + "!");
  add("Bạn này chưa phải. Tìm bạn " + k + " nhé!");   /* cảnh truyện đọc thẳng chữ (kinds-learn-b.js pop) */
}
for (const ch of LETTERS) { add("Tô theo chữ cái " + ch); add("Tô theo bạn " + ch + " nhé! Dùng ngón tay vẽ."); add("Bạn " + ch + " đâu nào?"); }
/* câu ghép "b + a = ?" (lang/gen-vi.js syllable_blend) đọc qua js/speak.js thành "b cộng a bằng" */
const VOW = require("../../learn/lang-skills.js").DATA.vowelsOf;
for (const [k, vs] of Object.entries(VOW)) for (const v of vs.split(" ")) add(k + " cộng " + v + " bằng", V.spoken(k + " cộng " + v + " bằng", "vi").replace(/,/g, "").replace(/ bằng$/, ", đọc bằng gì?"));
/* đọc đề lớp 1 (lang/gen-vi.js vi1_blend) */
const D = require("../../learn/lang-skills.js").DATA;
for (const g of D.v1Ghep) add(D.v1Ten[g[0]] + " ghép với vần " + g[1] + " thành tiếng nào?");
/* đơn vị đứng một mình sau số (voice-parts.js): "30 m" → "mét", "25 °C" → "độ xê" (không dùng chung tệp của chữ "m"/"c") */
for (const t of ["mét", "độ xê"]) c.rows.push(["cau", V.key("vi", t) + ".mp3", "vi", t, t]);
c.write("danh-sach-chu-cai.csv");
console.log("tiếng đứng riêng " + c.rows.filter(r => r[0] === "am").length + " · câu " + c.rows.filter(r => r[0] === "cau").length);
