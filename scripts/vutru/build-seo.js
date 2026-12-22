/* Sinh trang tĩnh SEO/GEO cho /vu-tru/: 28 thiên thể + 207 quốc gia, vi (landing/vu-tru/...) và en (landing/en/vu-tru/...), trang chỉ mục, sitemap landing/vu-tru/sitemap.xml.
   Chạy: node scripts/vutru/build-seo.js   (nội dung lấy từ landing/vu-tru/data/bodies.json, countries*.json; không bịa số, thiếu thì bỏ)
   Ảnh hero: node scripts/vutru/seo-img-bodies.js && node scripts/vutru/seo-img-countries.js (chạy một lần, ảnh nằm ở landing/vu-tru/img/seo/). Bố cục: build-seo-ui.js, CSS: css/vt-seo*.css. */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE } = require("./build-seo-lib.js");
const X = require("./build-seo-ctx.js");
const { bodyPage } = require("./build-seo-body.js");
const { countryPage, hubs } = require("./build-seo-country.js");
const { bodies, cdata, day, root, bUrl, cUrl, OG } = X;
const urls = [];
let n = 0, big = 0, mx = 0;
const track = (sz) => { n++; big += sz; mx = Math.max(mx, sz); };
for (const lang of ["vi", "en"]) {
  for (const b of bodies.bodies) track(bodyPage(b, lang));
  for (const c of cdata.countries) track(countryPage(c, lang));
  hubs(lang);
}
const pair = (vi, en, pri) => `  <url>\n    <loc>${SITE}${vi}</loc>\n    <lastmod>${day}</lastmod>\n    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${vi}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${vi}"/>\n    <priority>${pri}</priority>\n  </url>\n`;
const one = (en, vi, pri) => `  <url>\n    <loc>${SITE}${en}</loc>\n    <lastmod>${day}</lastmod>\n    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${vi}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${vi}"/>\n    <priority>${pri}</priority>\n  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` + pair("/vu-tru/", "/en/vu-tru/", "0.8") + one("/en/vu-tru/", "/vu-tru/", "0.6") + pair("/vu-tru/quoc-gia/", "/en/vu-tru/quoc-gia/", "0.6") + one("/en/vu-tru/quoc-gia/", "/vu-tru/quoc-gia/", "0.5");
for (const b of bodies.bodies) sm += pair(bUrl("vi", b.id), bUrl("en", b.id), "0.7") + one(bUrl("en", b.id), bUrl("vi", b.id), "0.6");
for (const c of cdata.countries) sm += pair(cUrl("vi", c.id), cUrl("en", c.id), "0.5") + one(cUrl("en", c.id), cUrl("vi", c.id), "0.4");
fs.writeFileSync(path.join(root, "vu-tru", "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Vũ Trụ: ${n} trang + 3 chỉ mục, lớn nhất ${(mx / 1024).toFixed(1)}KB, trung bình ${(big / n / 1024).toFixed(1)}KB, OG=${OG.replace(SITE, "")}`);
