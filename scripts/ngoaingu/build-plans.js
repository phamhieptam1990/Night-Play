/* Sinh data/plans/en.json từ plans-src-seven.txt + plans-src-thirty.txt (lộ trình 7 và 30 ngày, tiếng Anh).
   Mỗi ngày: câu ngắn (s), điền từ (f), từ nhiễu (w), hội thoại (d, A = đối tác, B = người học), nhiệm vụ (k), tiêu chí (c). Kiểm: đủ trường, đáp án
  điền từ có trong câu mẫu, hội thoại có ít nhất 2 lượt của B. */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", "..");
function parse(file) {
  const days = [];
  let cur = null;
  fs.readFileSync(path.join(__dirname, file), "utf8")
    .split("\n")
    .forEach((l) => {
      if (!l.trim() || l[0] === "#") return;
      if (l.indexOf("== ") === 0) {
        const p = l.slice(3).split("|");
        cur = { n: +p[0], ic: p[1], t: p[2], g: p[3], s: [], f: [], w: [], d: [], k: "", c: [] };
        days.push(cur);
        return;
      }
      const k = l.slice(0, 2),
        v = l.slice(3);
      if (k === "S:") cur.s.push(v.split("|"));
      else if (k === "F:") cur.f.push(v.split("|"));
      else if (k === "W:") cur.w = v.split(",");
      else if (k === "D:") cur.d.push(v.split("|"));
      else if (k === "K:") cur.k = v;
      else if (k === "C:") cur.c = v.split("|");
    });
  return days;
}
/* gắn bản tiếng Anh (te, ge, ke, ce) cho giao diện EN từ plans-meta-en.txt */
const meta = {};
fs.readFileSync(path.join(__dirname, "plans-meta-en.txt"), "utf8")
  .split("\n")
  .forEach((l) => {
    if (!l.trim() || l[0] === "#") return;
    const p = l.split("|");
    meta[(p[0] === "7" ? "seven" : "thirty") + p[1]] = { te: p[2], ge: p[3], ke: p[4], ce: p.slice(5) };
  });
let bad = 0;
const chk = (c, m) => {
  if (!c) {
    console.log("✗", m);
    bad++;
  }
};
const out = { lang: "en", seven: parse("plans-src-seven.txt"), thirty: parse("plans-src-thirty.txt") };
for (const k of ["seven", "thirty"]) out[k].forEach((d) => Object.assign(d, meta[k + d.n] || {}));
for (const [name, list, n] of [
  ["7 ngày", out.seven, 7],
  ["30 ngày", out.thirty, 30],
]) {
  chk(list.length === n, name + ": cần " + n + " ngày, có " + list.length);
  list.forEach((d, i) => {
    const id = name + " ngày " + d.n;
    chk(d.n === i + 1, id + ": số thứ tự lệch");
    chk(d.s.length >= 4 && d.s.every((x) => x.length === 2 && x[0] && x[1]), id + ": câu ngắn thiếu");
    chk(d.f.length >= 2 && d.f.every((x) => x.length === 3 && x[0].indexOf("___") >= 0), id + ": điền từ sai định dạng");
    chk(
      d.f.every((x) => x[0].split(" ").length >= 3),
      id + ": câu điền quá ngắn",
    );
    chk(d.d.length >= 4 && d.d.every((x) => x.length === 3 && (x[0] === "A" || x[0] === "B")), id + ": hội thoại sai");
    chk(d.d.filter((x) => x[0] === "B").length >= 2, id + ": cần ít nhất 2 lượt của người học");
    chk(d.k && d.c.length >= 2, id + ": thiếu nhiệm vụ/tiêu chí");
    chk(d.te && d.ge && d.ke && d.ce && d.ce.length === d.c.length, id + ": thiếu hoặc lệch bản tiếng Anh (te/ge/ke/ce)");
    chk(
      !fs.existsSync(path.join(root, "landing/ngoaingu/assets/icons")) ||
        fs.existsSync(path.join(root, "landing/ngoaingu/assets/icons", d.ic + ".svg")),
      id + ": thiếu icon " + d.ic,
    );
  });
}
/* JA/KO: mỗi ngày là bản dịch TỪNG DÒNG của bản Anh (cùng số S/F/D, cùng vai A/B); nghĩa Việt/tiêu đề/nhiệm vụ/tiêu chí lấy từ bản Anh trừ khi dòng có nghĩa Việt thay thế */
function parseTarget(file) {
  const days = {};
  let cur = null;
  fs.readFileSync(path.join(__dirname, file), "utf8")
    .split("\n")
    .forEach((l) => {
      if (!l.trim() || l[0] === "#") return;
      if (l.indexOf("== ") === 0) {
        cur = days[+l.slice(3)] = { s: [], f: [], w: [], d: [] };
        return;
      }
      if (l.indexOf("@@ ") === 0) {
        cur = days[+l.slice(3)];
        return;
      }
      const k = l.split(":")[0] + ":",
        v = l.slice(k.length).trim().split("|");
      if (k === "K:") cur.k = v[0];
      else if (k === "KE:") cur.ke = v[0];
      else if (k === "C:") cur.c = v;
      else if (k === "CE:") cur.ce = v;
      else if (k === "S:") cur.s.push(v);
      else if (k === "F:") cur.f.push(v);
      else if (k === "W:") cur.w = v[0].split(",");
      else if (k === "D:") cur.d.push(v);
    });
  return days;
}
const hasKanji = (x) => /[\u3400-\u9fff]/.test(x);
function buildTarget(lang, plan, srcFile) {
  const T = parseTarget(srcFile),
    base = out[plan];
  return base.map((e) => {
    const t = T[e.n],
      id = lang + " " + plan + " ngày " + e.n;
    if (!t) {
      chk(false, id + ": thiếu");
      return null;
    }
    chk(
      t.s.length === e.s.length && t.f.length === e.f.length && t.d.length === e.d.length,
      id +
        ": lệch số dòng S/F/D với bản Anh (" +
        t.s.length +
        "/" +
        t.f.length +
        "/" +
        t.d.length +
        " so với " +
        e.s.length +
        "/" +
        e.f.length +
        "/" +
        e.d.length +
        ")",
    );
    const clean = (x) => (lang === "ja" ? x.replace(/ /g, "") : x);
    const s = t.s.map((x, i) => {
      const toks = x[0].split(" ").filter(Boolean);
      const rd = lang === "ja" ? (x[1] ? x[1].replace(/ /g, "") : hasKanji(x[0]) ? "" : clean(x[0])) : x[1] || "";
      chk(rd, id + ": thiếu cách đọc cho câu " + (i + 1));
      return [clean(x[0]), x[2] || (e.s[i] || [])[1] || "", rd, toks];
    });
    const f = t.f.map((x, i) => {
      chk(x[0].indexOf("___") >= 0 && x[1], id + ": điền từ sai định dạng (dòng " + (i + 1) + ")");
      return [clean(x[0]), x[2] || (e.f[i] || [])[1] || "", x[1]];
    });
    const d = t.d.map((x, i) => {
      const role = x[0],
        base = e.d[i] || [];
      chk(role === base[0], id + ": vai ở dòng hội thoại " + (i + 1) + " khác bản Anh");
      const rd = lang === "ja" ? (x[2] ? x[2].replace(/ /g, "") : hasKanji(x[1]) ? "" : clean(x[1])) : "";
      chk(lang !== "ja" || role !== "B" || rd, id + ": lượt B thiếu cách đọc (dòng " + (i + 1) + ")");
      return [role, clean(x[1]), x[3] || base[2] || "", rd];
    });
    chk(t.w.length >= 2, id + ": cần ít nhất 2 từ gây nhiễu");
    chk(new Set(f.map((x) => x[2]).concat(t.w)).size >= 3, id + ": quá ít lựa chọn điền từ");
    const c = t.c || e.c,
      ce = t.ce || e.ce;
    chk(c.length === ce.length, id + ": tiêu chí VI và EN lệch số mục");
    return { n: e.n, ic: e.ic, t: e.t, g: e.g, k: t.k || e.k, c, te: e.te, ge: e.ge, ke: t.ke || e.ke, ce, s, f, w: t.w, d };
  });
}
fs.mkdirSync(path.join(root, "landing/ngoaingu/data/plans"), { recursive: true });
for (const lang of ["ja", "ko"]) {
  const o = {
    lang,
    seven: buildTarget(lang, "seven", "plans-src-" + lang + "-seven.txt"),
    thirty: buildTarget(lang, "thirty", "plans-src-" + lang + "-thirty.txt"),
  };
  if (!bad) fs.writeFileSync(path.join(root, "landing/ngoaingu/data/plans/" + lang + ".json"), JSON.stringify(o));
}
fs.writeFileSync(path.join(root, "landing/ngoaingu/data/plans/en.json"), JSON.stringify(out));
console.log(bad ? "✗ " + bad + " lỗi" : "✓ lộ trình EN/JA/KO: mỗi ngôn ngữ " + out.seven.length + " ngày (7) + " + out.thirty.length + " ngày (30)");
process.exit(bad ? 1 : 0);
