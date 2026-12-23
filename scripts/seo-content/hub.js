/* Trang hub "Tìm hiểu" (vi: /bai-viet/, en: /en/learn/): gom TỰ ĐỘNG mọi trang nội dung đọc được (bài viết, trang thiên thể Vũ Trụ, 5 chủ đề Titanic, 5 trang Rubik, trang Học Vui/phụ huynh).
   Danh sách đọc từ thư mục landing/ (title + description của từng trang) và ARTICLES; trang mới tự vào. Ô tìm lọc phía client (lp/seo-content.js). Dùng bởi gen.js. */
"use strict";
const fs = require("fs"), path = require("path");
const imgOf = require("./images");
const ROOT = path.join(__dirname, "../../landing");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const EN = { "Vũ Trụ": "Space", Titanic: "Titanic", Rubik: "Rubik", "Học Vui": "Fun Learning", "Ngoại Ngữ": "Languages", "Tin học": "Computer Science", Game: "Games" };
const T = {
  vi: { crumb: "Trang chủ", h1: "<em>Tìm hiểu</em>: bài viết và hướng dẫn", lead: "Cách dùng và giải thích chi tiết các sản phẩm Night Play: Khám Phá Vũ Trụ, Titanic, Rubik 3D, Học Vui, Ngoại Ngữ, Tin học và game.", kick: "Tìm hiểu", q: "Tìm theo tiêu đề", none: "Không có kết quả.", chips: "Chủ đề", all: "Xem tất cả", end: "Muốn xem toàn bộ sản phẩm?", endB: "Giới thiệu sản phẩm", endH: "/san-pham/", home: "/", art: "Bài viết", more: { "Vũ Trụ": ["/vu-tru/", "Mở Khám Phá Vũ Trụ"], Titanic: ["/titanic/", "Mở Khám Phá Titanic"], Rubik: ["/rubik/", "Mở Rubik 3D"] } },
  en: { crumb: "Home", h1: "<em>Learn</em>: guides and articles", lead: "Guides and detailed explanations for Night Play: Explore the Universe, Titanic, Rubik 3D, Fun Learning, Languages and games.", kick: "Learn", q: "Search by title", none: "No results.", chips: "Topics", all: "See all", end: "Want the full product list?", endB: "Product overview", endH: "/en/products/", home: "/en/", art: "Articles", more: { "Vũ Trụ": ["/en/vu-tru/", "Open Explore the Universe"], Titanic: ["/en/titanic/", "Open Explore Titanic"], Rubik: ["/en/rubik/", "Open Rubik 3D"] } },
};
/* đọc title + description của một trang tĩnh */
function meta(rel) {
  const f = path.join(ROOT, rel, "index.html"); if (!fs.existsSync(f)) return null;
  const s = fs.readFileSync(f, "utf8"), t = (s.match(/<title>([^<]*)<\/title>/) || [])[1], d = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  return t ? { t: t.replace(/\s*[|—–]\s*(Play Hub|Night Play|Khám Phá [^|]*)$/, "").replace(/&amp;/g, "&").trim(), d: (d || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"') } : null;
}
const dirs = (rel, skip) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).filter((x) => x.isDirectory() && !skip.includes(x.name)).map((x) => x.name) : []);
const SKIP = ["css", "js", "data", "img", "audio", "lib", "seo", "models", "nguon", "quoc-gia", "tmp"];
const FEAT_BODIES = ["trai-dat", "mat-troi", "sao-hoa", "mat-trang", "sao-moc", "sao-tho", "sao-kim", "titan"];
function items(lang) {
  const pre = lang === "en" ? "/en" : "", base = lang === "en" ? "en/" : "", out = { "Vũ Trụ": [], Titanic: [], Rubik: [], "Học Vui": [], "Ngoại Ngữ": [], "Tin học": [], Game: [] };
  const add = (g, sub, img, w, h) => { const m = meta(base + sub), L = g === "Vũ Trụ" ? null : imgOf.learn(sub.replace("parents", "phu-huynh").replace(/\//g, "-")); if (L) { img = L.src; w = L.w; h = L.h; } if (m) out[g].push({ href: `${pre}/${sub}/`, t: m.t, d: m.d, img, w, h, tag: lang === "en" ? EN[g] : g }); };
  const list = (sub) => dirs(base + sub, SKIP).filter((s) => fs.existsSync(path.join(ROOT, base + sub, s, "index.html")));
  const bodies = list("vu-tru").sort((a, b) => (FEAT_BODIES.indexOf(a) < 0 ? 99 : FEAT_BODIES.indexOf(a)) - (FEAT_BODIES.indexOf(b) < 0 ? 99 : FEAT_BODIES.indexOf(b)));
  bodies.slice(0, 8).forEach((s) => { const sm = fs.existsSync(path.join(ROOT, "vu-tru/img/seo", s + "-s.webp")); add("Vũ Trụ", "vu-tru/" + s, sm ? `/vu-tru/img/seo/${s}-s.webp` : "/lp/img/worlds/vutru.webp", sm ? 400 : 1000, sm ? 400 : 750); });
  list("titanic").forEach((s) => add("Titanic", "titanic/" + s, "/lp/img/worlds/titanic.webp", 1000, 750));
  list("rubik").forEach((s) => add("Rubik", "rubik/" + s, "/lp/img/worlds/rubik.webp", 1000, 750));
  [lang === "en" ? "parents" : "phu-huynh", "toan", "tieng-viet", "tieng-anh"].forEach((s) => add("Học Vui", "hoc/" + s, "/lp/img/worlds/hocvui.webp", 1000, 750));
  return out;
}
const gid = (g) => "g-" + g.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/\W+/g, "-");
const card = (x, i) => `<a class="world rv" style="--i:${i % 3}" href="${x.href}"><img src="${x.img}" width="${x.w}" height="${x.h}" alt="" loading="lazy" decoding="async"><span class="tag">${esc(x.tag)}</span><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></a>`;
function hub(lang, ARTICLES) {
  const x = T[lang], ev = lang === "en", it = items(lang);
  if (!ev) ARTICLES.forEach((a) => { const im = imgOf(a.slug, a); it[im.cat].push({ href: `/bai-viet/${a.slug}/`, t: a.t, d: a.d, img: im.src, w: im.w, h: im.h, tag: im.cat === "Game" ? "Game cho bé" : im.cat }); });
  const groups = imgOf.GROUPS.filter((g) => it[g].length), flat = [];
  const sec = groups.map((g) => { const m = x.more[g], arr = it[g]; arr.forEach((a) => flat.push(a));
    return `<section class="grp" id="${gid(g)}"><div class="grp-h"><h2>${ev ? EN[g] : g}</h2>${m ? `<a class="grp-more" href="${m[0]}">${m[1]}</a>` : ""}</div><div class="cards c3">${arr.map(card).join("")}</div></section>`; }).join("\n");
  const body = `<header class="ph"><div class="wrap">
<p class="crumb"><a href="${x.home}">${x.crumb}</a><span aria-hidden="true">›</span>${x.kick}</p>
<p class="kick">${x.kick}</p>
<h1>${x.h1}</h1>
<p class="lead">${x.lead}</p>
<label class="hub-q"><span class="ui-sr">${x.q}</span><input type="search" id="hubQ" placeholder="${x.q}" autocomplete="off" enterkeyhint="search"></label>
<nav class="topics" aria-label="${x.chips}">${groups.map((g) => `<a href="#${gid(g)}">${ev ? EN[g] : g}<span>${it[g].length}</span></a>`).join("")}</nav>
</div></header>
<div class="wrap pgbody" id="hubList">${sec}
<p class="hub-none" hidden>${x.none}</p>
<div class="endcta rv"><p class="eh">${x.end}</p><div class="cta-row"><a class="btn pri" href="${x.endH}">${x.endB}</a></div></div></div>`;
  return { body, flat, groups, it };
}
module.exports = { hub };
