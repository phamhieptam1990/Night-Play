/* Sinh trang tĩnh SEO/GEO cho Khám Phá Lòng Đất: 4 tầng + 7 điểm gặp + loài nổi bật (có mô hình 3D, kỷ lục, hoá thạch, loài VN nguy cấp) x (vi + en) + trang chỉ mục en (/en/long-dat/) + landing/long-dat/sitemap.xml.
   Chạy: node scripts/longdat/build-seo.js   (mọi số liệu/mô tả từ landing/long-dat/data/{species,zones,models,sounds}.json; nhãn ở seo-text.js)
   Khung/CSS mượn của trang SEO Vũ Trụ (scripts/vutru/build-seo-ui.js) + landing/long-dat/css/ld-seo.css. Sau khi đổi nav-data.json: chạy build-footer.js + build-nav-shell.js trước. */
"use strict";
const fs = require("fs"), path = require("path");
const ui = require("../vutru/build-seo-ui.js");
const { SITE, esc } = require("../vutru/build-seo-lib.js");
const NAVSHELL = require("../build-nav-shell");
const X = require("./seo-text.js"), S = X.S;
const ROOT = path.join(__dirname, "..", "..", "landing"), D = path.join(ROOT, "long-dat");
const J = (f) => JSON.parse(fs.readFileSync(path.join(D, "data", f), "utf8"));
const zd = J("zones.json"), zones = zd.zones, areas = zd.encounters, allSp = J("species.json").species, spBy = Object.fromEntries(allSp.map((s) => [s.id, s]));
const modelBy = Object.fromEntries(J("models.json").map((m) => [m.file, m])), soundBy = Object.fromEntries(J("sounds.json").map((s) => [s.speciesId, s]));
const eraBy = Object.fromEntries(J("era-models.json").map((m) => [m.key, m]));
// đúng mô hình cảnh 3D dùng (js/ld-cast.js): dơi quả dùng dơi sống loài gần; loài chỉ xem ảnh / không vào cảnh thì không ghi mô hình
const NOT_SHOWN = new Set(["ve-sau-17", "giun-dat-lumbricus", "tiktaalik", "vuon-khong-lo"]);
const sceneModel = (s) => (NOT_SHOWN.has(s.id) ? null : s.id === "doi-qua-hang" ? eraBy.bat1 : s.model && modelBy[s.model]);
const feat = allSp.filter((s) => s.has3d || s.kyLuc || s.extinct || (s.region === "vn" && ["CR", "EN", "VU"].includes(s.iucn))), zoneBy = Object.fromEntries(zones.map((z) => [z.id, z]));
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const T = (o, l) => (o && (o[l] || o.vi)) || "", pre = (l) => (l === "vi" ? "" : "/en");
const pUrl = (l, slug) => `${pre(l)}/long-dat/${slug}/`, hubUrl = (l) => (l === "vi" ? "/long-dat/" : "/en/long-dat/");
const nf = (v, l, d) => new Intl.NumberFormat(l === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: d == null ? 1 : d }).format(v);
const img = (k) => `/long-dat/img/${k}.webp`, hero = (k) => img(X.hero[k] || "hero-sau"), ogOf = (k) => `${SITE}/long-dat/img/${X.og[k] || "og"}.png`;
const range = (d, l) => `${nf(d.min, l, 0)}–${nf(d.max, l, 0)} m`;
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "") + "…");
const srcLine = (s) => `${s.title}, ${s.url}`;
const uniq = (a) => { const m = new Map(); a.forEach((s) => m.set(s.url, s)); return [...m.values()]; };
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const depthText = (s, l) => range(s.depth, l) + (s.depth.est ? ` (${S[l].est})` : "");
const sizeText = (s, l) => nf(s.size.len_m, l, s.size.len_m < 0.1 ? 3 : s.size.len_m < 1 ? 2 : 1) + " m" + (/Ước tính/.test(s.size.note || "") ? ` (${S[l].est})` : "");
const wingText = (s, l) => (s.size.wingspan_m ? nf(s.size.wingspan_m, l, 2) + " m" : null);
const mil = (v, l) => `${nf(v, l, 1)} ${S[l].ma}`, yrs = (v, l) => `${nf(v * 1e6, l, 0)} ${l === "vi" ? "năm" : "years"}`, one = (v, l) => (v >= 1 ? mil(v, l) : yrs(v, l));
function eraText(ma, l) { const a = ma.from, b = ma.to, ago = ` ${S[l].ago}`;
  if (a === b) return one(a, l) + ago;
  if (a >= 1 && b >= 1) return `${nf(a, l, 1)}–${nf(b, l, 1)} ${S[l].ma}${ago}`;
  if (a < 1 && b < 1) return `${nf(a * 1e6, l, 0)}–${nf(b * 1e6, l, 0)} ${l === "vi" ? "năm" : "years"}${ago}`;
  return `${one(a, l)} – ${one(b, l)}${ago}`; }
const recText = (s, l) => { const k = s.kyLuc, t = S[l]; if (!k) return ""; const yr = k.year ? `${t.yr} ${k.year}` : l === "vi" ? k.yearNote : (k.yearNote ? "no single year; see the sources" : "");
  const v = l === "en" ? k.en : k.value; return `${t.record}${yr ? ` (${yr})` : ""}: ${v}.` + (k.note && l === "vi" ? ` ${k.note}.` : ""); };
const soundOf = (s) => soundBy[s.id] || (s.group === "doi" ? soundBy["doi-dinh-vi"] : null);
const soundLine = (so, l) => so && `${S[l].soundBy}: "${so.title}" ${S[l].by} ${so.author}, ${S[l].lic} ${so.license}: ${so.sourceUrl}. ${T(so.note, l)}`;
const nestParas = (s, l) => { const n = s.nest; return n ? [`${S[l].rooms} (${T(n.title, l)}): ` + n.rooms.map((r) => `${T(r.name, l)} (${nf(r.depth, l)} m)`).join(", ") + "."] : []; };

function zonePage(z, l) {
  const t = S[l], zs = allSp.filter((s) => s.zone === z.id), name = T(z.name, l), dr = range(z.depth, l) + (z.estimate ? ` (${t.est})` : "");
  const intro = l === "vi" ? `${name} nằm ở độ sâu ${dr} dưới mặt đất. ${T(z.desc, l)}. ${t.zIntro} ${zs.length} loài ghi trong dữ liệu.` : `${name} lies at ${dr} below the ground. ${T(z.desc, l)}. ${t.zIntro} the ${zs.length} animals listed in the data.`;
  const stats = [["dist", t.depth, dr, true], ["temp", t.temp, T(z.temperature, l), true], ["chart", t.humid, T(z.humidity, l), true], ["area", t.light, T(z.light, l), true], ["flag", t.species1, String(zs.length)]];
  const title = l === "vi" ? `${name}: độ sâu ${range(z.depth, l)}, nhiệt độ, ánh sáng, loài sống ở đây` : `${name}: depth ${range(z.depth, l)}, temperature, light and the animals that live here`;
  const links = zs.filter((s) => feat.includes(s)).map((s) => ({ href: pUrl(l, s.id), name: T(s.name, l), sub: `${s.sci} · ${depthText(s, l)}` }));
  const plain = zs.filter((s) => !feat.includes(s)).map((s) => `${T(s.name, l)} · ${s.sci} · ${depthText(s, l)}`);
  const amb = soundBy["nen-" + z.id], extra = amb ? [soundLine(amb, l)] : [];
  return { slug: z.id, key: z.id, name, kind: `${t.zoneKind} · ${range(z.depth, l)}`, title, desc: clip(intro, 158), lead: T(z.desc, l) + ".", paras: [intro], stats, facts: [], model: extra.join(" "),
    extraSect: (links.length ? ui.sect(t.species, ui.cards(links)) : "") + (plain.length ? ui.sect(t.otherSp, ui.factCards(plain)) : ""), sources: uniq(z.sources), sci: null, dive: z.id, soundH: true };
}
function areaPage(k, l) {
  const t = S[l], name = T(k.name, l), sps = k.species.map((i) => spBy[i]), d = k.dims, names = sps.map((s) => T(s.name, l)).join(", ");
  const intro = `${name}: ${T(k.desc, l)} ${t.areaIntro} ${sps.length} ${t.areaWord}: ${names}.`;
  const links = sps.filter((s) => feat.includes(s)).map((s) => ({ href: pUrl(l, s.id), name: T(s.name, l), sub: `${s.sci} · ${T(zoneBy[s.zone].name, l)}` }));
  const plain = sps.filter((s) => !feat.includes(s)).map((s) => `${T(s.name, l)} · ${s.sci}`);
  const stats = [["globe", t.layer, T(zoneBy[k.zone].name, l), true], d && d.height_m ? ["dist", t.dimH, nf(d.height_m, l) + " m"] : null, d && d.width_m ? ["dist", t.dimW, nf(d.width_m, l) + " m"] : null,
    d && d.length_km ? ["dist", t.dimL, nf(d.length_km, l) + " km"] : null, d && d.year ? ["clock", t.dimY, String(d.year)] : null, ["flag", t.species1, String(sps.length)]];
  const title = l === "vi" ? `${name}: gặp loài nào trong Khám Phá Lòng Đất` : `${name}: animals in Explore the Underground`;
  const nests = sps.flatMap((s) => nestParas(s, l)), model = (d && d.note && l === "vi" ? d.note + "." : "");
  return { slug: k.id, key: k.id === "to-kien" ? "to" : k.zone, name, kind: `${t.areaKind} · ${sps.length} ${t.spWord}`, title, desc: clip(intro, 158), lead: T(k.desc, l), paras: [intro, ...nests, model].filter(Boolean), stats, facts: [], model: "",
    extraSect: (links.length ? ui.sect(t.areaSp, ui.cards(links)) : "") + (plain.length ? ui.sect(t.otherSp, ui.factCards(plain)) : ""), sources: uniq([...(k.sources || []), ...sps.flatMap((s) => s.sources || []), ...sps.flatMap((s) => (s.nest ? s.nest.sources || [] : []))]), sci: null, dive: k.id, area: true };
}
function speciesPage(s, l) {
  const t = S[l], z = zoneBy[s.zone], name = T(s.name, l), M = sceneModel(s), wing = wingText(s, l), ex = s.extinct, era = s.era;
  const exV = ex ? (l === "vi" ? ` Đã tuyệt chủng; sống khoảng ${eraText(era.ma, l)} (${T(era.period, l)}).` : ` Extinct; lived about ${eraText(era.ma, l)} (${T(era.period, l)}).`) : "";
  const para1 = l === "vi" ? `${name} (${s.sci}) sống ở ${lc(T(s.habitat, l))}, ở độ sâu ${depthText(s, l)}, thuộc tầng ${lc(T(z.name, l))}. Thức ăn: ${lc(T(s.diet, l))}. Dài khoảng ${sizeText(s, l)}${wing ? `, sải cánh khoảng ${wing}` : ""}.${exV}`
    : `${name} (${s.sci}) lives in ${lc(T(s.habitat, l))}, at a depth of ${depthText(s, l)}, in the ${T(z.name, l).toLowerCase()}. Diet: ${lc(T(s.diet, l))}. Body length about ${sizeText(s, l)}${wing ? `, wingspan about ${wing}` : ""}.${exV}`;
  const stats = [["dist", t.depth, depthText(s, l)], ["dia", t.size, sizeText(s, l)], wing ? ["dia", t.wing, wing] : null, ex ? ["clock", t.when, eraText(era.ma, l), true] : null, ex ? ["flag", t.era, T(era.period, l)] : null,
    ["flag", ex ? t.status : t.iucn, ex ? t.extinct : X.iucn[l][s.iucn] || s.iucn], ["globe", t.layer, T(z.name, l)], ex ? null : ["clock", t.active, X.active[l][s.active] || s.active], ["pin", t.region, s.park ? `${X.region[l][s.region]} · ${s.park}` : X.region[l][s.region]]];
  const title = l === "vi" ? `${name} (${s.sci}): ${ex ? "niên đại, kích thước, hoá thạch" : "độ sâu, kích thước, nơi sống"}` : `${name} (${s.sci}): ${ex ? "age, size and fossil facts" : "depth, size and habitat"}`;
  const fx = s.facts[l] || s.facts.vi, extra = [recText(s, l), ...nestParas(s, l)].filter(Boolean);
  const so = soundOf(s), lines = [];
  if (M) { const note = s.id === "doi-qua-hang" ? M.note : s.modelNote, nt = note ? T(note, l) : ""; lines.push(`${note ? t.illus + ". " : ""}${l === "vi" ? "Mô hình 3D" : "3D model"} "${M.title}" ${t.by} ${M.author}, ${t.lic} ${M.license}: ${M.url}${nt ? ". " + nt : ""}`); }
  if (so) lines.push(soundLine(so, l));
  return { slug: s.id, key: s.zone, name, kind: `${s.sci} · ${T(z.name, l)}`, title, desc: clip(`${para1} ${fx[0] || ""}`, 158), lead: fx[0] || "", paras: [para1, ...extra], stats, facts: fx, extraSect: "",
    sources: uniq([...(s.sources || []), ...(s.kyLuc ? s.kyLuc.sources || [] : []), ...(s.nest ? s.nest.sources || [] : [])]), model: lines.join("\n"), sci: s.sci, dive: s.id, species: s };
}

const INIT = '<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>';
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/long-dat/css/ld-seo.css", "/vu-tru/css/vt-seo-app.css", "/shared-nav/np-footer.css"];
const FOOT = {};
for (const lg of ["vi", "en"]) { const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"); FOOT[lg] = (h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/) || [""])[0]; }

function shell(o) {
  const l = o.lang, o2 = l === "vi" ? "en" : "vi", url = SITE + o.path, ic = esc(o.desc), og = o.og;
  const ld = [{ "@type": "Article", "@id": url + "#article", headline: o.title, description: o.desc, inLanguage: l, url, image: [og], datePublished: "2026-12-24", dateModified: day,
      author: { "@type": "Organization", name: "Night Play" }, publisher: { "@type": "Organization", name: "Night Play", url: SITE + "/" }, mainEntityOfPage: url,
      about: o.sci ? { "@type": "Taxon", name: o.sci, taxonRank: o.species ? "species" : undefined } : { "@type": "Thing", name: l === "vi" ? "Lòng đất, hang động và hoá thạch" : "Underground, caves and fossils" },
      citation: o.cites.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = `<link rel="alternate" hreflang="${l}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (l === "vi" ? o.path : o.alt)}">\n`;
  return `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="color-scheme" content="dark light">\n<meta name="theme-color" content="#1a110a">
<meta name="robots" content="index, follow, max-image-preview:large">\n<title>${esc(o.title.length > 62 ? o.title : o.title + " | Night Play")}</title>\n<meta name="description" content="${ic}">\n<link rel="canonical" href="${url}">\n${alts}<meta property="og:type" content="article">
<meta property="og:site_name" content="Night Play">\n<meta property="og:locale" content="${l === "vi" ? "vi_VN" : "en_US"}">\n<meta property="og:title" content="${esc(o.title)}">\n<meta property="og:description" content="${ic}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(o.title)}">\n<meta name="twitter:description" content="${ic}">\n<meta name="twitter:image" content="${og}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">\n${INIT}\n<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="${o.img}" as="image" type="image/webp" fetchpriority="high">
${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}\n<script type="application/ld+json">${ldS}</script>\n${NAVSHELL.shellHead("longdat")}\n</head>\n<body class="seo" data-lang="${l}">\n${NAVSHELL.shellBody(l, "longdat")}
<a class="skip" href="#main">${esc(ui.U[l].skip)}</a>\n${ui.sprite()}\n<main id="main">\n${o.hero}\n${o.main}\n</main>\n${FOOT[l]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>\n<script src="/shared/site.js" defer></script>\n<script src="/vu-tru/seo/vt-seo.js" defer></script>\n<script src="/shared-nav/np-footer.js" defer></script>\n</body>\n</html>\n`;
}
const diveHref = (id) => "/long-dat/" + (id ? "#" + id : "");
const cta = (l, id) => `<div class="cta">${ui.btn(l, diveHref(id), S[l].cta)}</div><p class="cta-s">${esc(S[l].ctaSub)}</p>`;
const heroOf2 = (o) => ui.hero({ lang: o.lang, crumbs: o.crumbs, alt: o.alt, kind: o.kind, h1: esc(o.h1), lead: o.lead, cta: o.cta })
  .replace('class="hero"', 'class="hero has-photo"').replace('<div class="hero-bg" aria-hidden="true"></div>', `<img class="hero-photo" src="${o.img}" width="1000" height="750" alt="${esc(o.imgAlt)}" fetchpriority="high" decoding="async">`);
const write = (rel, html) => { const f = path.join(ROOT, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const band = (l, im, id) => ui.band({ lang: l, href: diveHref(id), title: S[l].bandT, text: S[l].ctaSub, bg: im }).replace(/>(Khám phá 3D|Explore in 3D|Explore 3D)</, `>${S[l].cta}<`);

let n = 0, big = 0; const urls = [];
const pages = (l) => [...zones.map((z) => zonePage(z, l)), ...areas.map((k) => areaPage(k, l)), ...feat.map((s) => speciesPage(s, l))];
for (const l of ["vi", "en"]) {
  const t = S[l], o2 = l === "vi" ? "en" : "vi", list = pages(l);
  list.forEach((P) => {
    const im = hero(P.key), crumbs = [["Night Play", l === "vi" ? "/" : "/en/"], [t.home, hubUrl(l)], [P.name, pUrl(l, P.slug)]];
    const h = heroOf2({ lang: l, crumbs, alt: pUrl(o2, P.slug), kind: P.kind, h1: P.name, lead: P.lead, cta: cta(l, P.dive), img: im, imgAlt: `${P.name}: ${l === "vi" ? "cảnh lòng đất 3D trong Khám Phá Lòng Đất" : "3D underground scene in Explore the Underground"}` });
    const rest = list.filter((x) => x.slug !== P.slug && (P.species ? (x.species && x.key === P.key) || (!x.species && !x.area) : P.area ? x.area : !x.species && !x.area)).slice(0, 8).map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }));
    const mdl = P.model ? P.model.split("\n") : [];
    const body = [ui.sect(P.name, P.paras.map((p) => ui.textCard("tag", p)).join("")), ui.sect(t.data, ui.stats(P.stats)), P.facts.length ? ui.sect(t.facts, ui.factCards(P.facts)) : "", P.extraSect,
      mdl.length ? ui.sect(P.soundH ? t.soundH : t.modelH, mdl.map((m) => ui.textCard("tag", m)).join("")) : "", ui.sect(t.legend, ui.textCard("chart", t.legendT))].join("");
    const srcs = P.sources.map(srcLine).concat(mdl);
    const main = `<div class="wrap seo-body">${body}</div>` + band(l, im, P.dive) + `<div class="wrap seo-body">${ui.sect(t.more, ui.cards(rest))}${ui.sources(l, srcs)}<p class="upd">${esc(t.upd)}: ${day}</p></div>`;
    big += write(pUrl(l, P.slug), shell({ lang: l, path: pUrl(l, P.slug), alt: pUrl(o2, P.slug), title: P.title, desc: P.desc, img: im, og: ogOf(P.key), hero: h, main, crumbs, cites: P.sources, sci: P.sci, species: P.species }));
    n++; urls.push([pUrl("vi", P.slug), pUrl("en", P.slug), P.species ? "0.6" : "0.7", l]);
  });
}
{ // trang chỉ mục tiếng Anh /en/long-dat/ (bản vi của ứng dụng là /long-dat/)
  const l = "en", t = S.en, list = pages("en"), im = img("hero-sau"), crumbs = [["Night Play", "/en/"], [t.home, "/en/long-dat/"]];
  const nVn = allSp.filter((x) => x.region === "vn").length, nFo = allSp.filter((x) => x.extinct).length;
  const h = heroOf2({ lang: l, crumbs, alt: "/long-dat/", kind: "3D · Free", h1: t.home, lead: `Dig in 3D from the topsoil down to deep caves, then travel back in time along the fossil column. Meet ${allSp.length} real animals, ${nVn} of them in Vietnam and ${nFo} extinct, with sourced facts.`, cta: cta(l), img: im, imgAlt: "A cave lit by a headlamp in Explore the Underground" });
  const sec = (arr, hd) => ui.sect(hd, ui.cards(arr.map((x) => ({ href: pUrl(l, x.slug), name: x.name, sub: x.kind }))));
  const main = `<div class="wrap seo-body">${sec(list.filter((x) => !x.species && !x.area), t.layers)}${sec(list.filter((x) => x.area), t.areas)}${sec(list.filter((x) => x.species), t.species_)}${ui.sect(t.legend, ui.textCard("chart", t.legendT))}</div>` + band(l, im);
  big += write("en/long-dat", shell({ lang: l, path: "/en/long-dat/", alt: "/long-dat/", title: t.hubT, desc: `Explore the Underground: a free 3D dive from the topsoil to deep caves and a fossil column, four layers, seven places, ${allSp.length} animals with sizes, depths, IUCN status, ages and sources.`, img: im, og: SITE + "/long-dat/img/og.png",
    hero: h, main, crumbs, cites: zones[0].sources })); n++;
}
const hr = (a, b, c) => `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${a}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${b}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${a}"/>\n    <priority>${c}</priority>\n`;
const entry = (loc, a, b, c) => `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${day}</lastmod>\n${hr(a, b, c)}  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
sm += entry("/long-dat/", "/long-dat/", "/en/long-dat/", "0.8") + entry("/en/long-dat/", "/long-dat/", "/en/long-dat/", "0.6");
for (const [a, b, c, l] of urls) sm += entry(l === "vi" ? a : b, a, b, c);
fs.writeFileSync(path.join(D, "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Lòng Đất: ${n} trang (${zones.length} tầng + ${areas.length} điểm + ${feat.length} loài) x vi/en + chỉ mục en, TB ${(big / n / 1024).toFixed(1)}KB, ${urls.length + 2} URL trong sitemap`);
