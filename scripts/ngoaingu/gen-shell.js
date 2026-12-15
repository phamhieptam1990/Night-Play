/* SINH landing/ngoaingu/shell.json: danh sách tệp Ngoại Ngữ mà service worker (sw.js) tải sẵn NỀN để dùng được khi mất mạng.
   Gồm: trang html (vi + en), mọi js/css, assets (trừ og/), dữ liệu nhỏ (data/*, trừ dict/ và strokes/ quá nặng — hai thư mục này chỉ lưu khi người dùng mở tới),
   và các tệp /shared/ mà trang Ngoại Ngữ nạp. Chạy: node scripts/ngoaingu/gen-shell.js  (tự chạy trong scripts/build.js; nhớ chạy lại khi thêm/bớt tệp) */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "landing");
const SKIP_DIR = /(^|\/)(og|dict|strokes)(\/|$)/, SKIP_FILE = /(\.DS_Store|LICENSES\.txt|\.md|\.map)$/;
const out = new Set();
function walk(dir, urlBase) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = urlBase + "/" + f.name, abs = path.join(dir, f.name);
    if (f.isDirectory()) { if (!SKIP_DIR.test(rel.replace(/^\/(en\/)?ngoaingu\//, ""))) walk(abs, rel); continue; }
    if (SKIP_FILE.test(f.name)) continue;
    if (/^\/(en\/)?ngoaingu\/review\//.test(rel)) continue;   // trang nội bộ, không cần offline
    out.add(rel);
  }
}
walk(path.join(ROOT, "ngoaingu"), "/ngoaingu");
walk(path.join(ROOT, "en", "ngoaingu"), "/en/ngoaingu");
/* tệp /shared/ mà các trang Ngoại Ngữ nhắc tới (src/href) — bỏ qua tệp không có thật */
const shared = new Set();
for (const u of [...out].filter((x) => /\.html$/.test(x))) {
  const t = fs.readFileSync(path.join(ROOT, u.replace(/^\//, "")), "utf8");
  for (const m of t.matchAll(/(?:src|href)="(\/shared\/[^"?#]+)/g)) shared.add(m[1]);
}
const SHARED_DIR = path.join(__dirname, "..", "..", "shared");
for (const s of shared) if (fs.existsSync(path.join(SHARED_DIR, s.replace("/shared/", "")))) out.add(s);
for (const s of ["/shared/offline.js", "/shared/inapp-open.js", "/shared/noframe.js"]) out.add(s);
const list = [...out].sort();
fs.writeFileSync(path.join(ROOT, "ngoaingu", "shell.json"), JSON.stringify(list));
let bytes = 0;
for (const u of list) { const p = u.startsWith("/shared/") ? path.join(SHARED_DIR, u.slice(8)) : path.join(ROOT, u.slice(1)); try { bytes += fs.statSync(p).size; } catch (e) {} }
console.log("shell.json:", list.length, "tệp, ~" + (bytes / 1048576).toFixed(1) + " MB (chưa nén)");
