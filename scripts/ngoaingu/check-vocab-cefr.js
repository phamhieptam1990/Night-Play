/* Kiểm từ vựng CEFR (en-cefr) + 25 chủ đề IELTS: đủ trường, lvl hợp lệ, không trùng, shard khớp chỉ mục. node scripts/ngoaingu/check-vocab-cefr.js */
const fs = require("fs"),
  path = require("path");
const D = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "vocab");
let bad = 0, warn = 0;
const err = (m) => (bad++ < 40 && console.log("✗", m));
const LV = ["A1", "A2", "B1", "B2", "C1", "C2"],
  rd = (p) => JSON.parse(fs.readFileSync(path.join(D, p), "utf8")),
  str = (x) => typeof x === "string" && x.trim().length > 0;
const idx = rd("en-cefr/index.json"),
  seen = new Map();
let total = 0;
for (const lvl of LV) {
  const L = idx.levels[lvl];
  if (!L) { err("thiếu cấp " + lvl); continue; }
  let n = 0;
  for (const s of L.shards) {
    const arr = rd("en-cefr/" + s.file);
    if (arr.length !== s.n) err(s.file + ": số từ khác chỉ mục");
    for (const e of arr) {
      n++;
      if (!/^[a-z][a-z'-]*$/.test(e.w || "")) err("từ lạ: " + e.w);
      if (e.lvl !== lvl) err(e.w + ": lvl " + e.lvl + " ≠ " + lvl);
      for (const k of ["pos", "ipa", "vi", "ex", "exVi"]) if (!str(e[k])) err(e.w + ": thiếu " + k);
      if (str(e.ex) && !new RegExp("\\b" + e.w.slice(0, Math.max(3, e.w.length - 3)), "i").test(e.ex)) warn++;
      if (/\t|^"|"$/.test(e.vi + e.ex + e.exVi)) err(e.w + ": ký tự lạ");
      if (seen.has(e.w)) err("trùng: " + e.w + " (" + seen.get(e.w) + "/" + lvl + ")");
      seen.set(e.w, lvl);
    }
  }
  if (n !== L.n) err(lvl + ": tổng khác chỉ mục");
  total += n;
  console.log(lvl, n + "/" + L.target);
}
if (total !== idx.total) err("tổng chỉ mục sai");
const ti = rd("ielts-topics/index.json");
if (ti.topics.length !== 25) err("cần 25 chủ đề IELTS, có " + ti.topics.length);
let tw = 0;
for (const t of ti.topics) {
  const d = rd("ielts-topics/" + t.slug + ".json"),
    s = new Set();
  if (d.words.length < 40) err(t.slug + ": <40 mục");
  if (d.ideas.length < 4 || d.ideas.length > 6) err(t.slug + ": ý tưởng ngoài 4–6");
  if (d.openers.length !== 6) err(t.slug + ": cần 6 câu mở đoạn");
  d.openers.forEach((o) => (str(o.en) && str(o.vi) && ["speaking", "writing"].includes(o.use)) || err(t.slug + ": opener lỗi"));
  d.ideas.forEach((o) => (str(o.en) && str(o.vi)) || err(t.slug + ": idea lỗi"));
  for (const w of d.words) {
    tw++;
    for (const k of ["w", "pos", "vi", "ex", "exVi"]) if (!str(w[k])) err(t.slug + "/" + w.w + ": thiếu " + k);
    if (![6, 7, 8].includes(w.band)) err(t.slug + "/" + w.w + ": band lạ");
    if (!["word", "collocation", "phrase"].includes(w.kind)) err(t.slug + "/" + w.w + ": kind lạ");
    if (s.has(w.w.toLowerCase())) err(t.slug + ": trùng " + w.w);
    s.add(w.w.toLowerCase());
  }
}
console.log("IELTS: 25 chủ đề,", tw, "mục");
console.log(warn + " ví dụ dùng dạng biến hình bất quy tắc (bỏ qua)");
console.log(bad ? "✗ " + bad + " lỗi" : "✓ từ vựng CEFR + IELTS đạt (" + total + " từ)");
process.exit(bad ? 1 : 0);
