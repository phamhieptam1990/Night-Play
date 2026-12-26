/* Sinh trang tĩnh SEO/GEO cho Khám Phá Đại Dương: 5 vùng biển + mỗi loài nổi bật (has3d hoặc kyLuc) x (vi + en) + trang chỉ mục en (/en/dai-duong/) + landing/dai-duong/sitemap.xml.
   Chạy: node scripts/daiduong/build-seo.js   (mọi số liệu/mô tả từ landing/dai-duong/data/species.json + zones.json, ghi công mô hình từ models/models.json; nhãn ở seo-text.js)
   Khung/CSS mượn của trang SEO Vũ Trụ + Titanic (scripts/vutru/build-seo-ui.js) + landing/dai-duong/css/dd-seo.css. Sau khi đổi nav-data.json: chạy build-footer.js + build-nav-shell.js trước. */
"use strict";
const fs = require("fs"), path = require("path");
const ui = require("../vutru/build-seo-ui.js");
const { SITE, esc } = require("../vutru/build-seo-lib.js");
const NAVSHELL = require("../build-nav-shell");
const X = require("./seo-text.js"), S = X.S;
const ROOT = path.join(__dirname, "..", "..", "landing"), D = path.join(ROOT, "dai-duong");
const zones = JSON.parse(fs.readFileSync(path.join(D, "data/zones.json"), "utf8")).zones;
const allSp = JSON.parse(fs.readFileSync(path.join(D, "data/species.json"), "utf8")).species;
const models = JSON.parse(fs.readFileSync(path.join(D, "models/models.json"), "utf8")), modelBy = Object.fromEntries(models.map((m) => [m.file, m]));
const feat = allSp.filter((s) => s.has3d || s.kyLuc), zoneBy = Object.fromEntries(zones.map((z) => [z.id, z]));
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const T = (o, l) => (o && (o[l] || o.vi)) || "", pre = (l) => (l === "vi" ? "" : "/en");
const pUrl = (l, slug) => `${pre(l)}/dai-duong/${slug}/`, hubUrl = (l) => (l === "vi" ? "/dai-duong/" : "/en/dai-duong/");
const nf = (v, l, d) => new Intl.NumberFormat(l === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: d == null ? 1 : d }).format(v);
const heroOf = (zid) => `/dai-duong/img/${X.hero[zid] || "hero-nua-dem"}.webp`, ogOf = (zid) => `${SITE}/dai-duong/img/${X.og[zid] || "og-3000"}.png`;
const range = (d, l) => `${nf(d.min, l, 0)}–${nf(d.max, l, 0)} m`;
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "") + "…");
const srcLine = (s) => `${s.title}, ${s.url}`;
const uniq = (a) => { const m = new Map(); a.forEach((s) => m.set(s.url, s)); return [...m.values()]; };

function sizeText(s, l) {
  const z = s.size, t = S[l], wing = /sải cánh/.test(z.note || "");
  let r = nf(z.len_m, l, z.len_m < 1 ? 2 : 1) + " m" + (wing ? ` (${t.wingspan})` : "");
  if (z.mass_kg) r += `, ${nf(z.mass_kg, l, 0)} kg`;
  return r;
}
function recordText(k, sp, l) {
  if (typeof k.value === "string") return (l === "vi" ? k.value : X.recordEn[sp.id] || "") || null;
  let r = `${nf(k.value, l, 0)} ${k.unit} (${k.year})`;
  if (l === "vi" && k.note) r += `. ${k.note}`;
  return r;
}
function zonePage(z, l) {
  const t = S[l], zs = allSp.filter((s) => s.zone === z.id), name = T(z.name, l), sci = z.sciName;
  const P = z.pressure, Tm = z.temp;
  const intro = l === "vi"
    ? `${name} (${sci}) nằm ở độ sâu ${range(z.depth, l)}. ${T(z.light, l)}. Nhiệt độ nước khoảng ${Tm.minC} đến ${Tm.maxC} °C và áp suất khoảng ${P.minAtm} đến ${P.maxAtm} atm (đều là ước tính tham khảo). Trong Khám Phá Đại Dương, kéo thanh độ sâu tới vùng này để gặp ${zs.length} loài ghi trong dữ liệu.`
    : `The ${name.toLowerCase()} (${sci}) lies at ${range(z.depth, l)}. ${T(z.light, l)}. Water temperature is about ${Tm.minC} to ${Tm.maxC} °C and pressure about ${P.minAtm} to ${P.maxAtm} atm (both reference estimates). In Explore the Ocean, drag the depth bar to this zone to meet the ${zs.length} animals listed in the data.`;
  const stats = [["dist", t.range, range(z.depth, l), true], ["temp", t.temp, `${Tm.minC}–${Tm.maxC} °C`], ["chart", t.press, `${P.minAtm}–${P.maxAtm} ${t.atm}`], ["tag", t.sci, sci]];
  const title = l === "vi" ? `${name} của đại dương: độ sâu ${range(z.depth, l)}, ánh sáng, sinh vật` : `The ${name.toLowerCase()}: depth ${range(z.depth, l)}, light and the animals that live there`;
  const desc = clip(intro, 158);
  const cards = zs.map((s) => ({ href: feat.includes(s) ? pUrl(l, s.id) : null, name: T(s.name, l), sub: `${s.sci} · ${range(s.depth, l)}` }));
  const links = cards.filter((c) => c.href), plain = cards.filter((c) => !c.href);
  return { slug: z.id, zone: z.id, name, kind: `${sci} · ${range(z.depth, l)}`, title, desc, lead: T(z.light, l) + ".", paras: [intro], stats, facts: [], extraSect: (links.length ? ui.sect(t.species, ui.cards(links.map((c) => ({ href: c.href, name: c.name, sub: c.sub })))) : "")
    + (plain.length ? ui.sect(l === "vi" ? "Sinh vật khác ở vùng này (chưa có trang riêng)" : "Other animals in this zone (no page yet)", ui.factCards(plain.map((c) => `${c.name} · ${c.sub}`))) : ""), sources: uniq(z.sources), model: null, sci, dive: z.id, imgAlt: name };
}
function speciesPage(s, l) {
  const t = S[l], z = zoneBy[s.zone], name = T(s.name, l), M = s.model && modelBy[s.model];
  const para1 = l === "vi" ? `${name} (${s.sci}) sống ở ${T(s.habitat, l).toLowerCase()}, ở độ sâu khoảng ${range(s.depth, l)}, thuộc ${T(z.name, l).toLowerCase()}. Thức ăn: ${T(s.diet, l).toLowerCase()}. Dài khoảng ${sizeText(s, l)}.`
    : `${name} (${s.sci}) lives in ${T(s.habitat, l).toLowerCase()}, at about ${range(s.depth, l)}, in the ${T(z.name, l).toLowerCase()}. Diet: ${T(s.diet, l).toLowerCase()}. Size: ${sizeText(s, l)}.`;
  const stats = [["dist", t.depth, range(s.depth, l)], ["dia", t.size, sizeText(s, l)], ["flag", t.iucn, X.iucn[l][s.iucn] || s.iucn], ["globe", t.zone, T(z.name, l)]];
  if (s.kyLuc) { const r = recordText(s.kyLuc, s, l); if (r) stats.push(["rocket", t.record, r, true]); }
  const sources = uniq([...(s.sources || []), ...(s.kyLuc ? s.kyLuc.sources || [] : []), ...(s.kyLuc && s.kyLuc.genusRecord ? s.kyLuc.genusRecord.sources || [] : [])]);
  const title = l === "vi" ? `${name} (${s.sci}): kích thước, độ sâu, nơi sống` : `${name} (${s.sci}): size, depth and habitat`;
  const desc = clip(`${para1} ${(s.facts[l] || s.facts.vi)[0] || ""}`, 158);
  const model = M ? l === "vi" ? `Mô hình 3D "${M.title}" ${t.by} ${M.author}, ${t.lic} ${M.license}: ${M.sourceUrl}` : `3D model "${M.title}" ${t.by} ${M.author}, ${t.lic} ${M.license}: ${M.sourceUrl}` : null;
  return { slug: s.id, zone: s.zone, name, kind: `${s.sci} · ${T(z.name, l)}`, title, desc, lead: (s.facts[l] || s.facts.vi)[0] || "", paras: [para1], stats, facts: s.facts[l] || s.facts.vi, extraSect: "", sources, model, sci: s.sci, dive: s.id, imgAlt: name, species: s };
}

const INIT = '<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"||t==="glass"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>';
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/dai-duong/css/dd-seo.css", "/vu-tru/css/vt-seo-app.css", "/shared-nav/np-footer.css", "/shared-nav/np-nav-glass.css", "/lp/np-ui-glass.css"];
const FOOT = {};
for (const lg of ["vi", "en"]) { const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"); FOOT[lg] = (h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/) || [""])[0]; }

function shell(o) {
  const l = o.lang, o2 = l === "vi" ? "en" : "vi", url = SITE + o.path, ic = esc(o.desc), og = o.og;
  const ld = [{ "@type": "Article", "@id": url + "#article", headline: o.title, description: o.desc, inLanguage: l, url, image: [og], datePublished: "2026-12-23", dateModified: day,
      author: { "@type": "Organization", name: "Night Play" }, publisher: { "@type": "Organization", name: "Night Play", url: SITE + "/" }, mainEntityOfPage: url,
      about: o.sci ? { "@type": "Taxon", name: o.sci, taxonRank: o.species ? "species" : undefined } : { "@type": "Thing", name: l === "vi" ? "Các vùng biển" : "Ocean zones" },
      citation: o.cites.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = `<link rel="alternate" hreflang="${l}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (l === "vi" ? o.path : o.alt)}">\n`;
  return `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="color-scheme" content="dark light">\n<meta name="np-glass" content="1">\n<meta name="theme-color" content="#04202e">
<meta name="robots" content="index, follow, max-image-preview:large">\n<title>${esc(o.title.length > 62 ? o.title : o.title + " | Night Play")}</title>\n<meta name="description" content="${ic}">\n<link rel="canonical" href="${url}">\n${alts}<meta property="og:type" content="article">
<meta property="og:site_name" content="Night Play">\n<meta property="og:locale" content="${l === "vi" ? "vi_VN" : "en_US"}">\n<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${ic}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${ic}">\n<meta name="twitter:image" content="${og}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">\n${INIT}\n<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${o.img}" as="image" type="image/webp" fetchpriority="high">
${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}\n<script type="application/ld+json">${ldS}</script>\n${NAVSHELL.shellHead("daiduong")}\n</head>\n<body class="seo" data-lang="${l}">\n${NAVSHELL.shellBody(l, "daiduong")}
<a class="skip" href="#main">${esc(ui.U[l].skip)}</a>\n${ui.sprite()}\n<main id="main">\n${o.hero}\n${o.main}\n</main>\n${FOOT[l]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>\n<script src="/shared/site.js" defer></script>\n<script src="/vu-tru/seo/vt-seo.js" defer></script>\n<script src="/shared-nav/np-footer.js" defer></script>\n</body>\n</html>\n`;
}
const diveHref = (id) => "/dai-duong/" + (id ? "#" + id : "");
const cta = (l, id) => `<div class="cta">${ui.btn(l, diveHref(id), S[l].cta)}</div><p class="cta-s">${esc(S[l].ctaSub)}</p>`;
const heroOf2 = (o) => ui.hero({ lang: o.lang, crumbs: o.crumbs, alt: o.alt, kind: o.kind, h1: esc(o.h1), lead: o.lead, cta: o.cta })
  .replace('class="hero"', 'class="hero has-photo"').replace('<div class="hero-bg" aria-hidden="true"></div>', `<img class="hero-photo" src="${o.img}" width="1000" height="750" alt="${esc(o.imgAlt)}" fetchpriority="high" decoding="async">`);
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const band = (l, img, id) => ui.band({ lang: l, href: diveHref(id), title: S[l].bandT, text: S[l].ctaSub, bg: img }).replace(/>(Khám phá 3D|Explore in 3D|Explore 3D)</, `>${S[l].cta}<`);

let n = 0, big = 0; const urls = [];
const pages = (l) => [...zones.map((z) => zonePage(z, l)), ...feat.map((s) => speciesPage(s, l))];
for (const l of ["vi", "en"]) {
  const t = S[l], o2 = l === "vi" ? "en" : "vi", list = pages(l), listO = pages(o2);
  list.forEach((P, i) => {
    const img = heroOf(P.zone), crumbs = [["Night Play", l === "vi" ? "/" : "/en/"], [t.home, hubUrl(l)], [P.name, pUrl(l, P.slug)]];
    const hero = heroOf2({ lang: l, crumbs, alt: pUrl(o2, P.slug), kind: P.kind, h1: P.name, lead: P.lead, cta: cta(l, P.dive), img, imgAlt: `${P.name}: ${l === "vi" ? "cảnh lặn 3D trong Khám Phá Đại Dương" : "3D dive scene in Explore the Ocean"}` });
    const rest = list.filter((x) => x.slug !== P.slug && (P.species ? x.zone === P.zone || !x.species : !x.species)).slice(0, 8).map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }));
    const body = [ui.sect(P.name, P.paras.map((p) => ui.textCard("tag", p)).join("")), ui.sect(t.data, ui.stats(P.stats)), P.facts.length ? ui.sect(t.facts, ui.factCards(P.facts)) : "", P.extraSect,
      P.model ? ui.sect(t.modelH, ui.textCard("tag", P.model)) : "", ui.sect(t.legend, ui.textCard("chart", t.legendT))].join("");
    const srcs = P.sources.map(srcLine); if (P.model) srcs.push(P.model);
    const main = `<div class="wrap seo-body">${body}</div>` + band(l, img, P.dive) + `<div class="wrap seo-body">${ui.sect(t.more, ui.cards(rest))}${ui.sources(l, srcs)}<p class="upd">${esc(t.upd)}: ${day}</p></div>`;
    big += write(pUrl(l, P.slug), shell({ lang: l, path: pUrl(l, P.slug), alt: pUrl(o2, P.slug), title: P.title, desc: P.desc, img, og: ogOf(P.zone), hero, main, crumbs, cites: P.sources, sci: P.sci, species: P.species }));
    n++; urls.push([pUrl("vi", P.slug), pUrl("en", P.slug), P.species ? "0.6" : "0.7", l]);
  });
}
{ // trang chỉ mục tiếng Anh /en/dai-duong/ (bản vi của ứng dụng là /dai-duong/)
  const l = "en", t = S.en, list = pages("en"), img = "/dai-duong/img/hero-sang.webp", crumbs = [["Night Play", "/en/"], [t.home, "/en/dai-duong/"]];
  const hero = heroOf2({ lang: l, crumbs, alt: "/dai-duong/", kind: "3D · Free", h1: t.home, lead: `Dive in 3D from the surface to the floor of the Mariana Trench, through five ocean zones, and meet ${allSp.length} real sea animals with sourced facts.`, cta: cta(l), img, imgAlt: "Whale, turtle and clownfish in Explore the Ocean" });
  const sec = (arr, h) => ui.sect(h, ui.cards(arr.map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }))));
  const main = `<div class="wrap seo-body">${sec(list.filter((x) => !x.species), t.zones)}${sec(list.filter((x) => x.species), t.species_)}${ui.sect(t.legend, ui.textCard("chart", t.legendT))}</div>` + band(l, img);
  big += write("en/dai-duong", shell({ lang: l, path: "/en/dai-duong/", alt: "/dai-duong/", title: t.hubT, desc: `Explore the Ocean: a free 3D dive from the surface to the Mariana Trench, five ocean zones and ${allSp.length} animals with sizes, depths, IUCN status and sources.`, img, og: SITE + "/dai-duong/img/og.png",
    hero, main, crumbs, cites: zones[0].sources })); n++;
}
const hr = (a, b, c) => `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${a}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${b}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${a}"/>\n    <priority>${c}</priority>\n`;
const entry = (loc, a, b, c) => `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${hr(a, b, c)}  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
sm += entry("/dai-duong/", "/dai-duong/", "/en/dai-duong/", "0.8") + entry("/en/dai-duong/", "/dai-duong/", "/en/dai-duong/", "0.6");
for (const [a, b, c, l] of urls) sm += entry(l === "vi" ? a : b, a, b, c);
fs.writeFileSync(path.join(D, "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Đại Dương: ${n} trang (${zones.length} vùng + ${feat.length} loài) x vi/en + chỉ mục en, TB ${(big / n / 1024).toFixed(1)}KB, ${urls.length + 2} URL trong sitemap`);
