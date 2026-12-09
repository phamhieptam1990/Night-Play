/* Thư viện chọn từ CEFR cho tiếng Anh (dùng bởi build-vocab-cefr.js và check-vocab-cefr.js).
   Nguồn cấp độ: CEFR-J Vocabulary Profile 1.5 (Tono Lab, TUFS: dùng thương mại được nếu ghi nguồn) + Octanove C1/C2 (CC BY-SA 4.0).
   Thứ tự ưu tiên trong cấp: hạng tần suất google-20k. IPA + nghĩa Anh (chỉ làm gợi ý) lấy từ data/dict (Wiktionary, CC BY-SA). */
const fs = require("fs"),
  path = require("path");
const ROOT = path.join(__dirname, "..", ".."),
  SRC = path.join(__dirname, "vocab-src"),
  DICT = path.join(ROOT, "landing", "ngoaingu", "data", "dict"),
  OUT = path.join(ROOT, "landing", "ngoaingu", "data", "vocab", "en-cefr");
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
/* mục tiêu số từ mỗi cấp (tổng 5.000) */
const QUOTA = { A1: 600, A2: 1000, B1: 1400, B2: 1000, C1: 700, C2: 300 };
const POSMAP = {
  noun: "noun", verb: "verb", adjective: "adj", adverb: "adv", preposition: "prep", determiner: "det", pronoun: "pron",
  conjunction: "conj", "modal verb": "modal", interjection: "intj", number: "num", "be-verb": "verb", "do-verb": "verb", "have-verb": "verb",
};
const DICTPOS = { noun: ["noun"], verb: ["verb"], adj: ["adj"], adv: ["adv"], prep: ["prep", "adv"], det: ["det", "pron"], pron: ["pron", "noun"], conj: ["conj"], modal: ["verb"], intj: ["intj"], num: ["num", "noun"] };
const csv = (f) => fs.readFileSync(path.join(SRC, f), "utf8").split("\n").slice(1).filter(Boolean).map((l) => l.split(","));
function candidates() {
  const rows = [...csv("cefrj-vocabulary-profile-1.5.csv"), ...csv("octanove-vocabulary-profile-c1c2-1.0.csv")],
    ord = (l) => LEVELS.indexOf(l),
    m = new Map();
  for (const r of rows) {
    const w = r[0].split("/")[0].trim().toLowerCase();
    if (!/^[a-z][a-z'-]*$/.test(w) || w.length < 2 && !["a", "i"].includes(w)) continue;
    const pos = POSMAP[r[1]] || r[1],
      o = m.get(w);
    if (!o || ord(r[2]) < ord(o.lvl)) m.set(w, { w, lvl: r[2], pos });
  }
  return [...m.values()];
}
function freqRank() {
  const m = new Map();
  fs.readFileSync(path.join(SRC, "freq-google-20k.txt"), "utf8").split("\n").filter(Boolean).forEach((w, i) => m.set(w.trim(), i));
  return m;
}
function dictIndex() {
  const idx = new Map();
  for (const f of fs.readdirSync(DICT).filter((x) => /^en-[0-9a-f-]+\.json$/.test(x)))
    for (const e of JSON.parse(fs.readFileSync(path.join(DICT, f), "utf8"))) {
      const k = e[0].toLowerCase();
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(e);
    }
  return idx;
}
const cleanIpa = (s) => String(s || "").replace(/\./g, "").trim();
const cleanGloss = (g) => String(g || "").split(";")[0].replace(/\s+/g, " ").slice(0, 90);
/* chọn mục từ điển hợp loại từ: ưu tiên loại khớp, rồi có IPA */
function dictPick(list, pos) {
  if (!list) return null;
  const want = DICTPOS[pos] || [pos];
  return list.find((e) => e[1] && want.includes(e[2])) || list.find((e) => e[1]) || null;
}
/* chọn đủ QUOTA mỗi cấp, chỉ lấy từ có IPA; trả [{w,lvl,pos,ipa,gloss,rank}] theo cấp rồi hạng tần suất */
function pickWords() {
  const cand = candidates(),
    fr = freqRank(),
    di = dictIndex(),
    out = [];
  for (const lvl of LEVELS) {
    const pool = cand
      .filter((c) => c.lvl === lvl)
      .map((c) => ({ ...c, rank: fr.has(c.w) ? fr.get(c.w) : 99999 }))
      .sort((a, b) => a.rank - b.rank || (a.w < b.w ? -1 : 1));
    let n = 0;
    for (const c of pool) {
      if (n >= QUOTA[lvl]) break;
      const e = dictPick(di.get(c.w), c.pos);
      if (!e) continue;
      out.push({ ...c, ipa: cleanIpa(e[1]), gloss: cleanGloss(e[3]) });
      n++;
    }
  }
  return out;
}
/* vốn Việt có sẵn: chủ đề tự soạn + từ vựng bài học (đã duyệt tay). Trả Map từ -> {vi, ex, exVi, ipa} */
function seeds() {
  const m = new Map(),
    put = (w, o) => {
      w = String(w).toLowerCase();
      if (!/^[a-z][a-z'-]*$/.test(w)) return;
      const p = m.get(w) || {};
      m.set(w, { ...p, ...Object.fromEntries(Object.entries(o).filter(([, v]) => v)) });
    };
  const tp = JSON.parse(fs.readFileSync(path.join(ROOT, "landing/ngoaingu/data/vocab/topics.json"), "utf8"));
  tp.topics.forEach((t) => (t.words.en || []).forEach((r) => put(r[0], { vi: r[2], ex0: r[3] })));
  const cd = path.join(ROOT, "landing/ngoaingu/data/course/en");
  for (const f of fs.readdirSync(cd).filter((x) => /^[abc][12]\.json$/.test(x)))
    JSON.parse(fs.readFileSync(path.join(cd, f), "utf8")).units.forEach((u) =>
      u.lessons.filter((l) => l.type === "vocab").forEach((l) => l.words.forEach((x) => put(x.t, { vi: x.vi, ex: x.ex, exVi: x.exVi, ipa: x.ipa }))));
  return m;
}
/* nghĩa soạn mới: vocab-src/en-vi/*.tsv (từ \t nghĩa Việt \t câu ví dụ \t dịch câu) */
function authored() {
  const m = new Map(),
    d = path.join(SRC, "en-vi");
  if (!fs.existsSync(d)) return m;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".tsv")).sort())
    fs.readFileSync(path.join(d, f), "utf8").split("\n").filter(Boolean).forEach((l) => {
      const c = l.split("\t");
      if (c.length >= 4 && !(c[0] === "word" && c[1] === "vi")) m.set(c[0].trim().toLowerCase(), { vi: c[1].trim(), ex: c[2].trim(), exVi: c[3].trim() });
    });
  return m;
}
module.exports = { ROOT, SRC, OUT, LEVELS, QUOTA, pickWords, seeds, authored };
