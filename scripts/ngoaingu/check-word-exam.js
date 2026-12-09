/* Kiểm lớp luyện thi: nguồn hợp lệ, mảnh đúng chữ cái đầu, từ có trong bộ CEFR/IELTS (cảnh báo nếu không). node scripts/ngoaingu/check-word-exam.js */
const fs = require("fs"), path = require("path");
const { parse } = require("./build-word-exam.js");
const D = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "vocab");
let bad = 0;
const { words, errs } = parse();
errs.forEach((e) => (console.log("✗", e), bad++));
const known = new Set();
for (const f of fs.readdirSync(path.join(D, "en-cefr")).filter((x) => /^[abc]\d-\d\.json$/.test(x)))
  JSON.parse(fs.readFileSync(path.join(D, "en-cefr", f), "utf8")).forEach((e) => known.add(e.w.toLowerCase()));
const miss = Object.keys(words).filter((w) => !known.has(w));
for (const k of fs.readdirSync(path.join(D, "exam-layer"))) {
  const d = JSON.parse(fs.readFileSync(path.join(D, "exam-layer", k), "utf8"));
  for (const w of Object.keys(d.words)) if (w[0] !== k[0]) (console.log("✗ sai mảnh", w, k), bad++);
}
console.log(Object.keys(words).length, "từ;", miss.length, "không có trong en-cefr:", miss.join(", "));
console.log(bad ? "✗ " + bad + " lỗi" : "✓ lớp luyện thi hợp lệ");
process.exit(bad ? 1 : 0);
