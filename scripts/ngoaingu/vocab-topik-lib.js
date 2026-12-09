/* Thư viện chọn từ TOPIK cho tiếng Hàn (dùng bởi build-vocab-topik.js và check-vocab-topik.js).
   Nguồn cấp: 한국어 학습용 어휘 목록 (국립국어원, 2003; KOGL loại 1: dùng được nếu ghi nguồn), tệp vocab-src/ko-topik/list.tsv
   (cột: 순위 từ 품사 풀이 등급). 3 mức A/B/C được chia thành 6 cấp TOPIK bằng hạng tần suất 순위 có sẵn trong chính danh sách. */
const fs = require("fs"),
  path = require("path");
const { romanize } = require("./romanize-ko");
const ROOT = path.join(__dirname, "..", ".."),
  SRC = path.join(__dirname, "vocab-src", "ko-topik"),
  DICT = path.join(ROOT, "landing", "ngoaingu", "data", "dict"),
  OUT = path.join(ROOT, "landing", "ngoaingu", "data", "vocab", "ko-topik");
const LEVELS = ["1", "2", "3", "4", "5", "6"];
/* mức nguồn -> các cấp; cấp đầu của mỗi mức lấy N từ tần suất cao nhất, cấp sau lấy phần còn lại (cấp 2 = phần còn lại mức A) */
const SPLIT = { A: { first: "1", n: 700, rest: "2" }, B: { first: "3", frac: 0.5, rest: "4" }, C: { first: "5", frac: 0.55, rest: "6" } };
const QUOTA = { 1: 700 };
const POSMAP = { 명: "noun", 의: "noun", 동: "verb", 형: "adj", 부: "adv", 대: "pron", 수: "num", 관: "det", 감: "intj", 불: "conj" };
const clean = (w) => w.replace(/\d+$/, "");
const hanjaOf = (s) => (/^[一-鿿]+-?$/.test(s || "") ? s.replace("-", "") : "");
function readList() {
  const rows = fs.readFileSync(path.join(SRC, "list.tsv"), "utf8").replace(/\r/g, "").split("\n").slice(1).filter(Boolean).map((l) => l.split("\t"));
  const m = new Map();
  for (const [rank, w0, p, gloss, g] of rows) {
    const pos = POSMAP[p],
      w = clean(w0);
    if (!pos || !/^[가-힣]+$/.test(w)) continue; /* bỏ danh từ riêng (고), trợ động từ (보), từ có ngoặc */
    const r = rank === "" ? 99999 : +rank,
      k = w + "|" + pos,
      o = m.get(k);
    if (!o || r < o.rank) m.set(k, { w, pos, rank: r, band: g, hanja: hanjaOf(gloss) });
  }
  return [...m.values()];
}
/* gợi ý nghĩa Anh (Wiktionary qua kaikki, CC BY-SA) từ data/dict/ko-*.json; chỉ dùng để soạn, không xuất ra */
function glossIndex() {
  const idx = new Map();
  for (const f of fs.readdirSync(DICT).filter((x) => /^ko-[0-9a-f]+\.json$/.test(x)))
    for (const e of JSON.parse(fs.readFileSync(path.join(DICT, f), "utf8"))) if (!idx.has(e[0])) idx.set(e[0], String(e[3] || "").split(";")[0].slice(0, 80));
  return idx;
}
/* trả [{w,lvl,pos,rank,hanja,rom,band}] theo cấp rồi hạng tần suất (chỉ các cấp có trong QUOTA/lvls) */
function pickWords(lvls) {
  const all = readList(),
    out = [];
  for (const band of ["A", "B", "C"]) {
    const sp = SPLIT[band],
      pool = all.filter((x) => x.band === band).sort((a, b) => a.rank - b.rank || (a.w < b.w ? -1 : 1)),
      n = sp.n || Math.round(pool.length * sp.frac);
    pool.forEach((x, i) => out.push({ ...x, lvl: i < n ? sp.first : sp.rest, rom: romanize(x.w) }));
  }
  return out.filter((x) => !lvls || lvls.includes(x.lvl)).sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl) || a.rank - b.rank);
}
/* nghĩa soạn mới: vocab-src/ko-topik/vi/*.tsv (từ \t loại từ \t nghĩa Việt \t câu ví dụ \t dịch câu) */
function authored() {
  const m = new Map(),
    d = path.join(SRC, "vi");
  if (!fs.existsSync(d)) return m;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".tsv")).sort())
    fs.readFileSync(path.join(d, f), "utf8").split("\n").filter(Boolean).forEach((l) => {
      const c = l.split("\t");
      if (c.length >= 5 && c[0] !== "word") m.set(c[0].trim() + "|" + c[1].trim(), { vi: c[2].trim(), ex: c[3].trim(), exVi: c[4].trim() });
    });
  return m;
}
module.exports = { ROOT, SRC, OUT, LEVELS, QUOTA, pickWords, glossIndex, authored };
