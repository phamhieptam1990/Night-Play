#!/usr/bin/env node
/* Sinh trang SEO nội dung vào landing/: /san-pham/, /en/products/, /bai-viet/ và các bài viết. Chạy: node scripts/seo-content/gen.js (rồi build). */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE, page, org, site, crumbs, faq } = require("./layout");
const products = require("./products");
const ARTICLES = require("./articles");
const OUT = path.join(__dirname, "../../landing");
const write = (rel, html) => { const f = path.join(OUT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log("✓", rel); };
const V = require("./views");
const CSS = ["/lp/page-article.css", "/lp/page-cards.css"];
function article(a) {
  const p = "/bai-viet/" + a.slug + "/", url = SITE + p;
  const body = V.article(a, ARTICLES);
  const graph = [org, site,
    { "@type": "Article", "@id": url + "#article", headline: a.t, description: a.d, datePublished: a.date, dateModified: a.date, inLanguage: "vi", mainEntityOfPage: url, image: SITE + "/lp/img/og.png", author: { "@id": SITE + "/#org" }, publisher: { "@id": SITE + "/#org" } },
    crumbs([["Trang chủ", "/"], ["Bài viết", "/bai-viet/"], [a.t, p]]), faq(a.faq)];
  write("bai-viet/" + a.slug, page({ lang: "vi", path: p, title: a.t + " | Play Hub", desc: a.d, article: true, body, graph, css: CSS, cls: "art-pg" }));
}
function index() {
  const t = "Bài viết: học ngoại ngữ, game cho bé và hướng dẫn dùng Play Hub", d = "Các bài viết chi tiết về từ vựng JLPT/TOPIK, luyện nói với giáo viên AI và game ngắn không quảng cáo cho bé trên Play Hub (nightplay.vn).";
  const body = V.index(ARTICLES, d);
  const url = SITE + "/bai-viet/";
  const graph = [org, site, { "@type": "CollectionPage", "@id": url + "#page", url, name: t, description: d, inLanguage: "vi", isPartOf: { "@id": SITE + "/#site" }, hasPart: ARTICLES.map((a) => ({ "@type": "Article", headline: a.t, url: url + a.slug + "/" })) }, crumbs([["Trang chủ", "/"], ["Bài viết", "/bai-viet/"]])];
  write("bai-viet", page({ lang: "vi", path: "/bai-viet/", title: t, desc: d, body, graph, css: CSS, cls: "idx-pg" }));
}
const fb = require("./feedback");
write(fb.paths.vi, fb.vi);
write(fb.paths.en, fb.en);
write("san-pham", products.vi);
write("en/products", products.en);
ARTICLES.forEach(article);
index();
/* sitemap: thêm các trang mới nếu chưa có */
const sm = path.join(OUT, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8");
const add = ["/san-pham/", "/en/products/", "/bai-viet/"].concat(ARTICLES.map((a) => "/bai-viet/" + a.slug + "/")).filter((u) => !x.includes(SITE + u + "<"));
if (add.length) { x = x.replace("</urlset>", add.map((u) => `<url><loc>${SITE + u}</loc><lastmod>__BUILD_DATE__</lastmod></url>\n`).join("") + "</urlset>"); fs.writeFileSync(sm, x); console.log("✓ sitemap +" + add.length); }
