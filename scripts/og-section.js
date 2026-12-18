/* Chọn ảnh chia sẻ (og:image) theo MỤC của đường dẫn: mọi trang con của Game / Học Vui dùng chung ảnh của mục đó.
   Ảnh sinh bởi scripts/social/og-sections.js (Game, Học Vui) và scripts/ngoaingu/gen-og.js (Ngoại Ngữ, do scripts/ngoaingu/seo.js tự gắn).
   Trả về đường dẫn ảnh (bắt đầu bằng "/") hoặc null nếu trang không thuộc mục nào. */
"use strict";
function ogSection(urlPath) {
  const p = String(urlPath).split("?")[0], en = /^\/en(\/|$)/.test(p), q = p.replace(/^\/en(?=\/)/, "");
  const suf = en ? "-en" : "";
  if (/^\/(play|popplay|cozyplay)(\/|$)/.test(q)) return "/lp/img/og-game" + suf + ".png";
  if (/^\/(hoc|learn)(\/|$)/.test(q)) return "/lp/img/og-hocvui" + suf + ".png";
  return null;
}
module.exports = { ogSection };
