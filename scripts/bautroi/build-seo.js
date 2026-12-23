/* Sinh trang tĩnh SEO/GEO cho Khám Phá Bầu Trời: 5 tầng trời + 6 khu quan sát + loài nổi bật (có mô hình 3D, kỷ lục, hoặc loài Việt Nam nguy cấp) x (vi + en) + trang chỉ mục en (/en/bau-troi/) + landing/bau-troi/sitemap.xml.
   Chạy: node scripts/bautroi/build-seo.js   (mọi số liệu/mô tả từ landing/bau-troi/data/species.json + zones.json, ghi công mô hình từ models/models.json; nhãn ở seo-text.js)
   Khung/CSS mượn của trang SEO Vũ Trụ (scripts/vutru/build-seo-ui.js) + landing/bau-troi/css/bt-seo.css. Sau khi đổi nav-data.json: chạy build-footer.js + build-nav-shell.js trước. */
"use strict";
const fs = require("fs"), path = require("path");
const ui = require("../vutru/build-seo-ui.js");
const { SITE, esc } = require("../vutru/build-seo-lib.js");
const NAVSHELL = require("../build-nav-shell");
const X = require("./seo-text.js"), S = X.S;
const ROOT = path.join(__dirname, "..", "..", "landing"), D = path.join(ROOT, "bau-troi");
const zd = JSON.parse(fs.readFileSync(path.join(D, "data/zones.json"), "utf8")), zones = zd.zones, parks = zd.encounters;
const allSp = JSON.parse(fs.readFileSync(path.join(D, "data/species.json"), "utf8")).species, spBy = Object.fromEntries(allSp.map((s) => [s.id, s]));
const models = JSON.parse(fs.readFileSync(path.join(D, "models/models.json"), "utf8")), modelBy = Object.fromEntries(models.map((m) => [m.file, m]));
const feat = allSp.filter((s) => s.has3d || s.kyLuc || (s.region === "vn" && ["CR", "EN", "VU"].includes(s.iucn))), zoneBy = Object.fromEntries(zones.map((z) => [z.id, z]));
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const T = (o, l) => (o && (o[l] || o.vi)) || "", pre = (l) => (l === "vi" ? "" : "/en");
const pUrl = (l, slug) => `${pre(l)}/bau-troi/${slug}/`, hubUrl = (l) => (l === "vi" ? "/bau-troi/" : "/en/bau-troi/");
const nf = (v, l, d) => new Intl.NumberFormat(l === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: d == null ? 1 : d }).format(v);
const img = (k) => `/bau-troi/img/${k}.webp`, hero = (k) => img(X.hero[k] || "hero-trung"), ogOf = (k) => `${SITE}/bau-troi/img/${X.og[k] || "og"}.png`;
const range = (d, l) => `${nf(d.min, l, 0)}–${nf(d.max, l, 0)} m`;
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "") + "…");
const srcLine = (s) => `${s.title}, ${s.url}`;
const uniq = (a) => { const m = new Map(); a.forEach((s) => m.set(s.url, s)); return [...m.values()]; };
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const sizeText = (s, l) => nf(s.size.len_m, l, s.size.len_m < 0.1 ? 3 : s.size.len_m < 1 ? 2 : 1) + " m";
const wingText = (s, l) => (s.size.wingspan_m ? nf(s.size.wingspan_m, l, s.size.wingspan_m < 1 ? 2 : 2) + " m" : null);
const altText = (s, l) => range(s.altitude, l) + (s.altitude.est ? ` (${S[l].est})` : "");
const pickNote = (n, l) => (n ? (typeof n === "string" ? n : T(n, l)) : "");
const recText = (s, l) => { const k = s.kyLuc, t = S[l]; if (!k) return ""; const yr = k.year ? `${t.yr} ${k.year}` : T(k.yearNote ? { vi: "nguồn không ghi năm", en: "the source gives no year" } : null, l);
  const val = l === "en" ? k.en : k.value; return `${t.record} (${yr}): ${val}.` + (k.note && l === "vi" ? ` ${k.note}.` : "") + (k.disputed ? ` ${t.disputed}.` : ""); };
const migText = (s, l) => (s.migration ? `${S[l].migr}: ${T(s.migration.route, l)}${s.migration.kmNote ? ` (${T(s.migration.kmNote, l)})` : ""}.` : "");
const isIllus = (s) => !!s.modelNote;

function zonePage(z, l) {
  const t = S[l], zs = allSp.filter((s) => s.zone === z.id), name = T(z.name, l);
  const tr = `${nf(z.temperature.minC, l)} đến ${nf(z.temperature.maxC, l)} °C`, trE = `${nf(z.temperature.minC, l)} to ${nf(z.temperature.maxC, l)} °C`;
  const temp = l === "vi" ? tr : trE, press = `${nf(z.pressure.minKpa, l)}–${nf(z.pressure.maxKpa, l)} kPa`;
  const intro = l === "vi" ? `${name} nằm ở độ cao ${range(z.height, l)} so với mặt đất. ${T(z.desc, l)}. ${t.zIntro} ${zs.length} loài ghi trong dữ liệu. Nhiệt độ, áp suất và oxy là ước tính theo khí quyển chuẩn.`
    : `${name} lies at ${range(z.height, l)} above the ground. ${T(z.desc, l)}. ${t.zIntro} the ${zs.length} animals listed in the data. Temperature, pressure and oxygen are estimates from the standard atmosphere.`;
  const stats = [["dist", t.height, range(z.height, l), true], ["temp", t.temp, temp], ["chart", t.press, press], ["area", t.oxy, T(z.oxygen, l), true], ["flag", t.species1, String(zs.length)]];
  const title = l === "vi" ? `${name}: độ cao ${range(z.height, l)}, nhiệt độ, oxy, loài bay ở đây` : `${name}: altitude ${range(z.height, l)}, temperature, oxygen and the animals that fly here`;
  const links = zs.filter((s) => feat.includes(s)).map((s) => ({ href: pUrl(l, s.id), name: T(s.name, l), sub: `${s.sci} · ${range(s.altitude, l)}` }));
  const plain = zs.filter((s) => !feat.includes(s)).map((s) => `${T(s.name, l)} · ${s.sci} · ${range(s.altitude, l)}`);
  return { slug: z.id, key: z.id, name, kind: `${t.layer} · ${range(z.height, l)}`, title, desc: clip(intro, 158), lead: T(z.desc, l) + ".", paras: [intro], stats, facts: [],
    extraSect: (links.length ? ui.sect(t.species, ui.cards(links)) : "") + (plain.length ? ui.sect(t.otherSp, ui.factCards(plain)) : ""), sources: uniq(z.sources), model: null, sci: null, dive: z.id, imgAlt: name };
}
function parkPage(k, l) {
  const t = S[l], name = T(k.name, l), sps = k.species.map((i) => spBy[i]);
  const names = sps.map((s) => T(s.name, l)).join(", ");
  const intro = `${name}: ${T(k.desc, l)} ${t.parkIntro} ${sps.length} ${t.parkWord}: ${names}.`;
  const links = sps.filter((s) => feat.includes(s)).map((s) => ({ href: pUrl(l, s.id), name: T(s.name, l), sub: `${s.sci} · ${T(zoneBy[s.zone].name, l)}` }));
  const plain = sps.filter((s) => !feat.includes(s)).map((s) => `${T(s.name, l)} · ${s.sci}`);
  const title = l === "vi" ? `${name}: các loài trong Khám Phá Bầu Trời` : `${name}: animals in Explore the Sky`;
  const stats = [["globe", t.region, name, true], ["flag", t.species1, String(sps.length)]];
  return { slug: k.id, key: "khu", name, kind: `${l === "vi" ? "Khu quan sát" : "Viewing area"} · ${sps.length} ${l === "vi" ? "loài" : "animals"}`, title, desc: clip(intro, 158), lead: T(k.desc, l), paras: [intro], stats, facts: [],
    extraSect: (links.length ? ui.sect(t.parkSp, ui.cards(links)) : "") + (plain.length ? ui.sect(t.otherSp, ui.factCards(plain)) : ""), sources: uniq([...(k.sources || []), ...sps.flatMap((s) => s.sources || [])]), model: null, sci: null, dive: k.id, imgAlt: name, park: true };
}
function speciesPage(s, l) {
  const t = S[l], z = zoneBy[s.zone], name = T(s.name, l), M = s.model && modelBy[s.model], wing = wingText(s, l);
  const para1 = l === "vi" ? `${name} (${s.sci}) sống ở ${lc(T(s.habitat, l))}, bay ở độ cao ${altText(s, l)}, thuộc ${lc(T(z.name, l))}. Thức ăn: ${lc(T(s.diet, l))}. Dài thân khoảng ${sizeText(s, l)}${wing ? `, sải cánh khoảng ${wing}` : ""}.`
    : `${name} (${s.sci}) lives in ${lc(T(s.habitat, l))}, flies at ${altText(s, l)}, in the ${T(z.name, l).toLowerCase()}. Diet: ${lc(T(s.diet, l))}. Body length about ${sizeText(s, l)}${wing ? `, wingspan about ${wing}` : ""}.`;
  const stats = [["dist", t.height, altText(s, l)], ["dia", t.size, sizeText(s, l)], wing ? ["dia", t.wing, wing] : null, ["flag", t.iucn, X.iucn[l][s.iucn] || s.iucn], ["globe", t.layer, T(z.name, l)], ["clock", t.active, X.active[l][s.active] || s.active],
    ["pin", t.region, s.park ? `${X.region[l][s.region]} · ${s.park}` : X.region[l][s.region]], ["chart", t.flight, X.flight[l][s.flight] || s.flight]];
  const title = l === "vi" ? `${name} (${s.sci}): độ cao bay, sải cánh, nơi sống` : `${name} (${s.sci}): flight altitude, wingspan and habitat`;
  const fx = s.facts[l] || s.facts.vi, extra = [recText(s, l), migText(s, l), s.gliderNote ? T(s.gliderNote, l) + "." : ""].filter(Boolean);
  let model = null;
  if (M) { const nt = s.modelNote ? T(s.modelNote, l) : ""; model = `${s.modelNote ? t.illus + ". " : ""}${l === "vi" ? "Mô hình 3D" : "3D model"} "${M.title}" ${t.by} ${M.author}, ${t.lic} ${M.license}: ${M.sourceUrl}${nt ? ". " + nt : ""}`; }
  return { slug: s.id, key: s.zone, name, kind: `${s.sci} · ${T(z.name, l)}`, title, desc: clip(`${para1} ${fx[0] || ""}`, 158), lead: fx[0] || "", paras: [para1, ...extra], stats, facts: fx, extraSect: "",
    sources: uniq([...(s.sources || []), ...(s.kyLuc ? s.kyLuc.sources || [] : []), ...(s.migration ? s.migration.sources || [] : [])]), model, sci: s.sci, dive: s.id, imgAlt: name, species: s };
}

const INIT = '<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>';
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/bau-troi/css/bt-seo.css", "/vu-tru/css/vt-seo-app.css", "/shared-nav/np-footer.css"];
const FOOT = {};
for (const lg of ["vi", "en"]) { const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"); FOOT[lg] = (h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/) || [""])[0]; }

function shell(o) {
  const l = o.lang, o2 = l === "vi" ? "en" : "vi", url = SITE + o.path, ic = esc(o.desc), og = o.og;
  const ld = [{ "@type": "Article", "@id": url + "#article", headline: o.title, description: o.desc, inLanguage: l, url, image: [og], datePublished: "2026-12-24", dateModified: day,
      author: { "@type": "Organization", name: "Night Play" }, publisher: { "@type": "Organization", name: "Night Play", url: SITE + "/" }, mainEntityOfPage: url,
      about: o.sci ? { "@type": "Taxon", name: o.sci, taxonRank: o.species ? "species" : undefined } : { "@type": "Thing", name: l === "vi" ? "Bầu trời và chim bay" : "The sky and flying animals" },
      citation: o.cites.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = `<link rel="alternate" hreflang="${l}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (l === "vi" ? o.path : o.alt)}">\n`;
  return `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="color-scheme" content="dark light">\n<meta name="theme-color" content="#0b2a52">
<meta name="robots" content="index, follow, max-image-preview:large">\n<title>${esc(o.title.length > 62 ? o.title : o.title + " | Night Play")}</title>\n<meta name="description" content="${ic}">\n<link rel="canonical" href="${url}">\n${alts}<meta property="og:type" content="article">
<meta property="og:site_name" content="Night Play">\n<meta property="og:locale" content="${l === "vi" ? "vi_VN" : "en_US"}">\n<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${ic}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${ic}">\n<meta name="twitter:image" content="${og}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">\n${INIT}\n<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${o.img}" as="image" type="image/webp" fetchpriority="high">
${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}\n<script type="application/ld+json">${ldS}</script>\n${NAVSHELL.shellHead("bautroi")}\n</head>\n<body class="seo" data-lang="${l}">\n${NAVSHELL.shellBody(l, "bautroi")}
<a class="skip" href="#main">${esc(ui.U[l].skip)}</a>\n${ui.sprite()}\n<main id="main">\n${o.hero}\n${o.main}\n</main>\n${FOOT[l]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>\n<script src="/shared/site.js" defer></script>\n<script src="/vu-tru/seo/vt-seo.js" defer></script>\n<script src="/shared-nav/np-footer.js" defer></script>\n</body>\n</html>\n`;
}
const diveHref = (id) => "/bau-troi/" + (id ? "#" + id : "");
const cta = (l, id) => `<div class="cta">${ui.btn(l, diveHref(id), S[l].cta)}</div><p class="cta-s">${esc(S[l].ctaSub)}</p>`;
const heroOf2 = (o) => ui.hero({ lang: o.lang, crumbs: o.crumbs, alt: o.alt, kind: o.kind, h1: esc(o.h1), lead: o.lead, cta: o.cta })
  .replace('class="hero"', 'class="hero has-photo"').replace('<div class="hero-bg" aria-hidden="true"></div>', `<img class="hero-photo" src="${o.img}" width="1000" height="750" alt="${esc(o.imgAlt)}" fetchpriority="high" decoding="async">`);
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const band = (l, im, id) => ui.band({ lang: l, href: diveHref(id), title: S[l].bandT, text: S[l].ctaSub, bg: im }).replace(/>(Khám phá 3D|Explore in 3D|Explore 3D)</, `>${S[l].cta}<`);

let n = 0, big = 0; const urls = [];
const pages = (l) => [...zones.map((z) => zonePage(z, l)), ...parks.map((k) => parkPage(k, l)), ...feat.map((s) => speciesPage(s, l))];
for (const l of ["vi", "en"]) {
  const t = S[l], o2 = l === "vi" ? "en" : "vi", list = pages(l);
  list.forEach((P) => {
    const im = hero(P.key), crumbs = [["Night Play", l === "vi" ? "/" : "/en/"], [t.home, hubUrl(l)], [P.name, pUrl(l, P.slug)]];
    const h = heroOf2({ lang: l, crumbs, alt: pUrl(o2, P.slug), kind: P.kind, h1: P.name, lead: P.lead, cta: cta(l, P.dive), img: im, imgAlt: `${P.name}: ${l === "vi" ? "cảnh bầu trời 3D trong Khám Phá Bầu Trời" : "3D sky scene in Explore the Sky"}` });
    const rest = list.filter((x) => x.slug !== P.slug && (P.species ? (x.species && x.key === P.key) || !x.species && !x.park : P.park ? x.park : !x.species && !x.park)).slice(0, 8).map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }));
    const body = [ui.sect(P.name, P.paras.map((p) => ui.textCard("tag", p)).join("")), ui.sect(t.data, ui.stats(P.stats)), P.facts.length ? ui.sect(t.facts, ui.factCards(P.facts)) : "", P.extraSect,
      P.model ? ui.sect(t.modelH, ui.textCard("tag", P.model)) : "", ui.sect(t.legend, ui.textCard("chart", t.legendT))].join("");
    const srcs = P.sources.map(srcLine); if (P.model) srcs.push(P.model);
    const main = `<div class="wrap seo-body">${body}</div>` + band(l, im, P.dive) + `<div class="wrap seo-body">${ui.sect(t.more, ui.cards(rest))}${ui.sources(l, srcs)}<p class="upd">${esc(t.upd)}: ${day}</p></div>`;
    big += write(pUrl(l, P.slug), shell({ lang: l, path: pUrl(l, P.slug), alt: pUrl(o2, P.slug), title: P.title, desc: P.desc, img: im, og: ogOf(P.key), hero: h, main, crumbs, cites: P.sources, sci: P.sci, species: P.species }));
    n++; urls.push([pUrl("vi", P.slug), pUrl("en", P.slug), P.species ? "0.6" : "0.7", l]);
  });
}
{ // trang chỉ mục tiếng Anh /en/bau-troi/ (bản vi của ứng dụng là /bau-troi/)
  const l = "en", t = S.en, list = pages("en"), im = img("hero-trung"), crumbs = [["Night Play", "/en/"], [t.home, "/en/bau-troi/"]];
  const h = heroOf2({ lang: l, crumbs, alt: "/bau-troi/", kind: "3D · Free", h1: t.home, lead: `Fly in 3D from the grass tips up to 11,300 m through five layers of sky, and meet ${allSp.length} real flying animals with sourced facts and records, ${allSp.filter((x) => x.region === "vn").length} of them in Vietnam.`, cta: cta(l), img: im, imgAlt: "Birds in the sky at 500 m in Explore the Sky" });
  const sec = (arr, hd) => ui.sect(hd, ui.cards(arr.map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }))));
  const main = `<div class="wrap seo-body">${sec(list.filter((x) => !x.species && !x.park), t.layers)}${sec(list.filter((x) => x.park), t.parks)}${sec(list.filter((x) => x.species), t.species_)}${ui.sect(t.legend, ui.textCard("chart", t.legendT))}</div>` + band(l, im);
  big += write("en/bau-troi", shell({ lang: l, path: "/en/bau-troi/", alt: "/bau-troi/", title: t.hubT, desc: `Explore the Sky: a free 3D flight from the grass tips to 11,300 m, five layers of sky, six viewing areas, ${allSp.length} flying animals with sizes, altitudes, IUCN status, records and sources.`, img: im, og: SITE + "/bau-troi/img/og.png",
    hero: h, main, crumbs, cites: zones[0].sources })); n++;
}
const hr = (a, b, c) => `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${a}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${b}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${a}"/>\n    <priority>${c}</priority>\n`;
const entry = (loc, a, b, c) => `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${hr(a, b, c)}  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
sm += entry("/bau-troi/", "/bau-troi/", "/en/bau-troi/", "0.8") + entry("/en/bau-troi/", "/bau-troi/", "/en/bau-troi/", "0.6");
for (const [a, b, c, l] of urls) sm += entry(l === "vi" ? a : b, a, b, c);
fs.writeFileSync(path.join(D, "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Bầu Trời: ${n} trang (${zones.length} tầng + ${parks.length} khu + ${feat.length} loài) x vi/en + chỉ mục en, TB ${(big / n / 1024).toFixed(1)}KB, ${urls.length + 2} URL trong sitemap`);
