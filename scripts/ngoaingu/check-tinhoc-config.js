/* Kiểm cấu hình Tin học: node scripts/ngoaingu/check-tinhoc-config.js  (thoát mã 1 nếu có lỗi).
   Mỗi landing/tinhoc/lop-N/config.js: id = lop-N, grade = N, profile đúng cấp, số chủ đề n và số bài n liên tục, short <= 22 ký tự, obj có trong th-objects.js,
   mascot có trong th-personas.js, widgets có tệp engine/widgets/<tên>.js, READY là số bài có thật và có tệp lessons/bNN.js (lớp 1: be/bNN/). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const TH = path.join(__dirname, "..", "..", "landing/tinhoc"), errs = [];
const objs = [...fs.readFileSync(path.join(TH, "engine/js/th-objects.js"), "utf8").match(/IMG = \{[\s\S]*?\}/)[0].matchAll(/(\w+): "/g)].map((m) => m[1]);
const pers = [...fs.readFileSync(path.join(TH, "../ngoaingu/js/th-personas.js"), "utf8").matchAll(/\{ id: "([\w-]+)"/g)].map((m) => m[1]);
const widgets = fs.readdirSync(path.join(TH, "engine/widgets")).map((f) => f.replace(/\.js$/, ""));
const bad = (g, m) => errs.push("lop-" + g + ": " + m);
for (const g of [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  const f = path.join(TH, "lop-" + g, "config.js");
  if (!fs.existsSync(f)) { bad(g, "thiếu config.js (chạy build-tinhoc.js để tạo cấu hình rỗng)"); continue; }
  let c = null;
  vm.runInNewContext(fs.readFileSync(f, "utf8"), { TH: { registerClass: (x) => (c = x) } });
  if (!c) { bad(g, "config.js không gọi TH.registerClass"); continue; }
  if (c.id !== "lop-" + g || c.grade !== g) bad(g, "id/grade không khớp");
  if (c.profile !== (g <= 5 ? "kid" : g <= 9 ? "mid" : "teen")) bad(g, "profile sai cấp: " + c.profile);
  if (!c.seo || !c.seo.title || !c.seo.description) bad(g, "thiếu seo");
  (c.widgets || []).forEach((w) => widgets.includes(w) || bad(g, "widget không tồn tại: " + w));
  let ln = 0; const all = [];
  c.topics.forEach((t, i) => {
    if (t.n !== i + 1) bad(g, "chủ đề n không liên tục tại vị trí " + (i + 1));
    if (!t.short || t.short.length > 22) bad(g, "chủ đề " + t.n + ": short rỗng hoặc > 22 ký tự");
    if (!objs.includes(t.obj)) bad(g, "chủ đề " + t.n + ": obj không hợp lệ " + t.obj);
    if (t.mascot && !pers.includes(t.mascot)) bad(g, "chủ đề " + t.n + ": mascot không có " + t.mascot);
    t.lessons.forEach((l) => { if (l.n !== ++ln) bad(g, "bài n không liên tục: " + l.n); all.push(l.n); if (l.widget && !widgets.includes(l.widget)) bad(g, "bài " + l.n + ": widget " + l.widget + " không có"); });
  });
  (c.READY || []).forEach((n) => {
    if (!all.includes(n)) bad(g, "READY có bài không có trong mục lục: " + n);
    const id = "b" + (n < 10 ? "0" : "") + n;
    /* lớp nhà 3D (lớp 1): bài nằm ở be/bNN/, không có lessons/ */
    if (c.house) {
      for (const f of ["index.html", "main.js", "loi.js"]) if (!fs.existsSync(path.join(TH, "..", c.luot, id, f))) bad(g, "READY thiếu " + c.luot + id + "/" + f);
    } else if (!fs.existsSync(path.join(TH, "lop-" + g, "lessons", id + ".js"))) bad(g, "READY thiếu tệp lessons/" + id + ".js");
  });
}
console.log(errs.length ? errs.join("\n") : "✓ cấu hình Tin học hợp lệ (lớp 1, 3-12)");
process.exit(errs.length ? 1 : 0);
