/* Hàm dựng bài nghe/đọc theo hợp đồng PLAN-NGOAINGU-NGHE-DOC-XEP-LOP mục 1. */
const words = s => (s.match(/[A-Za-z0-9']+/g) || []).length;
const why = (we, wv) => ({ vi: wv, en: we });
exports.mc = (qe, qv, choices, a, we, wv) => ({ kind: "mc", q: { vi: qv, en: qe }, choices, a, why: why(we, wv) });
exports.tf = (qe, qv, val, we, wv) => ({ kind: "tf", q: { vi: qv, en: qe }, choices: ["True", "False"], a: val ? 0 : 1, why: why(we, wv) });
/* dialog: mảng chuỗi "A: ..." / "B: ..." hoặc đoạn độc thoại không nhãn */
exports.listen = (level, n, topic, titleEn, titleVi, dialog, gloss, quiz) => {
  const text = [];
  for (const l of dialog) {
    const m = /^([AB]): (.*)$/.exec(l);
    if (m) { text.push({ who: m[1], t: m[2] }); continue; }
    const ss = l.match(/[^.!?]+[.!?]+(\s|$)/g) || [l];   /* độc thoại: mỗi câu một dòng */
    for (const x of ss) text.push({ t: x.trim() });
  }
  const w = text.reduce((s, x) => s + words(x.t), 0);
  return { id: `en-listen-${level}-${String(n).padStart(2, "0")}`, level: level.toUpperCase(), topic, title: { vi: titleVi, en: titleEn },
    secs: Math.round(w / 2.3), text, gloss, quiz };
};
exports.read = (level, n, topic, titleEn, titleVi, paras, gloss, quiz) => {
  const text = paras.map(t => ({ t }));
  const w = paras.reduce((s, x) => s + words(x), 0);
  return { id: `en-read-${level}-${String(n).padStart(2, "0")}`, level: level.toUpperCase(), topic, title: { vi: titleVi, en: titleEn },
    secs: Math.round(w / 3.3), text, gloss, quiz };
};
exports.words = words;
