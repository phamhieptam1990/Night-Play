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
const VIKEYS = ["t", "yes", "no", "say", "rhyme", "q", "hint", "pts", "done", "listen"], ARR = new Set(["pts"]);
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

/* Bạn Số/Bạn Chữ (learn/content/buddies.js): lời đọc ngoài tệp bài học — chạm chào, cho ăn, bóng bay, hoàn thành */
global.window = global; require("../../learn/content/buddies.js");
const NUMW = { 0: "không", 1: "một", 2: "hai", 3: "ba", 4: "bốn", 5: "năm", 6: "sáu", 7: "bảy", 8: "tám", 9: "chín", 10: "mười", 11: "mười một", 12: "mười hai" };
const cap = w => w[0].toUpperCase() + w.slice(1);
/* màn CHO ĂN: câu kết "Ngon quá! <Số> <tên món>!" (bai.js fin / scene kinds-learn-b) với MỌI tên món có trong bài × mọi số 0–10 (+ bản Anh "Yummy! n!") */
const FEED = new Set(["quả"]);
(function f(o) { if (Array.isArray(o)) o.forEach(f); else if (o && typeof o === "object") { if (o.k === "feed" && o.name) FEED.add(o.name); Object.values(o).forEach(f); } })(lessons.map(l => [l.screens, l.tryit]));
for (const nm of FEED) for (let k = 0; k <= 10; k++) { c.addUi("Ngon quá! " + cap(NUMW[k]) + " " + nm + "!", "vi", "toan"); n++; }
for (let k = 0; k <= 12; k++) { c.addFixed("en", "Yummy! " + k + "!"); n++; }
for (const [k, d] of Object.entries(global.LEARN_BUDDIES)) {
  [d.say, d.say + ". " + d.rhyme, d.name, "Bạn này chưa phải. Tìm bạn " + d.say.toLowerCase() + " nhé!", "Giỏi quá! Em tìm hết bạn " + d.say.replace("Số ", "") + "!"].forEach(x => { c.addUi(x, "vi", "toan"); n++; });
  if (/^\d+$/.test(k) && +k <= 10) {
    c.addUi(d.name + " no rồi! Chỉ ăn " + NUMW[k] + " thôi!", "vi", "toan"); n++;
    ["quả", "cái", "chiếc", "con", "bông", "cây"].forEach(u => { c.addUi("Ngon quá! " + cap(NUMW[k]) + " " + u + "!", "vi", "toan"); n++; });
  }
}
for (let i = 1; i <= 12; i++) { c.addUi(NUMW[i], "vi", "toan"); c.addUi("Còn " + i + " bạn nữa!", "vi", "toan"); n += 2; }
["Giỏi quá! Em tô đẹp lắm!"].forEach(x => { c.addUi(x, "vi", "toan"); n++; });

/* Giao diện English: lời bài học đã dịch (learn/content/lesson-en*.js → LessonEN.apply). Đọc bằng giọng Anh; chuỗi không được dịch thì bỏ (giữ tiếng Việt) */
global.window = global;
["lesson-en.js", "lesson-en-g23.js", "lesson-en-g45.js", "lesson-en-tanh-a.js", "lesson-en-tanh-b.js", "lesson-en-tanh-c.js", "lesson-en-toan-a.js", "lesson-en-toan-b.js", "lesson-en-toan-c.js", "lesson-en-toan-d.js"]
  .forEach(f => { try { require("../../learn/content/" + f); } catch (e) { console.log("bỏ qua " + f + ": " + e.message); } });
let nEn = 0;
const walkEn = (a, b, subj) => {
  if (typeof a === "string" && typeof b === "string") { if (a !== b && VI_KEYS_OK.has(walkEn.k)) { c.addUi(b, "en", subj); nEn++; } return; }
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return;
  for (const k of Object.keys(a)) { if (k === "art") continue; walkEn.k = k; walkEn(a[k], b[k], subj); }
};
const VI_KEYS_OK = new Set(["t", "yes", "no", "say", "rhyme", "q", "hint", "pts", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "opts"]);
if (global.LessonEN) lessons.forEach(l => { const e = global.LessonEN.apply(JSON.parse(JSON.stringify(l))); walkEn(l.screens, e.screens, l.subj); walkEn(l.tryit, e.tryit, l.subj); });

/* Câu viết cứng của trình phát bài học (learn/lop/js/bai.js, shape-*.js) + các bạn Hình */
const FIXED = ["Thử lại nhé, em làm được mà!", "Đáp án đúng là đây nè!", "Em học xong rồi! Giờ mình làm bài kiểm tra nhé.", "Đúng rồi!", "Đáp án đây nè!", "Thử lại nhé!", "Giỏi quá!",
  "Em học xong rồi! Em có 3 nhiệm vụ mới trong vườn!", "Em học xong rồi! Quà đã chờ ở Vườn Thú!", "Em học xong rồi! Quà đã chờ ở Khu Chợ!", "Xong! Em giỏi quá!", "Bạn này chưa phải."];
FIXED.forEach(x => { c.addUi(x, "vi", "toan"); n++; });
const shp = fs.readFileSync(path.join(__dirname, "../../learn/lop/js/shape-defs.js"), "utf8");
for (const m of shp.matchAll(/name: "([^"]+)", say: "([^"]+)", rhyme: "([^"]+)"/g)) { [m[1], m[2], m[2] + " " + m[3]].forEach(x => { c.addUi(x, "vi", "toan"); n++; }); }
console.log("EN: " + nEn + " chuỗi dịch");
console.log(lessons.length + " bài, " + n + " chuỗi");
c.write("danh-sach-lop.csv");
