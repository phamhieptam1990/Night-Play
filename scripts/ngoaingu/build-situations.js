/* Sinh data/situations/{en,ja,ko}.json cho Kho tình huống từ sit-src-en.txt (+ sit-src-ja.txt, sit-src-ko.txt: dịch TỪNG DÒNG của bản Anh).
   Mỗi tình huống: id, icon (chủ đề), trình độ, tiêu đề/bối cảnh VI+EN, 2 cụm hữu ích (tips), hội thoại (vai A đối tác, B người học).
   Kiểm: đủ 24+ tình huống, JA/KO khớp từng dòng và vai với bản Anh, JA có cách đọc khi có chữ Hán, icon tồn tại. */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", "..");
let bad = 0;
const chk = (c, m) => {
  if (!c) {
    console.log("✗", m);
    bad++;
  }
};
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8").split("\n");
function parse(file, en) {
  const out = [];
  let cur = null;
  read(file).forEach((l) => {
    if (!l.trim() || l[0] === "#") return;
    if (l.indexOf("== ") === 0) {
      const p = l.slice(3).split("|");
      cur = en ? { id: p[0], ic: p[1], lv: p[2], t: p[3], te: p[4], st: p[5], ste: p[6], tips: [], d: [] } : { id: p[0], tips: [], d: [] };
      out.push(cur);
      return;
    }
    const k = l.slice(0, 2),
      v = l.slice(3).split("|");
    if (k === "T:") cur.tips.push(v);
    else if (k === "D:") cur.d.push(v);
  });
  return out;
}
const EN = parse("sit-src-en.txt", true);
chk(EN.length >= 24, "cần ít nhất 24 tình huống, có " + EN.length);
const ids = new Set();
EN.forEach((s) => {
  chk(!ids.has(s.id), "trùng id " + s.id);
  ids.add(s.id);
  chk(s.tips.length === 2 && s.d.length >= 8, s.id + ": cần 2 cụm hữu ích và ≥ 8 lượt thoại");
  chk(
    s.d.filter((x) => x[0] === "B").length >= 3 && s.d.every((x) => x.length === 3 && (x[0] === "A" || x[0] === "B")),
    s.id + ": hội thoại sai (≥3 lượt B)",
  );
  chk(["A1", "A2", "B1"].indexOf(s.lv) >= 0, s.id + ": trình độ lạ " + s.lv);
  chk(fs.existsSync(path.join(root, "landing/ngoaingu/assets/icons", s.ic + ".svg")), s.id + ": thiếu icon " + s.ic);
});
const hasKanji = (x) => /[㐀-鿿]/.test(x);
function target(lang) {
  const T = Object.fromEntries(parse("sit-src-" + lang + ".txt", false).map((s) => [s.id, s]));
  const clean = (x) => (lang === "ja" ? x.replace(/ /g, "") : x);
  return EN.map((e) => {
    const t = T[e.id];
    if (!t) {
      chk(false, lang + " " + e.id + ": thiếu");
      return null;
    }
    const id = lang + " " + e.id;
    chk(
      t.tips.length === e.tips.length && t.d.length === e.d.length,
      id + ": lệch số dòng T/D (" + t.tips.length + "/" + t.d.length + " so với " + e.tips.length + "/" + e.d.length + ")",
    );
    const rd = (txt, r) => (lang === "ja" ? (r ? r.replace(/ /g, "") : hasKanji(txt) ? "" : clean(txt)) : r || "");
    const tips = t.tips.map((x, i) => {
      const r = rd(x[0], x[1]);
      chk(r, id + ": thiếu cách đọc/phiên âm cho cụm " + (i + 1));
      return [clean(x[0]), (e.tips[i] || [])[1] || "", r];
    });
    const d = t.d.map((x, i) => {
      const b = e.d[i] || [];
      chk(x[0] === b[0], id + ": vai dòng " + (i + 1) + " khác bản Anh");
      const r = lang === "ja" ? rd(x[1], x[2]) : "";
      chk(lang !== "ja" || r, id + ": thiếu cách đọc dòng " + (i + 1));
      return [x[0], clean(x[1]), b[2] || "", r];
    });
    return { id: e.id, ic: e.ic, lv: e.lv, t: e.t, te: e.te, st: e.st, ste: e.ste, tips, d };
  });
}
fs.mkdirSync(path.join(root, "landing/ngoaingu/data/situations"), { recursive: true });
const out = {
  en: EN.map((e) => ({
    id: e.id,
    ic: e.ic,
    lv: e.lv,
    t: e.t,
    te: e.te,
    st: e.st,
    ste: e.ste,
    tips: e.tips.map((x) => [x[0], x[1], ""]),
    d: e.d.map((x) => [x[0], x[1], x[2], ""]),
  })),
  ja: target("ja"),
  ko: target("ko"),
};
if (!bad)
  for (const l of ["en", "ja", "ko"])
    fs.writeFileSync(path.join(root, "landing/ngoaingu/data/situations/" + l + ".json"), JSON.stringify({ lang: l, list: out[l] }));
console.log(
  bad
    ? "✗ " + bad + " lỗi"
    : "✓ kho tình huống: " + EN.length + " tình huống × 3 ngôn ngữ, " + EN.reduce((a, s) => a + s.d.length, 0) + " lượt thoại mỗi ngôn ngữ",
);
process.exit(bad ? 1 : 0);
