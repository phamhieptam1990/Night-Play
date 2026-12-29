/* Sinh trang tin ra mắt TĨNH từ landing/moi/launches.json (một nguồn dữ liệu):
     /moi/  và  /en/moi/            danh sách (hero, lưới mục vừa ra mắt, dòng thời gian có bộ lọc)
     / và /en/                      khối "Mới ra mắt" (moi/home.js điền vào giữa <!--moi-home:start/end-->)
     /moi/<id>/ và /en/moi/<id>/    trang riêng (chỉ khi type="game"/"app" hoặc page:true)
   Module: scripts/moi/{data,text,parts,shell,list,detail,seo}.js. CSS/JS: landing/lp/moi-*.css + moi.js.
   Nối vào scripts/build.js (gọi sau khi landing/* đã copy lên gốc dist) và điền <!--MOI--> trong dist/sitemap.xml; server/server.js gọi build() khi chạy dev.
   Chạy riêng (thư mục đích có sẵn): DIST_DIR=<thư mục> node scripts/build-moi.js
   Nội dung có đủ trong HTML, không cookie. Xem docs/LANDING-PAGE-BRIEF.md mục "Trang /moi/". */
"use strict";
const fs = require("fs"), path = require("path");
const { T, ORIGIN, root, load, pageUrl } = require("./moi/data.js");
const HOME = require("./moi/home.js"), { doc } = require("./moi/shell.js"), LIST = require("./moi/list.js"), DETAIL = require("./moi/detail.js"), SEO = require("./moi/seo.js");

function listPage(L, l, today) {
  const t = T[l];
  return doc(l, { title: t.title, desc: t.desc, canon: ORIGIN + t.base, vi: ORIGIN + T.vi.base, en: ORIGIN + T.en.base, og: "/moi/img/og-moi.png", ogType: "website", ld: SEO.listLd(L, l),
    other: T[t.other].base, css: ["/lp/moi-hero.css", "/lp/moi-bento.css", "/lp/moi-timeline.css"], body: LIST.body(L, l, today) });
}
function detailPage(L, x, l, today) {
  const t = T[l];
  return doc(l, { title: x.name[l] + " | " + t.tail, desc: SEO.descOf(x, l), canon: pageUrl(x, l), vi: pageUrl(x, "vi"), en: pageUrl(x, "en"), og: x.og, ogType: "article", ld: SEO.detailLd(x, l),
    other: T[t.other].base + x.id + "/", css: ["/lp/moi-bento.css", "/lp/moi-detail.css"], body: DETAIL.body(L, x, l, today) });
}
function build(dist) {
  const L = load();
  const today = process.env.MOI_TODAY || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const w = (rel, html) => { const f = path.join(dist, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
  for (const l of ["vi", "en"]) {
    const base = T[l].base.replace(/^\//, "");
    w(base, listPage(L, l, today));
    for (const x of L.filter((y) => y.page)) w(base + x.id, detailPage(L, x, l, today));
  }
  for (const [l, rel] of [["vi", "index.html"], ["en", "en/index.html"]]) {   // khối "Mới ra mắt" của trang chủ
    const f = path.join(dist, rel); if (fs.existsSync(f)) fs.writeFileSync(f, HOME.fill(fs.readFileSync(f, "utf8"), l, L));
  }
  fs.rmSync(path.join(dist, "moi", "launches.json"), { force: true });   // nguồn dữ liệu, không cần công khai
  const sm = path.join(dist, "sitemap.xml");
  if (fs.existsSync(sm)) { const s = fs.readFileSync(sm, "utf8"); if (!s.includes("<!--MOI-->")) throw new Error("moi: landing/sitemap.xml thiếu dấu <!--MOI-->"); fs.writeFileSync(sm,
    s.replace("  <!--MOI-->\n", SEO.sitemap(L))); }
  return L;
}
module.exports = { build, T };
if (require.main === module) { const d = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.join(root, "dist"); const L = build(d); console.log("moi: " + L.length + " mục, "
  + L.filter((x) => x.page).length + " trang riêng x2 ngôn ngữ ->", d); }
