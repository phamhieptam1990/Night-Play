#!/usr/bin/env node
/* Kiểm hợp đồng dữ liệu luyện nghe/đọc/xếp lớp trong landing/ngoaingu/data/practice/en. */
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "../../../landing/ngoaingu/data/practice/en");
const { words } = require("./src/en/h");
const errs = [], warns = [];
const err = (w, m) => errs.push(w + ": " + m);
const DIA = t => /[đĐ]/.test(t) || /[̀-̛̣̉̂̆]/.test(t.normalize("NFD"));
const bil = (o, w) => {
  for (const k of ["vi", "en"]) if (!o || typeof o[k] !== "string" || !o[k].trim()) return err(w, "thiếu " + k);
  if (o.vi.length > 12 && !DIA(o.vi)) err(w, "vi thiếu dấu: " + o.vi);
};
const str = (s, w) => { if (typeof s !== "string" || !s.trim()) err(w, "chuỗi rỗng/thiếu"); };
function item(it, w) {
  if (!["mc", "tf", "fill", "listen"].includes(it.kind)) return err(w, "kind sai");
  if (typeof it.q === "string") str(it.q, w + ".q"); else bil(it.q, w + ".q");
  bil(it.why, w + ".why");
  if (it.kind === "fill") {
    str(it.a, w + ".a"); str(it.t, w + ".t");
    if (!it.choices || !it.choices.includes(it.a)) err(w, "fill: choices phải chứa a");
    if (!(it.t || "").includes("___")) err(w, "fill thiếu ___");
    return;
  }
  if (!Array.isArray(it.choices) || it.choices.length < 2) return err(w, "thiếu choices");
  it.choices.forEach((c, i) => str(c, `${w}.choices[${i}]`));
  if (new Set(it.choices).size !== it.choices.length) err(w, "choices trùng");
  if (!Number.isInteger(it.a) || it.a < 0 || it.a >= it.choices.length) err(w, "a không hợp lệ");
  if (it.kind === "tf" && it.choices.length !== 2) err(w, "tf cần 2 choices");
  if (it.kind === "listen") str(it.t, w + ".t");
}
const RANGE = { listen: [60, 140], read: [80, 250] };
const ids = new Set(), dist = [0, 0, 0, 0];
function lesson(l, kind, lv) {
  const w = l.id || "?";
  if (ids.has(l.id)) err(w, "id trùng"); ids.add(l.id);
  if (l.id !== undefined && !new RegExp(`^en-${kind}-${lv}-\\d\\d$`).test(l.id)) err(w, "id sai khuôn");
  if (l.level !== lv.toUpperCase()) err(w, "level sai");
  str(l.topic, w + ".topic"); bil(l.title, w + ".title");
  if (!(l.secs > 10 && l.secs < 400)) err(w, "secs lạ " + l.secs);
  if (!Array.isArray(l.text) || !l.text.length) return err(w, "thiếu text");
  l.text.forEach((x, i) => { str(x.t, `${w}.text[${i}]`); if (x.who && !["A", "B"].includes(x.who)) err(w, "who sai"); });
  const n = l.text.reduce((s, x) => s + words(x.t), 0), [lo, hi] = RANGE[kind];
  if (n < lo || n > hi) err(w, `số từ ${n} ngoài ${lo}–${hi}`);
  if (kind === "listen" && (l.text.length < 6 || l.text.length > 20)) err(w, "số lượt thoại " + l.text.length);
  if (kind === "read" && (l.text.length < 2 || l.text.length > 6)) err(w, "số đoạn " + l.text.length);
  const full = l.text.map(x => x.t).join(" ").toLowerCase();
  const g = Object.entries(l.gloss || {});
  if (kind === "read" && g.length < 8) err(w, "gloss < 8 từ");
  for (const [k, v] of g) { str(v, `${w}.gloss.${k}`); if (!full.includes(k.toLowerCase())) err(w, "gloss không có trong bài: " + k); }
  if (!Array.isArray(l.quiz) || l.quiz.length < 4 || l.quiz.length > 5) return err(w, "quiz cần 4–5 câu");
  l.quiz.forEach((it, i) => { item(it, `${w}.quiz[${i}]`); if (it.kind === "mc") dist[it.a]++;
    const qe = typeof it.q === "string" ? it.q : it.q.en;
    if (it.kind === "mc" && it.choices && it.choices[it.a] && qe.toLowerCase().includes(it.choices[it.a].toLowerCase()) && it.choices[it.a].length > 4) warns.push(`${w}.quiz[${i}]: đáp án nằm trong câu hỏi`); });
}
let nLessons = 0;
for (const lv of ["a1", "a2", "b1", "b2"]) for (const kind of ["listen", "read"]) {
  const f = path.join(DIR, `${kind}-${lv}.json`);
  if (!fs.existsSync(f)) continue;
  const arr = JSON.parse(fs.readFileSync(f, "utf8"));
  if (arr.length !== 8) err(`${kind}-${lv}`, "cần 8 bài, có " + arr.length);
  arr.forEach(l => { lesson(l, kind, lv); nLessons++; });
}
const pf = path.join(DIR, "placement.json");
if (fs.existsSync(pf)) {
  const p = JSON.parse(fs.readFileSync(pf, "utf8"));
  if (p.length !== 36) err("placement", "cần 36 câu, có " + p.length);
  const per = {}, pid = new Set();
  p.forEach((q, i) => {
    const w = "placement[" + i + "]" + q.id;
    if (pid.has(q.id)) err(w, "id trùng"); pid.add(q.id);
    if (!["A1", "A2", "B1", "B2"].includes(q.level)) err(w, "level sai");
    if (!["vocab", "grammar", "read", "listen"].includes(q.skill)) err(w, "skill sai");
    per[q.level] = (per[q.level] || 0) + 1;
    item(q, w);
    if (q.skill === "read") str(q.passage, w + ".passage");
    if (q.skill === "listen") { str(q.t, w + ".t"); if (q.kind !== "listen") err(w, "listen phải kind=listen"); }
    if (i > 0 && ["A1", "A2", "B1", "B2"].indexOf(q.level) < ["A1", "A2", "B1", "B2"].indexOf(p[i - 1].level)) err(w, "không xếp dễ→khó");
  });
  for (const lv of ["A1", "A2", "B1", "B2"]) if (per[lv] !== 9) err("placement", `${lv} có ${per[lv]} câu, cần 9`);
  for (const lv of ["A1", "A2", "B1", "B2"]) for (const s of ["vocab", "grammar", "read", "listen"]) if (!p.some(q => q.level === lv && q.skill === s)) err("placement", `${lv} thiếu ${s}`);
}
const tot = dist.reduce((a, b) => a + b, 0);
if (tot) console.log("Phân bố đáp án mc A/B/C/D:", dist.join("/"));
warns.slice(0, 20).forEach(x => console.log("cảnh báo:", x));
if (errs.length) { console.log(errs.slice(0, 60).join("\n")); console.log(`✗ ${errs.length} lỗi`); process.exit(1); }
console.log(`✓ test-practice đạt (${nLessons} bài)`);
