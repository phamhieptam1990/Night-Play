/* Kiểm bộ tra ngữ pháp EN (data/grammar/en): id duy nhất, cấp hợp lệ, đủ 3 mức, đáp án hợp lệ, không trùng. node scripts/ngoaingu/check-grammar-lib.js */
const fs = require("fs"),
  path = require("path");
const D = path.join(__dirname, "..", "..", "landing", "ngoaingu", "data", "grammar", "en"),
  LV = ["A1", "A2", "B1", "B2", "C1", "C2"],
  rd = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8")),
  str = (x) => typeof x === "string" && x.trim().length > 0;
let bad = 0;
const err = (m) => bad++ < 40 && console.log("✗", m);
const idx = rd("index.json"),
  ids = new Set(),
  names = new Set(),
  stems = new Set();
let total = 0, nq = 0;
for (const lvl of LV) {
  const arr = rd(lvl.toLowerCase() + ".json");
  if (arr.length !== idx.levels[lvl]) err(lvl + ": số điểm khác chỉ mục");
  if (arr.length < 12 || arr.length > 20) err(lvl + ": " + arr.length + " điểm (cần 12–20)");
  for (const p of arr) {
    total++;
    const w = lvl + "/" + p.id;
    if (!/^[a-z][a-z0-9-]*$/.test(p.id || "")) err("id lạ: " + p.id);
    if (ids.has(p.id)) err("trùng id: " + p.id);
    ids.add(p.id);
    if (p.l !== lvl) err(w + ": l sai");
    if (!Array.isArray(p.n) || !str(p.n[0]) || !str(p.n[1])) err(w + ": thiếu tên en/vi");
    else if (names.has(p.n[0].toLowerCase())) err("trùng tên: " + p.n[0]);
    else names.add(p.n[0].toLowerCase());
    if (!str(p.f)) err(w + ": thiếu công thức");
    if (!Array.isArray(p.u) || !str(p.u[0]) || !str(p.u[1])) err(w + ": thiếu cách dùng vi/en");
    if (!Array.isArray(p.m) || !str(p.m[0]) || !str(p.m[1])) err(w + ": thiếu lỗi hay gặp vi/en");
    if (!Array.isArray(p.ex) || p.ex.length < 2 || p.ex.length > 4 || p.ex.some((x) => !str(x[0]) || !str(x[1]))) err(w + ": ví dụ cần 2–4 cặp");
    if (!idx.items.find((i) => i.id === p.id && i.l === lvl)) err(w + ": thiếu trong chỉ mục");
    for (const k of ["e", "v", "h"]) {
      const qs = p[k];
      if (!Array.isArray(qs) || qs.length < 3 || qs.length > 5) { err(w + "." + k + ": cần 3–5 câu"); continue; }
      qs.forEach((q, i) => {
        nq++;
        const t = w + "." + k + (i + 1);
        if (!str(q[0])) return err(t + ": thiếu đề");
        if (stems.has(p.id + "|" + q[0])) err(t + ": đề trùng trong điểm");
        stems.add(p.id + "|" + q[0]);
        const o = q[1];
        if (!Array.isArray(o) || o.length < 3 || o.length > 4 || o.some((x) => !str(x))) return err(t + ": cần 3–4 đáp án");
        if (new Set(o.map((x) => x.toLowerCase())).size !== o.length) err(t + ": đáp án trùng nhau");
        if (k !== "h" && (q[0].split("___").length !== 2)) err(t + ": đề Dễ/Vừa cần đúng một chỗ trống ___");
        if (k !== "h" && !str(q[2])) err(t + ": thiếu nghĩa Việt");
        if (k === "h") {
          if (!/^(✗|→) /.test(q[0])) err(t + ": đề Khó phải mở đầu '✗ ' hoặc '→ '");
          if (!str(q[2]) || !str(q[3])) err(t + ": thiếu giải thích vi/en");
          if (q[0].startsWith("✗ ") && o.indexOf(q[0].slice(2)) >= 0) err(t + ": đáp án trùng câu lỗi");
        }
      });
    }
  }
}
if (total !== idx.items.length) err("chỉ mục " + idx.items.length + " ≠ " + total);
console.log(bad ? "✗ " + bad + " lỗi" : "✓ ngữ pháp EN: " + total + " điểm, " + nq + " câu hỏi, 3 mức đủ, id/đáp án hợp lệ");
process.exit(bad ? 1 : 0);
