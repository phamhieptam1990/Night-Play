/* Gắn shared/guard.js (chặn DevTools) vào mọi trang .html công khai của dist/ chưa chép tay thẻ này, ngay sau meta charset trong <head>.
   Thẻ được gắn có data-soft: guard.js cho phóng to, không đo kích thước cửa sổ (xem đầu shared/guard.js).
   Gọi từ scripts/build.js (trước bước gắn ?v=). Kiểm: scripts/check-guard.js. Trang nhúng thẻ tay giữ nguyên. */
"use strict";
const fs = require("fs"), path = require("path");
const TAG = '<script src="/shared/guard.js" data-soft></script>';
/* Trang KHÔNG gắn: [mẫu đường dẫn so với gốc dist, lý do] */
const SKIP = [
  [/^restricted\.html$/, "trang đích khi bị chặn"],
  [/^admin\//, "trang quản trị nội bộ"],
  [/^google[^/]*\.html$/, "tệp xác minh Search Console"],
  [/^(shared|shared-nav)\//, "bản xem thử hình vẽ / demo thanh menu"],
  [/^lp\//, "mảnh HTML của landing"],
  [/^(en\/)?ngoaingu\/review\//, "công cụ duyệt nội bộ"],
  [/(^|\/)(art|img|assets)\//, "bản xem thử tài nguyên"]
];
const HAS = /<script\b[^>]*?\bsrc\s*=\s*["'](?:[^"']*\/)?guard\.js(?:[?#][^"']*)?["']/i;
const hasGuard = html => HAS.test(html.replace(/<!--[\s\S]*?-->/g, ""));
/* null = trang công khai phải có guard; ngược lại là lý do bỏ qua */
function skipReason(rel, html) {
  const hit = SKIP.find(s => s[0].test(rel));
  if (hit) return hit[1];
  if (!/<head[\s>]/i.test(html)) return "mảnh HTML không có <head>";
  if (/<meta\s+http-equiv=["']refresh["']\s+content=["']0;\s*url=/i.test(html)) return "trang chuyển hướng ngay";
  return null;
}
function inject(html) {
  const head = /<head(\s[^>]*)?>/i.exec(html);
  const from = head.index + head[0].length, end = html.search(/<\/head>/i);
  const cs = /<meta\s[^>]*charset[^>]*>/i.exec(html.slice(from, end < 0 ? from + 2000 : end));
  const at = cs ? from + cs.index + cs[0].length : from;
  return html.slice(0, at) + TAG + html.slice(at);
}
/* mọi tệp .html dưới dir, đường dẫn tương đối kiểu "a/b.html" */
function pages(dir, rel = "", out = []) {
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) { if (e.name !== "node_modules") pages(dir, r, out); }
    else if (e.name.endsWith(".html")) out.push(r);
  }
  return out;
}
function apply(dist) {
  let n = 0;
  for (const r of pages(dist)) {
    const f = path.join(dist, r), h = fs.readFileSync(f, "utf8");
    if (hasGuard(h) || skipReason(r, h)) continue;
    fs.writeFileSync(f, inject(h)); n++;
  }
  return n;
}
module.exports = { apply, inject, hasGuard, skipReason, pages };
if (require.main === module) console.log("Guard:", apply(path.join(__dirname, "..", "dist")), "trang được gắn thêm");
