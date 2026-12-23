/* Sinh trang tĩnh SEO/GEO cho Rubik 3D: 2 trang chuyên đề x (vi + en) + trang chỉ mục en (/en/rubik/) + landing/rubik/sitemap.xml.
   Chạy: node scripts/rubik/build-seo.js   (khung/CSS mượn của trang SEO Vũ Trụ như scripts/titanic/build-seo.js; bước giải lấy từ landing/rubik/js/data/lessons.json)
   Sau khi đổi nav-data.json: chạy build-footer.js + build-nav-shell.js trước. */
"use strict";
const fs = require("fs"), path = require("path");
const ui = require("../vutru/build-seo-ui.js");
const { SITE, esc } = require("../vutru/build-seo-lib.js");
const NAVSHELL = require("../build-nav-shell");
const TXT = require("./seo-text.js");
const ROOT = path.join(__dirname, "..", "..", "landing");
const ALGS = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "landing", "rubik", "js", "data", "algs.json"), "utf8")).algs;
const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, "rubik", "js", "data", "lessons.json"), "utf8")).lessons;
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const OG = SITE + "/moi/img/og-rubik-3d.png", IMG = "/lp/img/rubik/hero.webp", pre = (l) => (l === "vi" ? "" : "/en");
const pUrl = (l, slug) => `${pre(l)}/rubik/${slug}/`;
const S = {
  vi: { home: "Rubik 3D", cta: "Chơi Rubik 3D", ctaSub: "Chạy ngay trên trình duyệt, miễn phí, không cần cài đặt.", more: "Các chủ đề khác", all: "Tất cả chủ đề", upd: "Cập nhật", bandT: "Xoay thử khối Rubik 3D",
    learnT: "Học tương tác trong Rubik 3D", learnP: "Mở thẳng bài học, thử trên khối 3D:",
    nums: "Vài con số về khối Rubik", steps: "Các bước", sym: "Cách đọc", key: "Các điểm chính", list: "Danh sách thuật toán", hubT: "Rubik 3D: các chủ đề", step: "Bước", alg: "Thuật toán", ph: ["Số mặt của khối", "6 mặt, 9 ô mỗi mặt"],
    stat: [["Số cách sắp xếp khả dĩ của khối 3x3", "khoảng 43 tỉ tỉ (4,3 × 10^19)"], ["Số nước tối đa của lời giải tối ưu", "20 nước (chứng minh năm 2010)"]] },
  en: { home: "Rubik 3D", cta: "Play Rubik 3D", ctaSub: "Runs in your browser, free, nothing to install.", more: "More topics", all: "All topics", upd: "Updated", bandT: "Try the 3D cube",
    learnT: "Learn it hands-on in Rubik 3D", learnP: "Open the lesson directly and try it on the 3D cube:",
    nums: "A few numbers about the cube", steps: "The steps", sym: "How to read it", key: "Key points", list: "The algorithms", hubT: "Rubik 3D: topics", step: "Step", alg: "Algorithm", ph: ["Faces on the cube", "6 faces, 9 stickers each"],
    stat: [["Possible arrangements of a 3x3 cube", "about 43 quintillion (4.3 × 10^19)"], ["Most moves an optimal solution needs", "20 moves (proved in 2010)"]] },
};
const SRC = ["Wikipedia, Rubik's Cube, https://en.wikipedia.org/wiki/Rubik%27s_Cube", "World Cube Association, Regulations, https://www.worldcubeassociation.org/regulations/",
  "Davidson, Dethridge, Kociemba, Rokicki, The Diameter of the Rubik's Cube Group Is Twenty, SIAM Journal on Discrete Mathematics 27(2), 2013"];
function sections(slug, l) {
  const P = TXT.pages[slug], X = P[l], s = S[l], i = l === "vi" ? 0 : 1, out = [];
  out.push(ui.sect(X.name, X.paras.map((p) => ui.textCard("tag", p)).join("")));
  if (P.stats) out.push(ui.sect(s.nums, ui.stats([["tag", s.ph[0], s.ph[1], false]].concat(s.stat.map((r) => ["chart", r[0], r[1], false])))));
  if (P.learn) out.push(ui.sect(s.learnT, `<p>${esc(s.learnP)}</p><div class="cta">${P.learn.map((id, n) => { const le = lessons.find((x) => x.id === id); return `<a class="btn${n ? "" : " pri"}" href="${pre(l)}/rubik/?lesson=${id}">${esc(le.name[i])}</a>`; }).join(" ")}</div>`));
  if (P.steps) out.push(ui.sect(s.steps, ui.factCards(lessons.filter((x) => x.id >= 1 && x.id <= 7).map((x) => `${s.step} ${x.id}, ${x.name[i]}: ${x.body[i][0]}${x.alg ? ` ${s.alg}: ${x.alg}.` : ""}`))));
  if (P.notation || P.facts) out.push(ui.sect(P.facts ? s.key : s.sym, ui.factCards(X.items)));
  if (P.algs) out.push(ui.sect(s.list, ui.factCards(ALGS.filter((a) => a.group === P.algs).map((a) => `${a[l]}: ${a.alg}`))));
  return out;
}
const INIT = '<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>';
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/rubik/seo/rb-seo.css", "/shared-nav/np-footer.css"];
const FOOT = {};
for (const lg of ["vi", "en"]) { const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"); FOOT[lg] = (h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/) || [""])[0]; }
function shell(o) {
  const l = o.lang, o2 = l === "vi" ? "en" : "vi", url = SITE + o.path, ic = esc(o.desc);
  const ld = [{ "@type": "Article", "@id": url + "#article", headline: o.title, description: o.desc, inLanguage: l, url, image: [SITE + IMG], datePublished: "2026-12-22", dateModified: day,
      author: { "@type": "Organization", name: "Night Play" }, publisher: { "@type": "Organization", name: "Night Play", url: SITE + "/" }, mainEntityOfPage: url, about: { "@type": "Thing", name: "Rubik's Cube", sameAs: "https://en.wikipedia.org/wiki/Rubik%27s_Cube" } },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = `<link rel="alternate" hreflang="${l}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (l === "vi" ? o.path : o.alt)}">\n`;
  return `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="color-scheme" content="dark light">\n<meta name="theme-color" content="#0b0c12">
<meta name="robots" content="index, follow, max-image-preview:large">\n<title>${esc(o.title.length > 62 ? o.title : o.title + " | Night Play")}</title>\n<meta name="description" content="${ic}">\n<link rel="canonical" href="${url}">\n${alts}<meta property="og:type" content="article">
<meta property="og:site_name" content="Night Play">\n<meta property="og:locale" content="${l === "vi" ? "vi_VN" : "en_US"}">\n<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${ic}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${ic}">\n<meta name="twitter:image" content="${OG}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">\n${INIT}\n<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${IMG}" as="image" type="image/webp" fetchpriority="high">
${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}\n<script type="application/ld+json">${ldS}</script>\n${NAVSHELL.shellHead("rubik")}\n</head>\n<body class="seo" data-lang="${l}">\n${NAVSHELL.shellBody(l, "rubik")}
<a class="skip" href="#main">${esc(ui.U[l].skip)}</a>\n${ui.sprite()}\n<main id="main">\n${o.hero}\n${o.main}\n</main>\n${FOOT[l]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>\n<script src="/shared/site.js" defer></script>\n<script src="/vu-tru/seo/vt-seo.js" defer></script>\n<script src="/shared-nav/np-footer.js" defer></script>\n</body>\n</html>\n`;
}
const cta = (l) => `<div class="cta"><a class="btn pri" href="/rubik/">${esc(S[l].cta)}</a></div><p class="cta-s">${esc(S[l].ctaSub)}</p>`;
const band = (l) => `<section class="band rv" style="--bg-img:url('${IMG}')"><div class="band-in"><h2 class="band-t">${esc(S[l].bandT)}</h2><p>${esc(S[l].ctaSub)}</p><a class="btn pri" href="/rubik/">${esc(S[l].cta)}</a></div></section>`;
const heroOf = (o) => ui.hero({ lang: o.lang, crumbs: o.crumbs, alt: o.alt, kind: o.kind, h1: esc(o.h1), lead: o.lead, cta: cta(o.lang) })
  .replace('class="hero"', 'class="hero has-photo"').replace('<div class="hero-bg" aria-hidden="true"></div>', `<img class="hero-photo" src="${IMG}" width="1000" height="750" alt="${esc(o.imgAlt)}" fetchpriority="high" decoding="async">`);
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
let n = 0; const urls = [];
for (const l of ["vi", "en"]) {
  const s = S[l], o2 = l === "vi" ? "en" : "vi";
  for (const slug of TXT.slugs) {
    const X = TXT.pages[slug][l], crumbs = [["Night Play", l === "vi" ? "/" : "/en/"], l === "vi" ? ["Tìm hiểu", "/bai-viet/"] : ["Learn", "/en/learn/"], [s.home, l === "vi" ? "/rubik/" : "/en/rubik/"], [X.name, pUrl(l, slug)]];
    const hero = heroOf({ lang: l, crumbs, alt: pUrl(o2, slug), kind: X.kind, h1: X.name, lead: X.lead, imgAlt: "Khối Rubik 3D trong Rubik 3D" });
    const rest = TXT.slugs.filter((x) => x !== slug).map((x) => ({ href: pUrl(l, x), name: TXT.pages[x][l].name, sub: TXT.pages[x][l].kind }));
    const main = `<div class="wrap seo-body">${sections(slug, l).join("")}</div>` + band(l) + `<div class="wrap seo-body">${ui.sect(s.more, ui.cards(rest))}${ui.sources(l, SRC)}<p class="upd">${esc(s.upd)}: ${day}</p></div>`;
    write(pUrl(l, slug), shell({ lang: l, path: pUrl(l, slug), alt: pUrl(o2, slug), title: X.title, desc: X.desc, hero, main, crumbs })); n++;
    urls.push([pUrl("vi", slug), pUrl("en", slug), l === "vi" ? "0.7" : "0.6", l]);
  }
}
{ // chỉ mục tiếng Anh: /en/rubik/ (bản vi của ứng dụng là /rubik/)
  const l = "en", s = S.en, crumbs = [["Night Play", "/en/"], ["Learn", "/en/learn/"], [s.home, "/en/rubik/"]];
  const hero = heroOf({ lang: l, crumbs, alt: "/rubik/", kind: "3D cube · free", h1: "Rubik 3D", lead: "Turn a 3D Rubik's-style cube by touch, learn in 11 lessons from zero, get step-by-step solving help and time your solves. Free, in your browser.", imgAlt: "A scrambled 3D cube in Rubik 3D" });
  const main = `<div class="wrap seo-body">${ui.sect(s.all, ui.cards(TXT.slugs.map((x) => ({ href: pUrl(l, x), name: TXT.pages[x].en.name, sub: TXT.pages[x].en.desc }))))}</div>` + band(l);
  write("en/rubik", shell({ lang: l, path: "/en/rubik/", alt: "/rubik/", title: s.hubT, desc: "Rubik 3D: a free 3D Rubik's-style cube you turn by touch, with an 8-lesson course, step-by-step solving help and a solve timer, right in your browser.", hero, main, crumbs })); n++;
}
const hr = (a, b, c) => `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${a}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${b}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${a}"/>\n    <priority>${c}</priority>\n`;
const entry = (loc, a, b, c) => `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${hr(a, b, c)}  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
sm += entry("/rubik/", "/rubik/", "/en/rubik/", "0.8") + entry("/en/rubik/", "/rubik/", "/en/rubik/", "0.6");
for (const [a, b, c, l] of urls) sm += entry(l === "vi" ? a : b, a, b, c);
fs.writeFileSync(path.join(ROOT, "rubik", "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Rubik: ${n} trang, ${urls.length + 2} URL trong sitemap`);
