/* Sinh landing/rubik/shell.json: danh sách tệp sw.js tải NỀN để mở Rubik 3D khi mất mạng (vỏ trang, css, js lõi + worker, dữ liệu bài học, three.js, cubejs).
   Chạy: node scripts/rubik/gen-shell.js  (sau khi thêm/bớt tệp js/css/data/lib). sw.js đọc /rubik/shell.json trong precache(); bump sw.js khi deploy. */
"use strict";
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..", "..", "landing", "rubik");
const ls = (d, ok) => fs.readdirSync(path.join(R, d), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? ls(path.join(d, e.name), ok) : ok(e.name) ? ["/rubik/" + path.join(d, e.name)] : []));
const list = ["/rubik/", "/rubik/index.html", ...ls("css", (n) => n.endsWith(".css")), ...ls("js", (n) => /\.(js|json)$/.test(n)), ...ls("lib", (n) => /\.js$/.test(n)), "/shared/guard.js"];
fs.writeFileSync(path.join(R, "shell.json"), JSON.stringify(list) + "\n");
const bytes = list.reduce((a, u) => { const f = path.join(R, "..", u.replace(/\/$/, "/index.html")); return a + (fs.existsSync(f) ? fs.statSync(f).size : 0); }, 0);
console.log("rubik/shell.json:", list.length, "tệp,", (bytes / 1048576).toFixed(2), "MB (chưa nén)");
