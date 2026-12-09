/* Kiểm từ vựng TOPIK (ko-topik): đủ trường, lvl hợp lệ, không trùng w+pos, rom khớp thuật toán, shard khớp chỉ mục.
   node scripts/ngoaingu/check-vocab-topik.js */
const fs = require("fs"),
  path = require("path");
const { romanize } = require("./romanize-ko");
const D = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "vocab", "ko-topik");
let bad = 0, warn = 0;
const err = (m) => (bad++ < 40 && console.log("✗", m));
const POS = ["noun", "verb", "adj", "adv", "pron", "num", "det", "intj", "conj", "part"],
  MAXEX = { 1: 40, 2: 50, 3: 60, 4: 70, 5: 80, 6: 90 },
  rd = (p) => JSON.parse(fs.readFileSync(path.join(D, p), "utf8")),
  str = (x) => typeof x === "string" && x.trim().length > 0,
  hasHangul = (s) => /[가-힣ㄱ-ㅎ]/.test(s);
const idx = rd("index.json"),
  seen = new Map();
if (idx.lang !== "ko" || idx.review !== "draft" || idx.per !== 250) err("index: lang/review/per sai");
if (!Array.isArray(idx.sources) || !idx.sources.some((s) => s.includes("국립국어원") && s.includes("KOGL"))) err("index: thiếu ghi công 국립국어원 KOGL");
let total = 0;
for (const [lvl, L] of Object.entries(idx.levels)) {
  if (!/^[1-6]$/.test(lvl)) { err("cấp lạ " + lvl); continue; }
  let n = 0;
  for (const s of L.shards) {
    const arr = rd(s.file);
    if (arr.length !== s.n) err(s.file + ": số từ khác chỉ mục");
    if (s.n > idx.per) err(s.file + ": quá " + idx.per + " mục");
    for (const e of arr) {
      n++;
      const id = e.w + "/" + e.pos;
      if (!/^[가-힣]+$/.test(e.w || "")) err("từ lạ: " + e.w);
      if (e.lvl !== lvl) err(id + ": lvl " + e.lvl + " ≠ " + lvl);
      if (!POS.includes(e.pos)) err(id + ": pos lạ");
      for (const k of ["rom", "vi", "ex", "exVi"]) if (!str(e[k])) err(id + ": thiếu " + k);
      if (str(e.w) && e.rom !== romanize(e.w)) err(id + ": rom lệch thuật toán");
      if (e.hanja !== undefined && !/^[一-鿿]+$/.test(e.hanja)) err(id + ": hanja lạ");
      if (hasHangul((e.vi + e.exVi).replace(/\([^)]*\)/g, ""))) err(id + ": vi/exVi còn hangul");
      if (str(e.ex) && !/^[가-힣0-9 .,?!~'"-]+$/.test(e.ex)) err(id + ": ex có ký tự lạ");
      if (str(e.ex) && e.ex.replace(/\s/g, "").length > MAXEX[lvl]) warn++;
      if (/\t|^"|"$|\s{2,}/.test(e.vi + e.ex + e.exVi)) err(id + ": ký tự/khoảng trắng lạ");
      const stem = e.w.replace(/(하다|되다|다)$/, "") || e.w;
      if (str(e.ex) && !e.ex.includes(stem.slice(0, Math.max(1, stem.length - 1)))) warn++;
      if (seen.has(id)) err("trùng: " + id);
      seen.set(id, lvl);
    }
  }
  if (n !== L.n) err("cấp " + lvl + ": tổng khác chỉ mục");
  if (L.target && Math.abs(n - L.target) > L.target * 0.05) err("cấp " + lvl + ": " + n + " lệch mục tiêu " + L.target + " quá 5%");
  total += n;
  console.log("TOPIK", lvl, n + "/" + (L.target || "?"));
}
if (total !== idx.total) err("tổng chỉ mục sai");
console.log(warn + " cảnh báo mềm (ví dụ dùng dạng biến hình / câu dài), bỏ qua");
console.log(bad ? "✗ " + bad + " lỗi" : "✓ từ vựng TOPIK đạt (" + total + " từ)");
process.exit(bad ? 1 : 0);
