#!/usr/bin/env node
/* Sinh trang SEO nội dung vào landing/: /san-pham/, /en/products/, /bai-viet/ và các bài viết. Chạy: node scripts/seo-content/gen.js (rồi build). */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE, page, org, site, crumbs, faq } = require("./layout");
const products = require("./products");
const ARTICLES = require("./articles").concat(require("./articles-geo-2"));
const OUT = path.join(__dirname, "../../landing");
const write = (rel, html) => { const f = path.join(OUT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log("✓", rel); };
const V = require("./views");
const MOD = "2026-12-23"; /* ngày rà lại nội dung bài (đối chiếu số liệu/tính năng với sản phẩm hiện tại) */
const CSS = ["/lp/page-article.css", "/lp/page-cards.css"];
const IM = require("./images");
function article(a) {
  const p = "/bai-viet/" + a.slug + "/", url = SITE + p;
  const body = V.article(a, ARTICLES);
  const graph = [org, site,
    { "@type": "Article", "@id": url + "#article", headline: a.t, description: a.d, datePublished: a.date, dateModified: MOD, inLanguage: "vi", mainEntityOfPage: url, image: SITE + (IM.learn(a.slug) ? IM.learn(a.slug).src : "/lp/img/og.png"), author: { "@id": SITE + "/#org" }, publisher: { "@id": SITE + "/#org" } },
    crumbs([["Trang chủ", "/"], ["Tìm hiểu", "/bai-viet/"], [a.t, p]]), faq(a.faq)];
  write("bai-viet/" + a.slug, page({ lang: "vi", path: p, alt: [["vi", p], ["x-default", p]], title: a.t + " | Night Play", desc: a.d, article: true, img: IM.learn(a.slug) && IM.learn(a.slug).src, imgW: IM.learn(a.slug) ? 640 : undefined, imgH: IM.learn(a.slug) ? 400 : undefined, body, graph, css: CSS, cls: "art-pg" }));
}
const HUB = require("./hub");
function index(lang) {
  const ev = lang === "en", p = ev ? "/en/learn/" : "/bai-viet/", h = HUB.hub(lang, ARTICLES), url = SITE + p;
  const t = ev ? "Learn: Night Play guides and articles (Space, Titanic, Rubik, Fun Learning, Languages, Games)" : "Tìm hiểu: bài viết và hướng dẫn Night Play (Vũ Trụ, Titanic, Rubik, Học Vui, Ngoại Ngữ, Tin học, game)";
  const d = ev ? "Guides and explanations for Night Play (nightplay.vn): Explore the Universe, Titanic, Rubik 3D, Fun Learning for Grades 1–5, Languages and ad-free games." : "Hướng dẫn và giải thích chi tiết các sản phẩm Night Play (nightplay.vn): Khám Phá Vũ Trụ, Titanic, Rubik 3D, Học Vui lớp 1–5, Ngoại Ngữ, Tin học và game không quảng cáo.";
  const graph = [org, site, { "@type": "CollectionPage", "@id": url + "#page", url, name: t, description: d, inLanguage: lang, isPartOf: { "@id": SITE + "/#site" } },
    { "@type": "ItemList", name: t, itemListElement: h.flat.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.t, url: SITE + x.href })) }, crumbs([[ev ? "Home" : "Trang chủ", ev ? "/en/" : "/"], [ev ? "Learn" : "Tìm hiểu", p]])];
  write(ev ? "en/learn" : "bai-viet", page({ lang, path: p, alt: [["vi", "/bai-viet/"], ["en", "/en/learn/"], ["x-default", "/bai-viet/"]], title: t, desc: d, body: h.body, graph, css: CSS, cls: "idx-pg" }));
}
const fb = require("./feedback");
write(fb.paths.vi, fb.vi);
write(fb.paths.en, fb.en);
write("san-pham", products.vi);
write("en/products", products.en);
ARTICLES.forEach(article);
index("vi");
index("en");
/* sitemap: thêm các trang mới nếu chưa có */
const sm = path.join(OUT, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8");
const add = ["/san-pham/", "/en/products/", "/bai-viet/", "/en/learn/"].concat(ARTICLES.map((a) => "/bai-viet/" + a.slug + "/")).filter((u) => !x.includes(SITE + u + "<"));
if (add.length) { x = x.replace("</urlset>", add.map((u) => `<url><loc>${SITE + u}</loc><lastmod>__BUILD_DATE__</lastmod></url>\n`).join("") + "</urlset>"); fs.writeFileSync(sm, x); console.log("✓ sitemap +" + add.length); }
