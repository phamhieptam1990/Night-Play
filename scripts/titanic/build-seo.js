/* Sinh trang tĩnh SEO/GEO cho Khám Phá Titanic: 5 trang chuyên đề x (vi + en) + trang chỉ mục en (/en/titanic/) + landing/titanic/sitemap.xml.
   Chạy: node scripts/titanic/build-seo.js   (số liệu/mốc giờ/địa điểm/thẻ xác tàu từ landing/titanic/data/*.json, đoạn dẫn nhập từ scripts/titanic/seo-text.js)
   Khung và CSS mượn của trang SEO Vũ Trụ (scripts/vutru/build-seo-ui.js, css/vt-seo*.css) + landing/titanic/css/tt-seo.css. Sau khi đổi nav-data.json: chạy build-footer.js + build-nav-shell.js trước. */
"use strict";
const fs = require("fs"), path = require("path");
const ui = require("../vutru/build-seo-ui.js");
const { SITE, esc } = require("../vutru/build-seo-lib.js");
const NAVSHELL = require("../build-nav-shell");
const TXT = require("./seo-text.js");
const ROOT = path.join(__dirname, "..", "..", "landing"), D = path.join(ROOT, "titanic", "data");
const J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const facts = Object.fromEntries(J("facts.json").facts.map((x) => [x.id, x])), places = Object.fromEntries(J("places.json").places.map((x) => [x.id, x]));
const events = J("timeline.json").events, wreck = J("wreck.json"), voyage = J("voyage.json").scenes, sources = J("sources.json").sources;
const srcBy = Object.fromEntries(sources.map((s) => [s.code, s]));
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const OG = SITE + "/moi/img/og-kham-pha-titanic.png", pre = (l) => (l === "vi" ? "" : "/en");
const pUrl = (l, slug) => `${pre(l)}/titanic/${slug}/`, T = (o, l) => (o && (o[l] || o.vi)) || "";
const HERO = { "cau-thang-lon": "ngay", "dem-dinh-menh": "dem", "xac-tau": "dem", "chuyen-di-dau-tien": "ngay", "boi-canh-lich-su": "ngay", "tour-theo-vai": "ngay", "tai-sao-tau-chim": "dem" };
const S = {
  vi: { home: "Khám Phá Titanic", cta: "Khám phá Titanic 3D", ctaSub: "Chạy ngay trên trình duyệt, miễn phí, không cần cài đặt.", cert: { certain: "Chắc chắn", estimate: "Ước tính", disputed: "Còn tranh cãi" },
    nums: "Số liệu", tl: "Diễn biến theo giờ tàu", pl: "Địa điểm trên tàu", wk: "Thông tin xác tàu", cmp: "1912 và hiện nay", vy: "Các chặng hải trình", srcs: "Nguồn tư liệu",
    legend: "Mức độ chắc chắn", legendT: "Mỗi mục trong trang có một nhãn: Chắc chắn là nhiều nguồn khớp nhau; Ước tính là số liệu hoặc giờ chỉ xấp xỉ; Còn tranh cãi là các nguồn không thống nhất. Cảnh 3D là dựng minh hoạ, không phải bản quét.",
    more: "Các chủ đề khác", all: "Tất cả chủ đề", y1912: "Năm 1912", y2026: "Hiện nay", app: "Khám Phá Titanic", sw: "English", upd: "Cập nhật", day: "ngày", bandT: "Bước lên boong RMS Titanic",
    hubT: "Khám Phá Titanic: các chủ đề", lic: "Giấy phép" },
  en: { home: "Explore Titanic", cta: "Explore Titanic in 3D", ctaSub: "Runs in your browser, free, nothing to install.", cert: { certain: "Certain", estimate: "Estimate", disputed: "Disputed" },
    nums: "Key figures", tl: "Timeline in ship's time", pl: "Places aboard", wk: "About the wreck", cmp: "1912 and today", vy: "Stages of the voyage", srcs: "Sources",
    legend: "How certain is it?", legendT: "Every entry has a label: Certain means several sources agree; Estimate means a figure or time is approximate; Disputed means the sources disagree. The 3D scene is an illustrative reconstruction, not a scan.",
    more: "More topics", all: "All topics", y1912: "In 1912", y2026: "Today", app: "Explore Titanic", sw: "Tiếng Việt", upd: "Updated", day: "day", bandT: "Step aboard RMS Titanic",
    hubT: "Explore Titanic: topics", lic: "Licence" },
};
const cert = (l, c) => S[l].cert[c] || c;
const fval = (f, l) => { const v = typeof f.value === "number" ? new Intl.NumberFormat(l === "vi" ? "vi-VN" : "en-US").format(f.value) : f.value; const u = l === "en" ? ({ "người": "people", "hải lý/giờ": "knots" }[f.unit] || f.unit) : f.unit; return (v + " " + u).trim(); };
const stat = (id, l) => { const f = facts[id]; return f ? [id.startsWith("wreck") || id.includes("date") ? "pin" : "tag", T(f.label, l) + " · " + cert(l, f.certainty), fval(f, l), false] : null; };
const dt = (e, l) => (l === "vi" ? `${e.day}/4 ${e.time}` : `${e.day} Apr ${e.time}`);
const srcLi = (l, codes) => codes.map((c) => srcBy[c]).filter(Boolean).map((s) => `${T(s.name, l)} (${T(s.license, l)}), ${s.url}`);

function sections(slug, l) {
  const P = TXT.pages[slug], s = S[l], out = [];
  const stats = (P.facts || []).map((id) => stat(id, l)).filter(Boolean);
  out.push(ui.sect(P[l].name, P[l].paras.map((p) => ui.textCard(P.ic || "tag", p)).join("")));
  if (stats.length) out.push(ui.sect(s.nums, ui.stats(stats)));
  if (P.events) out.push(ui.sect(s.tl, ui.timeline(events.map((e) => ({ y: dt(e, l), n: `${T(e.title, l)}. ${T(e.desc, l)} (${cert(l, e.certainty)})` })))));
  if (P.voyage) out.push(ui.sect(s.vy, ui.factCards(voyage.map((v) => `${T(v.date, l)}: ${T(v.cap, l)} (${cert(l, v.cert)})`))));
  if (P.wreck) out.push(ui.sect(s.wk, ui.factCards(wreck.cards.map((c) => `${T(c.title, l)}: ${T(c.body, l)} (${cert(l, c.certainty)})`))));
  if (P.compare) out.push(ui.sect(s.cmp, ui.factCards(wreck.compare.filter((c) => P.compare.includes(c.id)).map((c) => `${s.y1912}: ${T(c.y1912, l)} ${s.y2026}: ${T(c.y2026, l)} (${cert(l, c.certainty)})`))));
  const pl = (P.places || []).map((id) => places[id]).filter(Boolean);
  if (pl.length) out.push(ui.sect(s.pl, ui.factCards(pl.map((p) => `${T(p.name, l)}: ${T(p.desc, l)} (${cert(l, p.certainty)})`))));
  out.push(ui.sect(s.legend, ui.textCard("chart", s.legendT)));
  return out;
}
const codesOf = (slug) => { const P = TXT.pages[slug], set = new Set(["US-INQ", "UK-INQ", "COMMONS"]);
  const add = (a) => (a || []).forEach((c) => set.add(c));
  (P.facts || []).forEach((id) => facts[id] && add(facts[id].sources)); (P.places || []).forEach((id) => places[id] && add(places[id].sources));
  if (P.events) events.forEach((e) => add(e.sources)); if (P.wreck) { add(["NOAA", "IJSEM2010", "UNESCO"]); wreck.cards.forEach((c) => add(c.sources)); }
  if (P.voyage) voyage.forEach((v) => add(v.src)); if (P.sourcesAll) sources.forEach((x) => set.add(x.code)); return [...set].filter((c) => srcBy[c]); };

/* script đầu trang: chọn theme + cỡ chữ + bật hiệu ứng hiện dần (cùng khoá localStorage với trang Vũ Trụ) */
const INIT = '<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>';
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/titanic/css/tt-seo.css", "/vu-tru/css/vt-seo-app.css", "/shared-nav/np-footer.css"];
const FOOT = {};
for (const lg of ["vi", "en"]) { const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"); FOOT[lg] = (h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/) || [""])[0]; }

function shell(o) {
  const l = o.lang, o2 = l === "vi" ? "en" : "vi", url = SITE + o.path, ic = esc(o.desc);
  const ld = [{ "@type": "Article", "@id": url + "#article", headline: o.title, description: o.desc, inLanguage: l, url, image: [SITE + o.img], datePublished: "2026-12-22", dateModified: day,
      author: { "@type": "Organization", name: "Night Play" }, publisher: { "@type": "Organization", name: "Night Play", url: SITE + "/" }, mainEntityOfPage: url, about: { "@type": "Thing", name: "RMS Titanic", sameAs: "https://en.wikipedia.org/wiki/Titanic" },
      citation: o.cites.map((s) => ({ "@type": "CreativeWork", name: T(s.name, l), url: s.url })) },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = `<link rel="alternate" hreflang="${l}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (l === "vi" ? o.path : o.alt)}">\n`;
  const img = SITE + o.img;
  return `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="color-scheme" content="dark light">\n<meta name="theme-color" content="#05070f">
<meta name="robots" content="index, follow, max-image-preview:large">\n<title>${esc(o.title.length > 62 ? o.title : o.title + " | Night Play")}</title>\n<meta name="description" content="${ic}">\n<link rel="canonical" href="${url}">\n${alts}<meta property="og:type" content="article">
<meta property="og:site_name" content="Night Play">\n<meta property="og:locale" content="${l === "vi" ? "vi_VN" : "en_US"}">\n<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${ic}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG}">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${ic}">\n<meta name="twitter:image" content="${OG}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">\n${INIT}\n<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${o.img}" as="image" type="image/webp" fetchpriority="high">
${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}\n<script type="application/ld+json">${ldS}</script>\n${NAVSHELL.shellHead("titanic")}\n</head>\n<body class="seo" data-lang="${l}">\n${NAVSHELL.shellBody(l, "titanic")}
<a class="skip" href="#main">${esc(ui.U[l].skip)}</a>\n${ui.sprite()}\n<main id="main">\n${o.hero}\n${o.main}\n</main>\n${FOOT[l]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>\n<script src="/shared/site.js" defer></script>\n<script src="/vu-tru/seo/vt-seo.js" defer></script>\n<script src="/shared-nav/np-footer.js" defer></script>\n</body>\n</html>\n`;
}
const heroOf = (o) => ui.hero({ lang: o.lang, crumbs: o.crumbs, alt: o.alt, kind: o.kind, h1: esc(o.h1), lead: o.lead, cta: ui.cta(o.lang, o.go ? "/titanic/?go=" + o.go : "/titanic/", o.sec ? { sec: o.sec } : null) })
  .replace('class="hero"', 'class="hero has-photo"').replace('<div class="hero-bg" aria-hidden="true"></div>', `<img class="hero-photo" src="${o.img}" width="1000" height="750" alt="${esc(o.imgAlt)}" fetchpriority="high" decoding="async">`);
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const ctaHref = (l, go) => "/titanic/" + (go ? "?go=" + go : "");
const band = (l, img, text, go) => ui.band({ lang: l, href: ctaHref(l, go), title: S[l].bandT, text, bg: img });

let n = 0, big = 0; const urls = [];
for (const l of ["vi", "en"]) {
  const s = S[l], o2 = l === "vi" ? "en" : "vi";
  for (const slug of TXT.slugs) {
    const P = TXT.pages[slug], X = P[l], img = `/lp/img/titanic/${HERO[slug]}.webp`, cites = codesOf(slug).map((c) => srcBy[c]);
    const crumbs = [["Night Play", l === "vi" ? "/" : "/en/"], [l === "vi" ? "Tìm hiểu" : "Learn", l === "vi" ? "/bai-viet/" : "/en/learn/"], [s.home, l === "vi" ? "/titanic/" : "/en/titanic/"], [X.name, pUrl(l, slug)]];
    const hero = heroOf({ lang: l, crumbs, alt: pUrl(o2, slug), kind: X.kind, h1: X.name, lead: X.lead, go: slug, img, imgAlt: X.name + " – RMS Titanic" });
    const rest = TXT.slugs.filter((x) => x !== slug).map((x) => ({ href: pUrl(l, x), name: TXT.pages[x][l].name, sub: TXT.pages[x][l].kind }));
    const main = `<div class="wrap seo-body">${sections(slug, l).join("")}</div>` + band(l, img, s.ctaSub, slug)
      + `<div class="wrap seo-body">${ui.sect(s.more, ui.cards(rest))}${ui.sources(l, srcLi(l, codesOf(slug)))}<p class="upd">${esc(s.upd)}: ${day}</p></div>`;
    const sz = write(pUrl(l, slug), shell({ lang: l, path: pUrl(l, slug), alt: pUrl(o2, slug), title: X.title, desc: X.desc, img, hero, main, crumbs, cites }));
    n++; big += sz; urls.push([pUrl("vi", slug), pUrl("en", slug), l === "vi" ? "0.7" : "0.6", l]);
  }
}
{ // trang chỉ mục tiếng Anh: /en/titanic/ (bản vi của ứng dụng là /titanic/ nên không cần chỉ mục vi riêng)
  const l = "en", s = S.en, img = "/lp/img/titanic/dem.webp", crumbs = [["Night Play", "/en/"], [s.home, "/en/titanic/"]];
  const hero = heroOf({ lang: l, crumbs, alt: "/titanic/", kind: "RMS Titanic · 1912", h1: s.home, lead: "Walk the decks of RMS Titanic in 3D, relive the night of 14-15 April 1912 and descend to the wreck 3,800 m down. Free, sourced, in your browser.", img, imgAlt: "RMS Titanic at night in 3D" });
  const main = `<div class="wrap seo-body">${ui.sect(s.all, ui.cards(TXT.slugs.map((x) => ({ href: pUrl(l, x), name: TXT.pages[x].en.name, sub: TXT.pages[x].en.desc }))))}${ui.sect(s.legend, ui.textCard("chart", s.legendT))}</div>` + band(l, img, s.ctaSub);
  big += write("en/titanic", shell({ lang: l, path: "/en/titanic/", alt: "/titanic/", title: s.hubT, desc: "Explore Titanic: a free 3D tour of RMS Titanic by day and night, the night of the sinking hour by hour, the wreck at 3,800 m and the historical context, with sources.",
    img, hero, main, crumbs, cites: ["US-INQ", "UK-INQ", "NOAA", "COMMONS"].map((c) => srcBy[c]) })); n++;
}
const hr = (a, b, c) => `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${a}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${b}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${a}"/>\n    <priority>${c}</priority>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
const entry = (loc, a, b, c) => `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${hr(a, b, c)}  </url>\n`;
sm += entry("/titanic/", "/titanic/", "/en/titanic/", "0.8") + entry("/en/titanic/", "/titanic/", "/en/titanic/", "0.6");
sm += `  <url>\n    <loc>${SITE}/titanic/nguon/</loc>\n    <lastmod>${day}</lastmod>\n    <priority>0.3</priority>\n  </url>\n`;
for (const [a, b, c, l] of urls) sm += entry(l === "vi" ? a : b, a, b, c);
fs.writeFileSync(path.join(ROOT, "titanic", "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Titanic: ${n} trang (5 chủ đề x vi/en + chỉ mục en), trung bình ${(big / n / 1024).toFixed(1)}KB, ${urls.length + 3} URL trong sitemap`);
