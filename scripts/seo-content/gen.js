#!/usr/bin/env node
/* Sinh trang SEO nội dung vào landing/: /san-pham/, /en/products/, /bai-viet/ và 3 bài. Chạy: node scripts/seo-content/gen.js (rồi build). */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE, page, org, site, crumbs, faq } = require("./layout");
const products = require("./products");
const ARTICLES = require("./articles");
const OUT = path.join(__dirname, "../../landing");
const write = (rel, html) => { const f = path.join(OUT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log("✓", rel); };
const li = (a) => a.map((x) => `<li>${x}</li>`).join("");
function section(s, a) {
  const [h, c, kind] = s;
  let inner = Array.isArray(c) ? `<${kind}>${li(c)}</${kind}>` : `<p>${c}</p>`;
  if (kind === "table" && a.table) inner += `<div class="tw"><table><thead><tr>${a.table.head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${a.table.rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<h2>${h}</h2>\n${inner}`;
}
function article(a) {
  const p = "/bai-viet/" + a.slug + "/", url = SITE + p;
  const body = `<article class="sc"><div class="wrap">
<p class="crumb"><a href="/">Trang chủ</a> › <a href="/bai-viet/">Bài viết</a> › ${a.t}</p>
<h1>${a.t}</h1>
<p class="meta">Đăng ngày <time datetime="${a.date}">${a.date.split("-").reverse().join("/")}</time> · Play Hub</p>
<p class="lead">${a.lead}</p>
${a.sec.map((s) => section(s, a)).join("\n")}
<h2>Câu hỏi thường gặp</h2>
${a.faq.map((q) => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("\n")}
<p class="cta"><a class="btn big" href="${a.link[0]}">${a.link[1]}</a></p>
<p class="related">Xem thêm: <a href="/san-pham/">Giới thiệu sản phẩm</a> · <a href="/bai-viet/">Tất cả bài viết</a></p>
</div></article>`;
  const graph = [org, site,
    { "@type": "Article", "@id": url + "#article", headline: a.t, description: a.d, datePublished: a.date, dateModified: a.date, inLanguage: "vi", mainEntityOfPage: url, image: SITE + "/lp/img/og.png", author: { "@id": SITE + "/#org" }, publisher: { "@id": SITE + "/#org" } },
    crumbs([["Trang chủ", "/"], ["Bài viết", "/bai-viet/"], [a.t, p]]), faq(a.faq)];
  write("bai-viet/" + a.slug, page({ lang: "vi", path: p, title: a.t + " | Play Hub", desc: a.d, article: true, body, graph }));
}
function index() {
  const t = "Bài viết: học ngoại ngữ, game cho bé và hướng dẫn dùng Play Hub", d = "Các bài viết chi tiết về từ vựng JLPT/TOPIK, luyện nói với giáo viên AI và game ngắn không quảng cáo cho bé trên Play Hub (nightplay.vn).";
  const body = `<article class="sc"><div class="wrap">
<p class="crumb"><a href="/">Trang chủ</a> › Bài viết</p>
<h1>Bài viết</h1>
<p class="lead">Hướng dẫn và giải thích chi tiết về các sản phẩm của Play Hub.</p>
<ul class="cards">${ARTICLES.map((a) => `<li><h3><a href="/bai-viet/${a.slug}/">${a.t}</a></h3><p>${a.d}</p></li>`).join("")}</ul>
<p class="related"><a href="/san-pham/">Giới thiệu sản phẩm</a></p>
</div></article>`;
  const url = SITE + "/bai-viet/";
  const graph = [org, site, { "@type": "CollectionPage", "@id": url + "#page", url, name: t, description: d, inLanguage: "vi", isPartOf: { "@id": SITE + "/#site" }, hasPart: ARTICLES.map((a) => ({ "@type": "Article", headline: a.t, url: url + a.slug + "/" })) }, crumbs([["Trang chủ", "/"], ["Bài viết", "/bai-viet/"]])];
  write("bai-viet", page({ lang: "vi", path: "/bai-viet/", title: t, desc: d, body, graph }));
}
write("san-pham", products.vi);
write("en/products", products.en);
ARTICLES.forEach(article);
index();
/* sitemap: thêm các trang mới nếu chưa có */
const sm = path.join(OUT, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8");
const add = ["/san-pham/", "/en/products/", "/bai-viet/"].concat(ARTICLES.map((a) => "/bai-viet/" + a.slug + "/")).filter((u) => !x.includes(SITE + u + "<"));
if (add.length) { x = x.replace("</urlset>", add.map((u) => `<url><loc>${SITE + u}</loc></url>\n`).join("") + "</urlset>"); fs.writeFileSync(sm, x); console.log("✓ sitemap +" + add.length); }
