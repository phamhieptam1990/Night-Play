/* Kiểm data/vocab/ja-jlpt/ (sinh bởi build-vocab-jlpt.js). node scripts/ngoaingu/check-vocab-jlpt.js [N5,...] ; thoát 1 nếu có lỗi. */
const fs = require("fs"),
  path = require("path");
const L = require("./vocab-ja-lib");
const only = (process.argv[2] || "").split(",").filter((x) => L.LEVELS.includes(x)),
  err = [];
const bad = (m) => err.length < 60 && err.push(m);
const idxFile = path.join(L.OUT, "index.json");
if (!fs.existsSync(idxFile)) { console.log("✗ thiếu index.json"); process.exit(1); }
const idx = JSON.parse(fs.readFileSync(idxFile, "utf8"));
if (idx.fmt !== 1 || idx.lang !== "ja" || idx.review !== "draft" || idx.per !== 250) bad("index: fmt/lang/review/per sai");
if (!Array.isArray(idx.sources) || !idx.sources.length) bad("index: thiếu sources");
const POS = new Set(["noun", "verb", "i-adj", "na-adj", "adv", "pron", "num", "conj", "intj", "ctr"]),
  KANA = /^[ぁ-ゖァ-ヶー]+$/,
  seen = new Set(),
  fullKanji = /[一-鿿々]/;
let total = 0;
for (const lvl of Object.keys(idx.levels)) {
  const lv = idx.levels[lvl];
  if (!L.LEVELS.includes(lvl)) bad("cấp lạ " + lvl);
  if (only.length && !only.includes(lvl)) continue;
  let n = 0;
  for (const sh of lv.shards) {
    const f = path.join(L.OUT, sh.file);
    if (!fs.existsSync(f)) { bad("thiếu " + sh.file); continue; }
    const list = JSON.parse(fs.readFileSync(f, "utf8"));
    if (list.length !== sh.n || list.length > 250) bad(sh.file + ": số mục không khớp index");
    for (const e of list) {
      n++;
      const id = lvl + " " + e.w + "/" + e.r;
      for (const k of ["w", "r", "ro", "lvl", "pos", "vi", "ex", "exF", "exVi", "review"]) if (typeof e[k] !== "string" || !e[k]) bad(id + ": thiếu " + k);
      if (e.lvl !== lvl) bad(id + ": lvl sai");
      if (e.review !== "draft") bad(id + ": review phải là draft");
      if (!POS.has(e.pos)) bad(id + ": pos lạ " + e.pos);
      if (!KANA.test(e.r || "")) bad(id + ": r không phải kana");
      if (e.ro !== L.romaji(e.r || "")) bad(id + ": ro không khớp thuật toán");
      if (/[^a-z' ]/.test(e.ro || "")) bad(id + ": ro có ký tự lạ");
      if (seen.has(e.w + "|" + e.r)) bad(id + ": trùng từ");
      seen.add(e.w + "|" + e.r);
      if (L.stripMarkup(e.exF || "") !== e.ex) bad(id + ": exF bỏ markup khác ex");
      if (L.badMarkup(e.exF || "")) bad(id + ": markup furigana hỏng");
      for (const m of (e.exF || "").matchAll(/\{([^|}]+)\|([^}]+)\}/g)) {
        if (!fullKanji.test(m[1])) bad(id + ": markup trên chữ không phải kanji " + m[0]);
        if (!KANA.test(m[2])) bad(id + ": furigana không phải kana " + m[0]);
      }
      const noMark = (e.exF || "").replace(/\{[^|}]+\|[^}]+\}/g, "");
      if (fullKanji.test(noMark)) bad(id + ": kanji trong câu chưa có furigana");
      const st = L.stem(e.w, e.pos, ""), st2 = e.pos === "verb" && /する$/.test(e.w) ? e.w.slice(0, -2) : st;
      if (st2 && !(e.ex || "").includes(st2)) bad(id + ": câu ví dụ không chứa từ");
      if ((e.ex || "").length > 60 || (e.ex || "").length < 4) bad(id + ": độ dài câu lạ");
      if (!/[。？！]$/.test(e.ex || "")) bad(id + ": câu không kết thúc bằng dấu câu");
      if (/[A-Za-z]/.test(e.ex || "") ) bad(id + ": câu có chữ Latin");
      if (/\s/.test(e.ex || "")) bad(id + ": câu có khoảng trắng");
      if (/^[\s-]|[;,]$/.test(e.vi || "") || (e.vi || "").length > 60) bad(id + ": nghĩa Việt lạ");
      if (!/^[\p{Script=Latin}0-9 ;,()./'\-]+$/u.test(e.vi || "") || /[ぁ-ヶ\u4e00-\u9fff]/.test(e.vi || "")) bad(id + ": nghĩa Việt có ký tự lạ");
    }
  }
  if (n !== lv.n) bad(lvl + ": tổng mục " + n + " khác index " + lv.n);
  if (lv.n !== lv.target) bad(lvl + ": " + lv.n + "/" + lv.target + " từ (thiếu so với mục tiêu)");
  total += n;
  console.log(lvl, n + "/" + lv.target);
}
if (!only.length && total !== idx.total) bad("index.total " + idx.total + " khác " + total);
if (err.length) { console.log(err.join("\n")); console.log("✗ " + err.length + " lỗi"); process.exit(1); }
console.log("✓ tất cả đạt (" + total + " từ)");
