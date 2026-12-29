/* Sinh landing/titanic/shell.json: danh sách tệp sw.js tải NỀN để mở được cảnh ngoài khi mất mạng (vỏ trang, css, js lõi, dữ liệu json, three.js, glb nhỏ hull-far + bridge-helm).
   KHÔNG có: tt-int-* (nội thất, nạp khi vào khu), audio mp3 (chỉ code js âm thanh có), hull-near/rig-near/boats-near/cabin (glb lớn) — những tệp đó vào bộ nhớ đệm lúc dùng (sw.js lưu mọi tệp đã tải).
   Chạy: node scripts/titanic/gen-shell.js  (sau khi thêm/bớt tệp js/css/data) */
"use strict";
const fs = require("fs"), path = require("path");
const T = path.join(__dirname, "..", "..", "landing", "titanic");
const ls = (d, ok) => fs.readdirSync(path.join(T, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? ls(path.join(d, e.name), ok) : ok(e.name) ? ["/titanic/" + path.join(d, e.name)] : []));
const list = ["/titanic/", "/titanic/index.html", ...ls("css", (n) => n.endsWith(".css")), ...ls("js", (n) => n.endsWith(".js") && !/^tt-int-/.test(n)),
  ...ls("data", (n) => n.endsWith(".json") && !/^narration-/.test(n)), ...ls("lib", (n) => n.endsWith(".js")), "/titanic/models/hull-far.glb", "/titanic/models/bridge-helm.glb", "/titanic/models/ship-meta.json",
  "/giong-ke/giong-ke.js", "/giong-ke/giong-ke-ui.js", "/giong-ke/giong-ke.css", "/giong-ke/tran-man.js", "/giong-ke/tran-man.css",
  "/kham-pha/engine/js/kp-subs.js", "/kham-pha/engine/cine/kp-cine-subs.js",
  "/vu-tru/lib/three.module.min.js", "/vu-tru/img/milkyway.webp", "/shared/tab-fit.js", "/shared/tab-fit.css", "/shared/guard.js"];
fs.writeFileSync(path.join(T, "shell.json"), JSON.stringify(list) + "\n");
const bytes = list.reduce((a, u) => { const f = path.join(T, "..", u.replace(/\/$/, "/index.html")); return a + (fs.existsSync(f) ? fs.statSync(f).size : 0); }, 0);
console.log("titanic/shell.json:", list.length, "tệp,", (bytes / 1048576).toFixed(2), "MB (chưa nén)");
