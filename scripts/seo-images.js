/* Sitemap ảnh (Google image SEO): với mỗi URL trong dist/sitemap.xml, đọc trang đã build, gom các <img> có alt (không rỗng) và nguồn nội bộ, thêm <image:image><image:loc> vào chính mục <url> đó.
   Ảnh trang trí (alt rỗng), ảnh ngoài site (vd. huy hiệu Bộ Công Thương) và ảnh data: bị bỏ qua. Chạy: node scripts/seo-images.js dist (gọi từ build.js sau SEO). */
"use strict";
const fs = require("fs"), path = require("path");
const SITE = "https://nightplay.vn";
function pageFile(dist, loc) {
  const rel = loc.replace(SITE, "").split("?")[0];
  const f = rel.endsWith("/") ? path.join(dist, rel, "index.html") : path.join(dist, rel + ".html");
  return fs.existsSync(f) ? f : (fs.existsSync(path.join(dist, rel, "index.html")) ? path.join(dist, rel, "index.html") : "");
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
function apply(dist) {
  const sm = path.join(dist, "sitemap.xml"); if (!fs.existsSync(sm)) return 0;
  let n = 0, x = fs.readFileSync(sm, "utf8");
  if (!/xmlns:image=/.test(x)) x = x.replace("<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ');
  x = x.replace(/<url>[\s\S]*?<\/url>/g, (blk) => {
    if (/<image:image>/.test(blk)) return blk;
    const loc = (/<loc>([^<]+)<\/loc>/.exec(blk) || [])[1], f = loc && pageFile(dist, loc); if (!f) return blk;
    const html = fs.readFileSync(f, "utf8"), seen = new Set(), out = [];
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const alt = (/\balt="([^"]*)"/.exec(m[0]) || [])[1], src = (/\bsrc="([^"]*)"/.exec(m[0]) || [])[1];
      if (!alt || !alt.trim() || !src || /^(data:|\/\/)/.test(src) || (/^https?:/.test(src) && !src.startsWith(SITE))) continue;
      const abs = src.startsWith("http") ? src : SITE + (src.startsWith("/") ? src : "/" + src);
      if (seen.has(abs) || out.length >= 100) continue; seen.add(abs); out.push(abs);
    }
    if (!out.length) return blk; n += out.length;
    return blk.replace("</url>", out.map((u) => `  <image:image><image:loc>${esc(u)}</image:loc></image:image>\n`).join("") + "</url>");
  });
  fs.writeFileSync(sm, x); return n;
}
module.exports = { apply };
if (require.main === module) console.log("Ảnh trong sitemap:", apply(path.resolve(process.argv[2] || "dist")));
