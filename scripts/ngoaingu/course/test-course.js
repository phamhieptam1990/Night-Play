#!/usr/bin/env node
/* Kiểm hợp đồng dữ liệu khoá học: đọc tệp JSON đã sinh trong landing/ngoaingu/data/course. */
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "../../../landing/ngoaingu/data/course");
const errs = [];
const err = (w, m) => errs.push(w + ": " + m);
const DIA = { test: t => /[đĐ]/.test(t) || /[\u0300-\u0309\u0323\u031B\u0302\u0306]/.test(t.normalize("NFD")) };
const TYPES = ["vocab", "grammar", "listen", "ai", "task"];
const bil = (o, w, needDia) => {
  for (const k of ["vi", "en"]) if (!o || typeof o[k] !== "string" || !o[k].trim()) return err(w, "thiếu " + k);
  if (needDia && o.vi.length > 12 && !DIA.test(o.vi) && !/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(o.vi)) err(w, "tiếng Việt thiếu dấu: " + o.vi);
};
const str = (s, w) => { if (typeof s !== "string" || !s.trim()) err(w, "chuỗi rỗng/thiếu"); };
const same = (x, y) => [...x].sort().join("\u0001") === [...y].sort().join("\u0001");
function item(it, w) {
  if (!["mc", "fill", "order", "listen"].includes(it.kind)) return err(w, "kind sai");
  if (typeof it.q === "string") str(it.q, w + ".q"); else bil(it.q, w + ".q", true);
  if (it.why) bil(it.why, w + ".why", true);
  if (it.kind === "mc" || it.kind === "listen") {
    if (!Array.isArray(it.choices) || it.choices.length < 2) return err(w, "thiếu choices");
    it.choices.forEach((c, i) => str(c, `${w}.choices[${i}]`));
    if (!Number.isInteger(it.a) || it.a < 0 || it.a >= it.choices.length) err(w, "a không hợp lệ");
    if (new Set(it.choices).size !== it.choices.length) err(w, "choices trùng");
    if (it.kind === "listen") str(it.t, w + ".t");
  } else if (it.kind === "fill") {
    str(it.a, w + ".a"); str(it.t, w + ".t");
    if (it.choices && !it.choices.includes(it.a)) err(w, "fill: choices phải chứa đáp án a");
    if (typeof it.t === "string" && !it.t.includes("___")) err(w, "fill thiếu ___");
  } else {
    if (!Array.isArray(it.a) || !Array.isArray(it.choices) || !same(it.a, it.choices)) err(w, "order: a phải là hoán vị của choices");
    if (it.a && it.choices && it.a.join(" ") === it.choices.join(" ")) err(w, "order: choices chưa xáo");
  }
}
let prepMode = false;
const seen = new Set(); let vocabSeen = new Set(), curLang = "en";
const IRR = { go: "went", see: "saw", have: "has", eat: "ate", buy: "bought", get: "got", is: "was", are: "were", do: "did", make: "made" };
const exHas = (ex, t) => {
  if (curLang === "ja") { const b = t.replace(/(ます|です)$/, "") || t; return (ex || "").includes(b) || (b.length >= 2 && (ex || "").includes(b.replace(/する$/, "").slice(0, -1) || b)); }   // dạng chia: thử bỏ kana cuối (廃れる → 廃れ)   // tiếng Nhật: không tách từ, bỏ đuôi ます/です để khớp các dạng chia
  if (curLang === "ko") { const ks = t.split(" "); return ks.filter(k => { const st = k.replace(/(하)?다$/, "") || k; return (ex || "").includes(st.length > 1 ? st.slice(0, -1) : st); }).length >= Math.ceil(ks.length / 2); }   // dạng chia: bỏ 다/하다 rồi lùi một âm tiết
  ex = (ex || "").toLowerCase(); t = t.toLowerCase(); return ex.includes(t.slice(0, Math.max(2, t.length - 1))) || (IRR[t] && ex.includes(IRR[t])); };
const uid = (id, w) => { if (seen.has(id)) err(w, "id trùng " + id); seen.add(id); };
function lesson(l, u, k) {
  const w = `${u.id}.l${k + 1}`;
  uid(l.id, w);
  if (l.id !== `${u.id}-l${k + 1}`) err(w, "id sai: " + l.id);
  if (l.type !== TYPES[k]) err(w, `type phải là ${TYPES[k]}`);
  bil(l.title, w + ".title", true);
  if (l.type === "vocab") {
    if (!l.words || l.words.length < 8 || l.words.length > 12) err(w, "vocab cần 8–12 từ");
    (l.words || []).forEach((x, i) => {
      (prepMode ? ["t", "vi", "ex", "exVi"] : ["t", "vi", "ipa", "ex", "exVi"]).forEach(f => str(x[f], `${w}.words[${i}].${f}`));   // luyện thi: cụm dài, ipa không bắt buộc
      if (curLang === "en" && /[ːɒɐ]/.test(x.ipa || "")) err(w, `ipa kiểu UK/dấu dài (dùng US, không ː): ${x.t} /${x.ipa}/`);
      if (!exHas(x.ex, x.t)) err(w, `ex không chứa từ "${x.t}": ${x.ex}`);
      if (vocabSeen.has(x.t.toLowerCase()) && !/^(ja|ko)-c[12]-/.test(w)) err(w, `từ trùng giữa các chương: ${x.t}`); vocabSeen.add(x.t.toLowerCase());
    });
  } else if (l.type === "grammar") {
    bil(l.point, w + ".point", true); bil(l.rule, w + ".rule", true);
    if (!l.examples || l.examples.length < 4 || l.examples.length > 6) err(w, "grammar cần 4–6 ví dụ");
    (l.examples || []).forEach((x, i) => { str(x.t, `${w}.ex${i}.t`); str(x.vi, `${w}.ex${i}.vi`); });
    if (!l.quiz || l.quiz.length !== 4) err(w, "grammar cần 4 câu quiz");
    (l.quiz || []).forEach((q, i) => item(q, `${w}.quiz${i}`));
  } else if (l.type === "listen") {
    if (!l.dialog || l.dialog.length < 6 || l.dialog.length > 10) err(w, "dialog cần 6–10 dòng");
    (l.dialog || []).forEach((d, i) => { if (!["A", "B"].includes(d.who)) err(w, "who sai"); str(d.t, `${w}.d${i}.t`); str(d.vi, `${w}.d${i}.vi`); });
    if (!l.quiz || l.quiz.length < 3 || l.quiz.length > 4) err(w, "listen cần 3–4 quiz");
    (l.quiz || []).forEach((q, i) => item(q, `${w}.quiz${i}`));
  } else if (l.type === "ai") {
    bil(l.goal, w + ".goal", true);
    if (!l.mustUse || l.mustUse.length < 3 || l.mustUse.length > 5) err(w, "mustUse cần 3–5");
    (l.mustUse || []).forEach((s, i) => str(s, `${w}.mustUse${i}`));
    str(l.opener && l.opener.t, w + ".opener.t"); str(l.opener && l.opener.vi, w + ".opener.vi");
    rubric(l.rubric, w);
  } else if (l.type === "task") {
    if (!["speak", "write"].includes(l.kind)) err(w, "kind sai");
    bil(l.prompt, w + ".prompt", true); str(l.model && l.model.t, w + ".model.t"); str(l.model && l.model.vi, w + ".model.vi");
    rubric(l.rubric, w);
  }
}
function rubric(r, w) {
  if (!r || r.length !== 3) return err(w, "rubric cần 3 tiêu chí");
  r.forEach((x, i) => { str(x.k, `${w}.rubric${i}.k`); bil(x, `${w}.rubric${i}`, true); });
}
function course(file, lang, lv, prep) {
  const c = JSON.parse(fs.readFileSync(file, "utf8"));
  prepMode = !!prep;
  if (prep) {
    if (c.level !== lv || c.prep !== true) err(file, "khoá luyện thi cần level=" + lv + " và prep:true");
    bil(c.note, "course.note", true);
    if (!/không phải đề thi thật/i.test(c.note.vi) || !/not real exam papers/i.test(c.note.en)) err("course.note", "thiếu lời tuyên bố không phải đề thật");
    if (!/không liên kết/i.test(c.note.vi) || !/not affiliated/i.test(c.note.en)) err("course.note", "thiếu lời tuyên bố không liên kết");
  }
  if (curLang !== lang) vocabSeen = new Set();
  curLang = lang;   // trùng từ chỉ kiểm trong cùng một ngôn ngữ
  if (c.lang !== lang || (!prep && c.level !== lv)) err(file, "lang/level sai");
  bil(c.title, "course.title", true);
  if (!["draft", "ok"].includes(c.review)) err("course", "review sai");
  c.units.forEach((u, i) => {
    const w = u.id;
    const want = `${lang}-${lv.toLowerCase()}-u${i + 1}`;
    if (u.id !== want || u.n !== i + 1 || !(prep ? /^[a-z]+-[a-z]{3,12}-u\d+$/ : /^[a-z]+-[abc]\d-u\d+$/).test(u.id)) err(w, "id/n sai, cần " + want);
    uid(u.id, w); bil(u.title, w + ".title", true);
    for (const k of ["vi", "en"]) { if (!u.cando || !u.cando[k] || !u.cando[k].length) err(w, "cando." + k + " rỗng"); (u.cando[k] || []).forEach(s => str(s, w + ".cando")); }
    if (!u.lessons || u.lessons.length !== 5) return err(w, "cần đúng 5 bài");
    u.lessons.forEach((l, k) => lesson(l, u, k));
    if (!u.test || !(u.test.pass > 0 && u.test.pass <= 1)) err(w, "test.pass sai");
    if (!u.test.items || u.test.items.length < 10) err(w, "test cần ≥10 câu");
    (u.test.items || []).forEach((q, k) => item(q, `${w}.test${k}`));
  });
  return c.units.length;
}
const idx = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
let units = 0;
for (const [lang, L] of Object.entries(idx.langs))
  for (const [lv, v] of Object.entries(L.levels)) {
    if (v.soon) continue;
    const n = course(path.join(DIR, lang, lv.toLowerCase() + ".json"), lang, lv);
    if (v.units !== n) err(lang + lv, `index.units ${v.units} ≠ ${n}`);
    units += n;
  }
for (const [lang, L] of Object.entries(idx.langs))
  for (const [id, v] of Object.entries(L.prep || {})) {
    if (!/^[a-z]{3,12}$/.test(id)) err(lang + " prep " + id, "id sai");
    bil(v.title, `index ${lang} prep ${id}.title`, true); bil(v.note, `index ${lang} prep ${id}.note`, true);
    const n = course(path.join(DIR, lang, "prep-" + id + ".json"), lang, id, true);
    if (v.units !== n) err(lang + " prep " + id, `index.units ${v.units} ≠ ${n}`);
    units += n;
  }
/* mọi tệp khoá có sẵn đều phải được index liệt kê (và đã được kiểm ở trên) */
for (const lang of fs.readdirSync(DIR).filter(f => fs.statSync(path.join(DIR, f)).isDirectory()))
  for (const f of fs.readdirSync(path.join(DIR, lang))) {
    const pm = /^prep-([a-z]+)\.json$/.exec(f);
    if (pm) { if (!(idx.langs[lang] && idx.langs[lang].prep && idx.langs[lang].prep[pm[1]])) err(lang + "/" + f, "tệp luyện thi không có trong index"); continue; }
    const v = idx.langs[lang] && idx.langs[lang].levels[f.replace(".json", "").toUpperCase()];
    if (!v || v.soon) err(lang + "/" + f, "có tệp khoá nhưng index không liệt kê");
  }
if (errs.length) { console.error("✗ " + errs.length + " lỗi:\n" + errs.slice(0, 60).join("\n")); process.exit(1); }
console.log(`✓ khoá học hợp lệ (${units} chương)`);
