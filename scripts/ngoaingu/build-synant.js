/* Sinh data/synant/en-<hex>.json: từ -> {pos: [syn[], ant[]]} từ WordNet 3.0 (Princeton, giấy phép mở).
   Chạy: WN_DIR=<thư mục chứa data.noun, index.noun...> node scripts/ngoaingu/build-synant.js
   (WN_DIR lấy từ gói npm wordnet-db: node_modules/wordnet-db/dict; KHÔNG commit bản WordNet thô.)
   Mảnh dùng đúng shard-key.js; mục: "word": {"n":[[syn..],[ant..]], "a":..., "v":..., "r":...} (pos rỗng thì bỏ). */
const fs = require("fs"),
  path = require("path");
const WN = process.env.WN_DIR;
if (!WN) throw new Error("Thiếu WN_DIR");
const D = path.join(__dirname, "../../landing/ngoaingu/data"),
  OUT = path.join(D, "synant");
const MAX_SYN = 4, MAX_ANT = 3;
const POS = { n: "noun", a: "adj", v: "verb", r: "adv" };
const rd = (f) => fs.readFileSync(path.join(WN, f), "utf8").split("\n").filter((l) => l && l[0] !== " ");
const jr = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const lemma = (w) => w.replace(/_/g, " ");
/* ---- tập từ thông dụng ---- */
const core = new Set(), known = new Set(), rank = new Map(); // rank: càng thấp càng phổ biến (A1=0..C2=5, chủ đề/IELTS=6, từ điển=8)
const LV = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
const setRank = (w, r) => w && /^[a-z][a-z' -]*$/i.test(w) && rank.set(w.toLowerCase(), Math.min(rank.has(w.toLowerCase()) ? rank.get(w.toLowerCase()) : 99, r));
const add = (s, w) => w && /^[a-z][a-z' -]*$/i.test(w) && s.add(w.toLowerCase());
const walk = (d, f) => fs.existsSync(d) && fs.readdirSync(d).forEach((x) => (x.endsWith(".json") ? f(jr(path.join(d, x))) : 0));
jr(path.join(D, "vocab/topics.json")).topics.forEach((t) => t.words.en.forEach((w) => { add(core, w[0]); setRank(w[0], 6); }));
walk(path.join(D, "vocab/en-cefr"), (a) => (Array.isArray(a) ? a : a.words || []).forEach((x) => { add(core, x.w); setRank(x.w, LV[x.lvl] ?? 5); }));
walk(path.join(D, "vocab/ielts-topics"), (o) => (o.words || []).forEach((x) => { add(core, x.w); setRank(x.w, 6); }));
walk(path.join(D, "vocab/exam-layer"), (o) => Object.keys(o.words || {}).forEach((w) => { add(core, w); setRank(w, 7); }));
fs.readdirSync(path.join(D, "dict")).filter((f) => /^en-/.test(f)).forEach((f) => jr(path.join(D, "dict", f)).forEach((r) => add(known, r[0])));
core.forEach((w) => known.add(w));
known.forEach((w) => setRank(w, 8));
const rk = (w) => rank.get(lemma(w)) ?? 99;
/* ---- đọc WordNet ---- */
const syn = {}; // "pos+offset" -> {t, words:[lemma], ptr:[[sym,off,pos,src,tgt]]}
for (const p of ["noun", "verb", "adj", "adv"]) {
  rd("data." + p).forEach((l) => {
    const t = l.split(" "), n = parseInt(t[3], 16), words = [];
    let i = 4;
    for (let k = 0; k < n; k++, i += 2) words.push(t[i].replace(/\(.*\)$/, "").toLowerCase());
    const pc = parseInt(t[i++], 10), ptr = [];
    for (let k = 0; k < pc; k++, i += 4) ptr.push([t[i], t[i + 1], t[i + 2], parseInt(t[i + 3].slice(0, 2), 16), parseInt(t[i + 3].slice(2), 16)]);
    syn[(t[2] === "s" ? "a" : t[2]) + t[0]] = { s: t[2], words, ptr };
  });
}
const okCand = (w) => known.has(lemma(w)) && lemma(w).split(" ").length <= 2;
/* ---- tra cứu theo (từ, pos) ---- */
function antOf(S, w) {
  const out = [], extra = [], idx = S.words.indexOf(w) + 1;
  const take = (sy, wi) =>
    sy.ptr.filter((p) => p[0] === "!" && (wi === 0 || p[3] === wi)).forEach((p) => {
      const T = syn[p[2] + p[1]];
      if (!T) return;
      const w2 = p[4] ? [T.words[p[4] - 1]] : T.words;
      w2.forEach((x) => out.push(x));
      if (p[4]) T.words.slice(0, 2).forEach((x) => extra.push(x)); // cùng synset với từ trái nghĩa (xếp sau)
    });
  take(S, idx);
  if (!out.length && S.s === "s") S.ptr.filter((p) => p[0] === "&").forEach((p) => { // tính từ vệ tinh: qua từ đầu cụm
    const H = syn["a" + p[1]];
    if (H) H.words.forEach((hw) => take(H, H.words.indexOf(hw) + 1));
  });
  return out.concat(extra);
}
const idx = { n: {}, a: {}, v: {}, r: {} };
[["noun", "n"], ["adj", "a"], ["verb", "v"], ["adv", "r"]].forEach(([p, k]) =>
  rd("index." + p).forEach((l) => {
    const t = l.split(" "), pc = parseInt(t[3], 10), sc = parseInt(t[4 + pc], 10), tag = parseInt(t[5 + pc], 10);
    idx[k][t[0]] = { off: t.slice(6 + pc, 6 + pc + sc), tag };
  }));
const tagOf = (w) => Math.max(0, ...Object.values(idx).map((m) => (m[w.replace(/ /g, "_")] || { tag: 0 }).tag)); // độ thông dụng theo WordNet (từ ngoài danh sách chuẩn chỉ nhận khi >= 4)
const byRank = (a) => [...new Set(a)].sort((x, y) => rk(x) - rk(y)); // sort ổn định: giữ thứ tự WordNet khi cùng cấp
function entry(word) {
  const key = word.replace(/ /g, "_"), res = {};
  for (const k of Object.keys(idx)) {
    const e = idx[k][key];
    if (!e) continue;
    const S1 = syn[k + e.off[0]], S2 = e.off[1] && e.tag >= 2 ? syn[k + e.off[1]] : null; // nghĩa đầu; nghĩa 2 chỉ khi từ có tần suất gắn nhãn (tagcount) từ 2
    if (!S1) continue;
    const sy = [], an = [], sim = [];
    const wordsOf = (S) => S.words.filter((x) => x !== key && okCand(x));
    sy.push(...wordsOf(S1));
    if (k === "a") // tính từ: từ trong synset "tương tự" (&) nhưng chỉ khi synset đó là NGHĨA ĐẦU của từ ấy (loại black/wild cho angry, hot cho good)
      S1.ptr.filter((q) => q[0] === "&").slice(0, 10).forEach((q) => (syn["a" + q[1]] || { words: [] }).words.slice(0, 3).forEach((x) =>
        x !== key && okCand(x) && rk(x) <= 4 && idx.a[x] && idx.a[x].off[0] === q[1] && sim.push(x)));
    const s2w = S2 && sy.length + sim.length < 1 ? wordsOf(S2).filter((x) => rk(x) <= 3) : []; // nghĩa 2 chỉ bù khi nghĩa đầu không có từ nào, và chỉ từ A1–B2
    const A = antOf(S1, key); // trái nghĩa trực tiếp của nghĩa đầu + từ đồng nghĩa của chính từ đó
    if (!A.length && S2) A.push(...antOf(S2, key).slice(0, 1));
    A.forEach((x) => okCand(x) && x !== key && an.push(x));
    const keepAnt = new Set(an);
    const tier = (a, max) => byRank(a).filter((x) => rk(x) <= max); // đồng nghĩa: chỉ từ trong danh sách chuẩn (CEFR/chủ đề/IELTS/thi); trái nghĩa: nới tới từ điển
    const a = tier(an, 8).slice(0, MAX_ANT).map(lemma);
    const seen = new Set(), s = [];
    [sy, sim, s2w].forEach((g) => tier(g, 8).filter((x) => rk(x) <= 7 || tagOf(x) >= 4).forEach((x) => !seen.has(x) && !keepAnt.has(x) && (seen.add(x), s.push(lemma(x))))); // nhóm nghĩa đầu trước, mỗi nhóm xếp theo độ phổ biến
    s.length = Math.min(s.length, MAX_SYN);
    if (s.length || a.length) res[k] = a.length ? [s, a] : [s];
  }
  return res;
}
/* ---- lớp soạn tay (synant-curated.json): ưu tiên, đặt trước, bù bằng WordNet; từ ngoài tập từ site vẫn nhận (rất thông dụng) ---- */
const CUR = jr(path.join(__dirname, "synant-curated.json"));
const uniq = (a) => [...new Set(a)];
function merge(word, e) {
  const c = CUR[word];
  if (!c) return e;
  const out = {};
  for (const k of new Set([...Object.keys(e), ...Object.keys(c)])) {
    const [cs = [], ca = []] = c[k] || [], [ws = [], wa = []] = e[k] || [];
    const a = uniq([...ca, ...wa]).filter((x) => x !== word).slice(0, MAX_ANT), A = new Set(a);
    const s = uniq([...cs, ...ws]).filter((x) => x !== word && !A.has(x)).slice(0, MAX_SYN);
    if (s.length || a.length) out[k] = a.length ? [s, a] : [s];
  }
  return out;
}
/* ---- ghi mảnh ---- */
const shards = {};
let n = 0;
uniq([...known, ...Object.keys(CUR)]).filter((w) => w.split(" ").length <= 2).sort().forEach((w) => {
  const e = merge(w, entry(w));
  if (!Object.keys(e).length) return;
  const c = /[a-z]/.test(w[0]) ? w[0] : "_";
  (shards[c] = shards[c] || {})[w] = e;
  n++;
});
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let size = 0;
const meta = {};
for (const c of Object.keys(shards).sort()) {
  const s = JSON.stringify(shards[c]);
  fs.writeFileSync(path.join(OUT, "en-" + c.codePointAt(0).toString(16) + ".json"), s);
  meta[c] = Object.keys(shards[c]).length;
  size += s.length;
}
fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify({ en: meta }));
const miss = Object.keys(CUR).filter((w) => !known.has(w));
if (miss.length) console.log("khóa tay ngoài tập từ site:", miss.join(","));
console.log("từ:", n, "mảnh:", Object.keys(shards).length, "dung lượng:", (size / 1024).toFixed(0) + "KB");
