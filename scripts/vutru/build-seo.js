/* Sinh trang tĩnh SEO/GEO cho /vu-tru/: 17 thiên thể + 207 quốc gia, vi (landing/vu-tru/...) và en (landing/en/vu-tru/...), trang chỉ mục, sitemap landing/vu-tru/sitemap.xml.
   Chạy: node scripts/vutru/build-seo.js   (nội dung lấy từ landing/vu-tru/data/bodies.json, countries*.json; không bịa số, thiếu thì bỏ) */
"use strict";
const fs = require("fs"), path = require("path");
const { SITE, esc, num, L, CONT, vnMap } = require("./build-seo-lib.js");
const { shell, cta, rows, OG_FALLBACK } = require("./build-seo-tpl.js");
const root = path.join(__dirname, "..", "..", "landing");
const D = path.join(root, "vu-tru", "data");
const J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const bodies = J("bodies.json"), cdata = J("countries.json"), ctext = { vi: J("countries-vi.json").text, en: J("countries-en.json").text };
const cityVi = J("i18n/city-vi.json"), vnTopo = J("geo/c/VNM.json"), vnIsl = J("geo/vn-islands.json");
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const byId = Object.fromEntries(bodies.bodies.map((b) => [b.id, b]));
const IMG = { "mat-trang": "moon", "trai-dat": "earth", "sao-hoa": "mars", "sao-moc": "jupiter", "sao-tho": "saturn", "sao-thuy": "mercury", "sao-hai-vuong": "neptune", "sao-thien-vuong": "uranus" };
const MOI_OG = fs.existsSync(path.join(root, "moi", "img", "og-kham-pha-vu-tru.png")) ? SITE + "/moi/img/og-kham-pha-vu-tru.png" : null;
const OG = MOI_OG || (fs.existsSync(path.join(root, "vu-tru", "img", "og-tam.png")) ? SITE + "/vu-tru/img/og-tam.png" : OG_FALLBACK);
const pre = (lang) => (lang === "vi" ? "" : "/en");
const bUrl = (lang, id) => `${pre(lang)}/vu-tru/${id}/`;
const cUrl = (lang, id) => `${pre(lang)}/vu-tru/quoc-gia/${id.toLowerCase()}/`;
const T = (o, lang) => (o && (o[lang] || o.vi)) || "";
const urls = [];   // {vi, en, pri}
const write = (rel, html) => { const f = path.join(root, rel, "index.html"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); return html.length; };
const clip = (s, n) => { s = String(s).replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(" "), c.lastIndexOf(","))).replace(/[,;:.\s]+$/, "") + "…"; };
const list = (a) => (a && a.length ? `<ul class="facts">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
const bodyNav = (lang) => `<nav class="all" aria-label="${esc(L[lang].all)}"><h2>${esc(L[lang].all)}</h2><p>${bodies.bodies.map((b) => `<a href="${bUrl(lang, b.id)}">${esc(T(b.name, lang))}</a>`).join("")}</p></nav>`;
const sources = (lang, items, extra) => `<section class="src"><h2>${esc(L[lang].sources)}</h2><ul>${items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>${extra || ""}</section>`;

function bodyPage(b, lang) {
  const l = L[lang], u = l.units, n = b.num, name = T(b.name, lang), kind = T(b.kind, lang);
  const dRef = n.distRef && byId[n.distRef];
  const temp = n.tMean != null ? num(n.tMean, lang) + " °C" : "";
  const r = [
    [l.kind, kind],
    n.dist != null ? [dRef && dRef.id !== "mat-troi" ? l.distP + T(dRef.name, lang) : l.dist, num(n.dist, lang) + " " + u.km] : null,
    n.diaKm != null ? [l.dia, num(n.diaKm, lang) + " " + u.km + (n.diaEarth != null ? " (" + num(n.diaEarth, lang, 3) + " " + u.e + ")" : "")] : null,
    n.massEarth != null ? [l.mass, num(n.massEarth, lang, n.massEarth < 1 ? 4 : 1) + " " + u.e] : null,
    n.g != null ? [l.g, num(n.g, lang, 2) + " " + u.m] : null,
    n.dayH != null ? [l.day, num(n.dayH, lang, 1) + " " + u.h] : null,
    n.yearD != null ? [l.year, num(n.yearD, lang, 1) + " " + u.d] : null,
    temp ? [l.temp, temp] : null,
    n.tMin != null ? [l.tmin, num(n.tMin, lang) + " °C"] : null,
    n.tMax != null ? [l.tmax, num(n.tMax, lang) + " °C"] : null,
    n.moons != null && b.group !== "moon" ? [l.moons, n.moons === 0 ? l.none : num(n.moons, lang, 0) + (n.moonsYear ? " (" + n.moonsYear + (n.moonsNote ? ", " + T(n.moonsNote, lang) : "") + ")" : "")] : null,
  ];
  const rel = bodies.bodies.filter((x) => x.id !== b.id && (x.parent === b.id || x.id === b.parent || (b.parent && x.parent === b.parent && x.group === b.group)));
  const missions = (b.missions || []).map((m) => `${m.n} (${m.y})`).join(", ");
  const sum = T(b.summary, lang), spl = sum.split(/(?<=[.!?])\s/)[0];
  const title = lang === "vi" ? `${name} – kích thước, nhiệt độ, sự thật thú vị | Khám Phá Vũ Trụ` : `${name} – size, temperature, fun facts | Explore the Universe`;
  const facts = T(b.facts, lang);
  const main = `<h1>${esc(name)}</h1>
<p class="kind">${esc(kind)}</p>
<p class="lead">${esc(sum)}</p>
${cta(lang, `/vu-tru/#${b.id}`)}
<section><h2>${esc(l.data)}</h2>${rows(r)}</section>
${b.atmo ? `<section><h2>${esc(l.atmo)}</h2><p>${esc(T(b.atmo, lang))}</p></section>` : ""}
${facts && facts.length ? `<section><h2>${esc(l.facts)}</h2>${list(facts)}</section>` : ""}
${b.sky ? `<section><h2>${esc(l.sky)}</h2><p>${esc(T(b.sky, lang))}</p></section>` : ""}
${missions ? `<section><h2>${esc(l.missions)}</h2><p>${esc(missions)}</p></section>` : ""}
${rel.length ? `<section><h2>${esc(l.related)}</h2><p class="chips">${rel.map((x) => `<a href="${bUrl(lang, x.id)}">${esc(T(x.name, lang))}</a>`).join("")}</p></section>` : ""}
${cta(lang, `/vu-tru/#${b.id}`)}`;
  const foot = bodyNav(lang) + sources(lang, bodies.sources, `<p>${esc(l.attrB)}</p>`);
  const img = IMG[b.id] ? SITE + "/vu-tru/img/" + IMG[b.id] + ".webp" : OG;
  const desc = clip(`${spl} ${n.diaKm != null ? l.dia + ": " + num(n.diaKm, lang) + " km." : ""} ${temp ? l.temp + ": " + temp + "." : ""}`, 200);
  const path_ = bUrl(lang, b.id);
  return write(path_, shell({ lang, path: path_, alt: bUrl(lang === "vi" ? "en" : "vi", b.id), title, desc, img, day, main, foot,
    crumbs: [["Play Hub", "/"], [l.home, lang === "vi" ? "/vu-tru/" : "/en/vu-tru/"], [name, path_]],
    about: { "@type": "Thing", name, description: clip(sum, 300), alternateName: T(b.name, lang === "vi" ? "en" : "vi") } }));
}

function cityName(c, lang) { return lang === "vi" ? cityVi[c.n] || c.n : c.n; }
function countryPage(c, lang) {
  const l = L[lang], u = l.units, name = T(c.name, lang), tx = ctext[lang][c.id] || {};
  const cap = c.capital ? T(c.capital, lang) : "";
  const langs = (c.langs || []).map((x) => T(x, lang)).join(", ");
  const cur = (c.currency || []).map((x) => T(x, lang) + (x.code ? " (" + x.code + ")" : "")).join(", ");
  const off = c.official && c.official.n && c.official.n !== name ? c.official.n : "";
  const r = [
    off ? [l.official, off] : null, c.territory ? [l.kind, l.territory] : null,
    cap ? [l.cap, cap] : null, [l.cont, l.cs[CONT.indexOf(c.continent)] || ""],
    c.pop != null ? [l.pop, num(c.pop, lang, 0) + (c.popYear ? " (" + c.popYear + ")" : "")] : null,
    c.area != null ? [l.area, num(c.area, lang, 0) + " " + u.km2] : null,
    c.density != null ? [l.dens, num(c.density, lang, 1) + " " + u.pk] : null,
    langs ? [l.langs, langs] : null, cur ? [l.cur, cur] : null, c.tz && c.tz.length ? [l.tz, c.tz.join(", ")] : null,
    c.call && c.call.length ? [l.call, c.call.join(", ")] : null, c.tld ? [l.tld, c.tld] : null,
    c.gdp ? [l.gdp, num(c.gdp.v, lang, 0) + " " + "USD" + " (" + c.gdp.y + (c.gdp.est ? ", " + l.est.replace(/[()]/g, "") : "") + ")"] : null,
  ];
  const cities = (c.cities || []).map((x) => cityName(x, lang) + (x.pop ? " (" + num(x.pop, lang, 0) + ")" : "")).join("; ");
  const vn = c.id === "VNM";
  const title = lang === "vi" ? `${name} – dân số, thủ đô, diện tích, sự thật thú vị | Khám Phá Vũ Trụ` : `${name} – population, capital, area, fun facts | Explore the Universe`;
  const href = `/vu-tru/#country-${c.id}`;
  const main = `<h1>${c.flag && c.flag.emoji ? `<span class="flag" aria-hidden="true">${c.flag.emoji}</span> ` : ""}${esc(name)}</h1>
${tx.summary ? `<p class="lead">${esc(tx.summary)}</p>` : ""}
${cta(lang, href)}
<section><h2>${esc(l.data)}</h2>${rows(r)}</section>
${vn ? `<section><h2>${esc(l.map)}</h2>${vnMap(lang, vnTopo, vnIsl)}<p class="note">${esc(l.mapNote)}</p></section>` : ""}
${tx.facts && tx.facts.length ? `<section><h2>${esc(l.facts)}</h2>${list(tx.facts)}</section>` : ""}
${cities ? `<section><h2>${esc(l.cities)}</h2><p>${esc(cities)}</p></section>` : ""}
${c.greeting ? `<section><h2>${esc(l.hello)}</h2><p>${esc(c.greeting.t)}</p></section>` : ""}
<p class="note">${esc(l.cap2)}</p>
${cta(lang, href)}`;
  const wiki = tx.wiki ? `<p><a href="${esc(tx.wiki)}" rel="noopener nofollow">${esc(l.wiki)}</a></p>` : "";
  const foot = `<nav class="all"><p><a href="${cUrl(lang, "x").replace(/x\/$/, "")}">${esc(l.allC)}</a><a href="${bUrl(lang, "trai-dat")}">${esc(T(byId["trai-dat"].name, lang))}</a></p></nav>` + sources(lang, ["Wikipedia (CC BY-SA 4.0)", "Wikidata (CC0)", "Natural Earth (public domain)"], `<p>${esc(l.attrC)}</p>${wiki}`);
  const desc = clip(`${name}: ${cap ? l.cap.toLowerCase() + " " + cap + ", " : ""}${c.pop != null ? l.pop.toLowerCase() + " " + num(c.pop, lang, 0) + ", " : ""}${c.area != null ? l.area.toLowerCase() + " " + num(c.area, lang, 0) + " km². " : ""}${tx.summary ? tx.summary.split(/(?<=[.!?])\s/)[0] : ""}`, 200);
  const path_ = cUrl(lang, c.id);
  return write(path_, shell({ lang, path: path_, alt: cUrl(lang === "vi" ? "en" : "vi", c.id), title, desc, img: OG, day, main, foot,
    crumbs: [["Play Hub", "/"], [l.home, lang === "vi" ? "/vu-tru/" : "/en/vu-tru/"], [l.allC, cUrl(lang, "x").replace(/x\/$/, "")], [name, path_]],
    about: { "@type": c.territory ? "AdministrativeArea" : "Country", name, sameAs: c.qid ? ["https://www.wikidata.org/wiki/" + c.qid].concat(tx.wiki ? [tx.wiki] : []) : undefined } }));
}

function hubs(lang) {
  const l = L[lang], list_ = cdata.countries.slice().sort((a, b) => T(a.name, lang).localeCompare(T(b.name, lang), lang));
  const sec = CONT.map((k, i) => { const cs = list_.filter((c) => c.continent === k); return `<section><h2>${esc(l.cs[i])} (${cs.length})</h2><p class="chips">${cs.map((c) => `<a href="${cUrl(lang, c.id)}">${esc(T(c.name, lang))}</a>`).join("")}</p></section>`; }).join("\n");
  const base = lang === "vi" ? "/vu-tru/quoc-gia/" : "/en/vu-tru/quoc-gia/", hub = lang === "vi" ? "/vu-tru/" : "/en/vu-tru/";
  const t1 = lang === "vi" ? "207 quốc gia và vùng lãnh thổ: dân số, thủ đô, diện tích | Khám Phá Vũ Trụ" : "207 countries and territories: population, capital, area | Explore the Universe";
  const d1 = lang === "vi" ? "Danh sách 207 quốc gia và vùng lãnh thổ trên Trái Đất theo châu lục, kèm dân số, thủ đô, diện tích và bản đồ. Khám phá địa cầu 3D miễn phí." : "207 countries and territories by continent with population, capital, area and maps. Explore the 3D globe for free.";
  const foot = bodyNav(lang) + sources(lang, ["Wikipedia (CC BY-SA 4.0)", "Wikidata (CC0)", "Natural Earth (public domain)"], `<p>${esc(l.attrC)}</p>`);
  write(base, shell({ lang, path: base, alt: lang === "vi" ? "/en/vu-tru/quoc-gia/" : "/vu-tru/quoc-gia/", title: t1, desc: d1, img: OG, day, foot,
    main: `<h1>${esc(l.allC)}</h1><p class="lead">${esc(d1)}</p>${cta(lang, "/vu-tru/#earth")}${sec}`,
    crumbs: [["Play Hub", "/"], [l.home, hub], [l.allC, base]], about: { "@type": "ItemList", name: l.allC, numberOfItems: list_.length } }));
  /* trang chủ en (vi là chính app /vu-tru/) */
  if (lang === "en") {
    const dd = "Fly through the 3D Solar System, land on Mars, walk the Moon and spin the Earth to 207 countries with 360 street photos. Free, in your browser.";
    const bl = bodies.bodies.map((b) => `<li><a href="${bUrl("en", b.id)}">${esc(T(b.name, "en"))}</a> – ${esc(T(b.kind, "en"))}</li>`).join("");
    write(hub, shell({ lang, path: hub, alt: "/vu-tru/", title: "Explore the Universe – 3D Solar System, planets and 207 countries | Play Hub", desc: dd, img: OG, day, foot: sources(lang, bodies.sources, `<p>${esc(l.attrB)}</p>`),
      main: `<h1>${esc(l.home)}</h1><p class="lead">${esc(dd)}</p>${cta("en", "/vu-tru/")}<section><h2>${esc(l.all)}</h2><ul class="facts">${bl}</ul></section><section><h2>${esc(l.allC)}</h2><p><a href="${base}">${esc(l.allC)}</a></p></section>`,
      crumbs: [["Play Hub", "/"], [l.home, hub]], about: { "@type": "SoftwareApplication", name: "Explore the Universe" } }));
  }
}

let n = 0, big = 0, mx = 0;
const track = (sz) => { n++; big += sz; mx = Math.max(mx, sz); };
for (const lang of ["vi", "en"]) {
  for (const b of bodies.bodies) track(bodyPage(b, lang));
  for (const c of cdata.countries) track(countryPage(c, lang));
  hubs(lang);
}
const pair = (vi, en, pri) => `  <url>\n    <loc>${SITE}${vi}</loc>\n    <lastmod>${day}</lastmod>\n    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${vi}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${vi}"/>\n    <priority>${pri}</priority>\n  </url>\n`;
const one = (en, vi, pri) => `  <url>\n    <loc>${SITE}${en}</loc>\n    <lastmod>${day}</lastmod>\n    <xhtml:link rel="alternate" hreflang="vi" href="${SITE}${vi}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${vi}"/>\n    <priority>${pri}</priority>\n  </url>\n`;
let sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` + pair("/vu-tru/", "/en/vu-tru/", "0.8") + one("/en/vu-tru/", "/vu-tru/", "0.6") + pair("/vu-tru/quoc-gia/", "/en/vu-tru/quoc-gia/", "0.6") + one("/en/vu-tru/quoc-gia/", "/vu-tru/quoc-gia/", "0.5");
for (const b of bodies.bodies) sm += pair(bUrl("vi", b.id), bUrl("en", b.id), "0.7") + one(bUrl("en", b.id), bUrl("vi", b.id), "0.6");
for (const c of cdata.countries) sm += pair(cUrl("vi", c.id), cUrl("en", c.id), "0.5") + one(cUrl("en", c.id), cUrl("vi", c.id), "0.4");
fs.writeFileSync(path.join(root, "vu-tru", "sitemap.xml"), sm + "</urlset>\n");
console.log(`SEO Vũ Trụ: ${n} trang + 3 chỉ mục, lớn nhất ${(mx / 1024).toFixed(1)}KB, trung bình ${(big / n / 1024).toFixed(1)}KB, OG=${OG.replace(SITE, "")}`);
