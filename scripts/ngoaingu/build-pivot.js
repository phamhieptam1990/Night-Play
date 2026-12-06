/* Sinh data/dict/pv-<chữ>.json: chỉ mục tra chéo Anh–Nhật–Hàn qua nghĩa tiếng Anh (làm trục). KHÔNG sửa tay.
   Đọc các mảnh data/dict/{ja,ko}-*.json (đã sinh bởi build-dict.js), lấy "nghĩa chính" tiếng Anh ngắn của mỗi từ,
   rồi ghi: khoá Anh -> [JA từ, JA cách đọc, KO từ, KO romanization]. Chạy SAU build-dict.js: node scripts/ngoaingu/build-pivot.js */
const fs = require("fs"),
  path = require("path");
const DIR = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "dict");
const SKIP = /^(syllable|suffix|prefix|character|symbol|letter|proverb|counter|particle|num)$/;
/* nghĩa chính: nghĩa đầu tiên, bỏ ngoặc, lấy mục đầu trước dấu phẩy, bỏ "to "/"a "/"the " */
function primary(g) {
  let s = String(g || "").split(";")[0].replace(/\([^)]*\)/g, " ").split(",")[0].trim().toLowerCase();
  s = s.replace(/^(to|a|an|the)\s+/, "").replace(/\s+/g, " ").trim();
  if (!/^[a-z][a-z' -]*$/.test(s) || s.length > 24 || s.split(" ").length > 2) return "";
  return s;
}
const best = {}; // key -> { ja:[w,r,score], ko:[w,r,score] }
function eat(lang, file) {
  JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")).forEach((r) => {
    if (SKIP.test(r[2] || "")) return;
    const k = primary(r[3]);
    if (!k) return;
    const rd = lang === "ja" ? (r[1] && r[1] !== r[0] ? r[1] : "") : r[4] || "",
      g = String(r[3] || ""),
      sc = (g.split(";").length - 1) * 3 + (/\(/.test(g.split(";")[0]) ? 5 : 0) + (g.split(";")[0].indexOf(",") >= 0 ? 2 : 0) + Array.from(r[0]).length * 0.5;
    const o = (best[k] = best[k] || {});
    if (!o[lang] || sc < o[lang][2]) o[lang] = [r[0], rd, sc];
  });
}
fs.readdirSync(DIR)
  .filter((f) => /^(ja|ko)-[0-9a-f-]+\.json$/.test(f))
  .forEach((f) => eat(f.slice(0, 2), f));
const out = {};
Object.keys(best).forEach((k) => {
  const c = /^[a-z]/.test(k) ? k[0] : "_",
    b = best[k];
  (out[c] = out[c] || {})[k] = [(b.ja || ["", ""])[0], (b.ja || ["", ""])[1], (b.ko || ["", ""])[0], (b.ko || ["", ""])[1]];
});
let n = 0;
"abcdefghijklmnopqrstuvwxyz_".split("").forEach((c) => {
  const o = out[c] || {};
  n += Object.keys(o).length;
  fs.writeFileSync(path.join(DIR, "pv-" + c + ".json"), JSON.stringify(o));
});
console.log("✓ pivot: " + n + " khoá Anh -> Nhật/Hàn");
