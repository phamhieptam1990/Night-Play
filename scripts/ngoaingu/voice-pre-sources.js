/* Bộ rút chuỗi mà nút loa Ngoại Ngữ có thể đọc. collect(emit): emit(lang, prio, src, text). prio: 0 = từ vựng chính, 1 = câu mẫu, 2 = còn lại. */
"use strict";
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "../../landing/ngoaingu/data");
const rd = f => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const ls = (d, re) => fs.readdirSync(path.join(D, d)).filter(f => re.test(f)).sort().map(f => d + "/" + f);
const safe = (f, fn) => { try { fn(rd(f), f); } catch (e) { console.error("bỏ qua", f, e.message); } };
const S = x => (typeof x === "string" ? x : "");

function en(emit) {
  const e = (p, s, t) => emit("en", p, s, t);
  for (const f of ls("vocab/en-cefr", /^[a-c][12]-\d+\.json$/)) safe(f, j => j.forEach(w => { e(0, "cefr-từ", w.w); e(1, "cefr-câu", w.ex); }));
  for (const f of ls("vocab/exam-layer", /^[a-z]\.json$/)) safe(f, j => { for (const w in j.words) { const o = j.words[w]; e(0, "exam-từ", w); (o.c || []).forEach(c => e(1, "exam-cụm", c)); e(1, "exam-câu", o.s && o.s.en); } });
  for (const f of ls("vocab/ielts-topics", /^(?!index).*\.json$/)) safe(f, j => j.words.forEach(w => { e(0, "ielts-từ", w.w); e(1, "ielts-câu", w.ex); }));
  safe("vocab/topics.json", j => j.topics.forEach(t => (t.words.en || []).forEach(w => { e(0, "chủ-đề-từ", w[0]); e(1, "chủ-đề-câu", w[3]); })));
  for (const f of ls("course/en", /\.json$/)) safe(f, j => j.units.forEach(u => u.lessons.forEach(l => (l.words || []).forEach(w => { e(0, "khoá-từ", w.t); e(1, "khoá-câu", w.ex); }))));
  for (const f of ls("grammar/en", /^[abc][12]\.json$/)) safe(f, j => j.forEach(g => (g.ex || []).forEach(x => e(1, "ngữ-pháp-câu", x[0]))));
  safe("situations/en.json", j => j.list.forEach(s => { (s.tips || []).forEach(t => e(1, "tình-huống-gợi-ý", t[0])); (s.d || []).forEach(t => e(1, "tình-huống-thoại", t[1])); }));
  for (const f of ls("practice/en", /^(listen|read)-.*\.json$/)) safe(f, j => j.forEach(p => (p.text || []).forEach(l => e(1, "luyện-nghe-đọc", l.t))));
  /* P2: toàn bộ từ điển + câu ví dụ từ điển + đồng/trái nghĩa */
  const heads = new Set();
  for (const f of ls("dict", /^en-[0-9a-f]+\.json$/)) safe(f, j => j.forEach(r => { if (!heads.has(r[0])) { heads.add(r[0]); e(2, "từ-điển-mục", r[0]); } }));
  for (const f of ls("dict", /^ex-en-[0-9a-f]+\.json$/)) safe(f, j => { for (const w in j) e(2, "từ-điển-câu1", j[w][0]); });
  for (const f of ls("dict", /^mx-en-[0-9a-f]+\.json$/)) safe(f, j => { for (const w in j) j[w].forEach(x => e(2, "từ-điển-câu-thêm", x[0])); });
  for (const f of ls("synant", /^en-[0-9a-f]+\.json$/)) safe(f, j => { for (const w in j) { e(2, "đồng-trái-nghĩa", w); for (const p in j[w]) j[w][p].forEach(a => a.forEach(s => e(2, "đồng-trái-nghĩa", s))); } });
}
function vi(emit) {   /* tiếng Việt: nghĩa + câu dịch hiển thị trên thẻ (nếu nút loa đọc phần Việt) */
  const e = (p, s, t) => emit("vi", p, s, t);
  for (const f of ls("vocab/en-cefr", /^[a-c][12]-\d+\.json$/)) safe(f, j => j.forEach(w => { e(1, "cefr-nghĩa", w.vi); e(2, "cefr-câu-dịch", w.exVi); }));
  for (const f of ls("course/en", /\.json$/)) safe(f, j => j.units.forEach(u => u.lessons.forEach(l => (l.words || []).forEach(w => { e(1, "khoá-nghĩa", w.vi); e(2, "khoá-câu-dịch", w.exVi); }))));
  for (const f of ls("grammar/en", /^[abc][12]\.json$/)) safe(f, j => j.forEach(g => (g.ex || []).forEach(x => e(2, "ngữ-pháp-dịch", x[1]))));
  for (const f of ls("dict", /^ex-en-[0-9a-f]+\.json$/)) safe(f, j => { for (const w in j) e(2, "từ-điển-dịch", j[w][1]); });
}
function ja(emit) {
  const e = (p, s, t) => emit("ja", p, s, t);
  for (const f of ls("vocab/ja-jlpt", /^n\d-\d+\.json$/)) safe(f, j => j.forEach(w => { e(0, "jlpt-từ", w.w); e(1, "jlpt-câu", w.ex); }));
  safe("situations/ja.json", j => j.list.forEach(s => { (s.tips || []).forEach(t => e(1, "tình-huống-gợi-ý", t[0])); }));
}
function ko(emit) {
  const e = (p, s, t) => emit("ko", p, s, t);
  for (const f of ls("vocab/ko-topik", /^t\d-\d+\.json$/)) safe(f, j => j.forEach(w => { e(0, "topik-từ", w.w); e(1, "topik-câu", w.ex); }));
  safe("situations/ko.json", j => j.list.forEach(s => { (s.tips || []).forEach(t => e(1, "tình-huống-gợi-ý", t[0])); }));
}
/* NHÓM "lesson" (prio ≥ 10 = 10 + bậc: A1 → C2 → luyện thi): mọi chữ nút loa đọc trong bài học của lộ trình course/<lang>/*.json.
   Chạy hết bậc thấp trước để dừng giữa chừng vẫn có ích. */
const LV = { a1: 10, a2: 11, b1: 12, b2: 13, c1: 14, c2: 15 };
function lessons(emit) {
  for (const lang of ["en", "ja", "ko"]) for (const f of ls("course/" + lang, /\.json$/)) safe(f, j => {
    const p = LV[path.basename(f, ".json")] || 16, e = (s, t) => emit(lang, p, "bài-" + s, t);
    const walk = (x) => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (!x || typeof x !== "object") return;
      if (x.words) x.words.forEach(w => { e("từ", w.t); e("câu", w.ex); });
      if (x.examples) x.examples.forEach(w => e("ngữ-pháp", w.t));
      if (x.dialog) x.dialog.forEach(w => e("thoại", w.t));
      if (x.quiz) x.quiz.forEach(q => { if (q.kind === "listen") e("nghe-đề", q.t); if (q.audio) e("nghe-đề", q.audio); });
      if (x.kind && x.kind !== "listen" && typeof x.t === "string") e("bài-tập", x.kind === "fill" ? x.t.replace(/_{2,}|＿+/, typeof x.a === "string" ? x.a : "") : x.t);   // câu đích của bài tập (xếp câu/điền/trắc nghiệm): nút loa + đọc khi đúng
      if (x.opener) e("ai-mở", x.opener.t);
      if (x.mustUse) x.mustUse.forEach(m => e("ai-mẫu", m));
      if (x.model) e("bài-mẫu", x.model.t);
      if (typeof x.audio === "string") e("nghe-đề", x.audio);
      for (const k in x) if (x[k] && typeof x[k] === "object" && !["title", "cando", "rubric"].includes(k)) walk(x[k]);
    };
    walk(j.units);
  });
}
/* lộ trình kế hoạch (data/plans) + luyện nói theo bài (lessons.<lang>.json): thuộc nhóm lesson (prio 10) */
function plans(emit) {
  for (const lang of ["en", "ja", "ko"]) {
    const e = (src, t) => emit(lang, 10, "bài-" + src, t);
    safe("plans/" + lang + ".json", j => ["seven", "thirty"].forEach(k => (j[k] || []).forEach(x => { (x.s || []).forEach(a => e("kế-hoạch-câu", a[0])); (x.d || []).forEach(a => e("kế-hoạch-thoại", a[1])); (x.f || []).forEach(a => e("kế-hoạch-điền", String(a[0]).replace("___", a[2]))); })));
    safe("lessons." + lang + ".json", j => j.situations.forEach(s => s.items.forEach(a => { e("nói-gợi", a[0]); String(a[3] || "").split("|").forEach(x => e("nói-đáp", x)); (a[7] || "").split("|").forEach(x => e("nói-đáp", x)); })));
  }
}
/* nhóm "situations" (prio 20): tình huống en/ja/ko (gợi ý + lời thoại) + lời giải ngữ pháp trợ lý; nhóm "readlisten" (prio 30): bài nghe, câu nghe của kiểm tra trình độ, từ chú giải bài đọc (bài đọc nguyên văn KHÔNG có nút loa) */
function situations(emit) {
  for (const lang of ["en", "ja", "ko"]) safe("situations/" + lang + ".json", j => j.list.forEach(s => {
    (s.tips || []).forEach(t => emit(lang, 20, "tình-huống", t[0])); (s.d || []).forEach(t => emit(lang, 20, "tình-huống", t[1]));
  }));
  safe("roleplay/grammar.json", j => j.list.forEach(x => emit("en", 20, "trợ-lý-ngữ-pháp", x.en)));
}
function readListen(emit) {
  for (const f of ls("practice/en", /^listen-.*\.json$/)) safe(f, j => j.forEach(p => (p.text || []).forEach(l => emit("en", 30, "nghe-bài", l.t))));
  for (const f of ls("practice/en", /^read-.*\.json$/)) safe(f, j => j.forEach(p => Object.keys(p.gloss || {}).forEach(w => emit("en", 30, "đọc-chú-giải", w))));
  safe("practice/en/placement.json", j => j.forEach(x => x.t && emit("en", 30, "kiểm-tra-nghe", x.t)));
}
module.exports = { collect(emit) { const g = (l, p, s, t) => { t = S(t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); if (t && /[\p{L}\p{N}]/u.test(t)) emit(l, p, s, t); }; en(g); vi(g); ja(g); ko(g); lessons(g); plans(g); situations(g); readListen(g); } };
