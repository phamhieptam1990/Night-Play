/* Trang SEO quốc gia (/vu-tru/quoc-gia/<iso>/), trang chỉ mục 207 nước và trang chủ en của /en/vu-tru/. Giữ nguyên chữ/số liệu/JSON-LD, bố cục hero + thẻ kính. */
"use strict";
const { esc, num, L, CONT, vnMap } = require("./build-seo-lib.js");
const { shell } = require("./build-seo-tpl.js");
const ui = require("./build-seo-ui.js");
const { countryMap } = require("./build-seo-map.js");
const X = require("./build-seo-ctx.js");
const { bodies, cdata, ctext, byId, T, bUrl, cUrl, bImg } = X;
const cityVi = X.J("i18n/city-vi.json"), vnTopo = X.J("geo/c/VNM.json"), vnIsl = X.J("geo/vn-islands.json");
const cityName = (c, lang) => (lang === "vi" ? cityVi[c.n] || c.n : c.n);
const emoji = (c) => (c.flag && c.flag.emoji) || "";
const LRN = (lang) => (lang === "vi" ? ["Tìm hiểu", "/bai-viet/"] : ["Learn", "/en/learn/"]);
const hubUrl = (lang) => (lang === "vi" ? "/vu-tru/" : "/en/vu-tru/");
const base = (lang) => (lang === "vi" ? "/vu-tru/quoc-gia/" : "/en/vu-tru/quoc-gia/");
const earthCard = (lang) => ({ href: bUrl(lang, "trai-dat"), img: bImg("trai-dat", true), name: T(byId["trai-dat"].name, lang), sub: T(byId["trai-dat"].kind, lang) });

function countryPage(c, lang) {
  const l = L[lang], u = l.units, tu = ui.U[lang], name = T(c.name, lang), tx = ctext[lang][c.id] || {};
  const cap = c.capital ? T(c.capital, lang) : "";
  const langs = (c.langs || []).map((x) => T(x, lang)).join(", ");
  const cur = (c.currency || []).map((x) => T(x, lang) + (x.code ? " (" + x.code + ")" : "")).join(", ");
  const off = c.official && c.official.n && c.official.n !== name ? c.official.n : "";
  const r = [
    off ? ["flag", l.official, off, 1] : null, c.territory ? ["tag", l.kind, l.territory] : null,
    cap ? ["cap", l.cap, cap] : null, ["globe", l.cont, l.cs[CONT.indexOf(c.continent)] || ""],
    c.pop != null ? ["pop", l.pop, num(c.pop, lang, 0) + (c.popYear ? " (" + c.popYear + ")" : "")] : null,
    c.area != null ? ["area", l.area, num(c.area, lang, 0) + " " + u.km2] : null,
    c.density != null ? ["dens", l.dens, num(c.density, lang, 1) + " " + u.pk] : null,
    langs ? ["chat", l.langs, langs, langs.length > 38] : null, cur ? ["coin", l.cur, cur, cur.length > 38] : null,
    c.tz && c.tz.length ? ["clock", l.tz, c.tz.join(", "), c.tz.join(", ").length > 30] : null,
    c.call && c.call.length ? ["phone", l.call, c.call.join(", ")] : null, c.tld ? ["at", l.tld, c.tld] : null,
    c.gdp ? ["chart", l.gdp, num(c.gdp.v, lang, 0) + " USD (" + c.gdp.y + (c.gdp.est ? ", " + l.est.replace(/[()]/g, "") : "") + ")", 1] : null,
  ];
  const cities = (c.cities || []).map((x) => ({ n: cityName(x, lang), pop: x.pop ? num(x.pop, lang, 0) : "" }));
  const vn = c.id === "VNM", photo = X.cPhoto(c.id), href = `/vu-tru/#country-${c.id}`, path_ = cUrl(lang, c.id), hub = base(lang);
  const title = lang === "vi" ? `${name} – dân số, thủ đô, diện tích, sự thật thú vị | Khám Phá Vũ Trụ` : `${name} – population, capital, area, fun facts | Explore the Universe`;
  const mapSvg = vn ? vnMap(lang, vnTopo, vnIsl) : countryMap(c.id, l.map + ": " + name);
  const flagBig = emoji(c) ? `<span class="flagbig" aria-hidden="true">${emoji(c)}</span>` : `<span class="flagbig iso" aria-hidden="true">${esc(c.iso2 || c.id)}</span>`;
  const side = photo ? `<div class="glass flagcard">${flagBig}<b>${esc(name)}</b>${cap ? `<span>${esc(l.cap)}: ${esc(cap)}</span>` : ""}</div>`
    : `<div class="glass mapcard">${mapSvg}<span class="mapflag">${flagBig}</span></div>`;
  const hero = ui.hero({ lang, crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hubUrl(lang)], [l.allC, hub], [name, path_]], alt: cUrl(lang === "vi" ? "en" : "vi", c.id),
    kind: l.cs[CONT.indexOf(c.continent)] || "", h1: `${emoji(c) ? `<span class="flag" aria-hidden="true">${emoji(c)}</span> ` : ""}${esc(name)}`, lead: tx.summary || "",
    cta: ui.cta(lang, href, { sec: [hub, l.allC] }), photo, side: photo ? side : side });
  const near = X.nearest(c, 8).map((x) => ({ href: cUrl(lang, x.id), flag: emoji(x), name: T(x.name, lang), sub: x.capital ? T(x.capital, lang) : "" }));
  const mapBlk = mapSvg ? ui.sect(l.map, `<div class="glass mapbox rv">${mapSvg}${vn ? `<p class="note">${esc(l.mapNote)}</p>` : ""}</div>`) : "";
  const m1 = ui.sect(l.data, ui.stats(r))
    + `<div class="cols2">${mapBlk}${tx.facts && tx.facts.length ? ui.sect(l.facts, ui.factCards(tx.facts)) : ""}</div>`
    + (cities.length ? ui.sect(l.cities, `<ul class="cities">${cities.map((x, i) => `<li class="glass cty rv" style="--i:${i % 4}">${ui.ico("pin")}<b>${esc(x.n)}</b>${x.pop ? `<span>${esc(x.pop)}</span>` : ""}</li>`).join("")}</ul>`) : "")
    + (c.greeting ? ui.sect(l.hello, ui.textCard("chat", c.greeting.t)) : "");
  const wiki = tx.wiki ? `<p><a class="lnk" href="${esc(tx.wiki)}" rel="noopener nofollow">${esc(l.wiki)}</a></p>` : "";
  const m2 = (near.length ? ui.sect(tu.near, ui.cards(near, "flags")) : "")
    + ui.sect(l.allC, ui.cards([{ href: hub, flag: "🌍", name: l.allC }, earthCard(lang)]))
    + ui.sources(lang, ["Wikipedia (CC BY-SA 4.0)", "Wikidata (CC0)", "Natural Earth (public domain)"], `<p>${esc(l.attrC)}</p>${wiki}`) + `<p class="upd">${esc(l.updated)}: ${X.day}</p>`;
  const hasPano = c.panoCount > 0 || !!photo;
  const midText = hasPano ? l.cap2 : `${tu.ctaMidC}${name}.`;
  const main = `<div class="wrap seo-body">${m1}</div>` + ui.band({ lang, href, title: tu.ctaMidC + name, text: midText, bg: photo ? photo.src : bImg("trai-dat") })
    + `<div class="wrap seo-body">${m2}</div>` + ui.band({ lang, href, title: tu.ctaEnd, text: l.ctaSub, bg: photo ? photo.src : bImg("trai-dat"), end: true });
  const desc = X.clip(`${name}: ${cap ? l.cap.toLowerCase() + " " + cap + ", " : ""}${c.pop != null ? l.pop.toLowerCase() + " " + num(c.pop, lang, 0) + ", " : ""}${c.area != null ? l.area.toLowerCase() + " " + num(c.area, lang, 0) + " km². " : ""}${tx.summary ? tx.summary.split(/(?<=[.!?])\s/)[0] : ""}`, 200);
  return X.write(path_, shell({ lang, path: path_, alt: cUrl(lang === "vi" ? "en" : "vi", c.id), title, desc, img: X.OG, day: X.day, hero, main, preload: photo ? photo.src : null,
    crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hubUrl(lang)], [l.allC, hub], [name, path_]],
    about: { "@type": c.territory ? "AdministrativeArea" : "Country", name, sameAs: c.qid ? ["https://www.wikidata.org/wiki/" + c.qid].concat(tx.wiki ? [tx.wiki] : []) : undefined } }));
}

function hubs(lang) {
  const l = L[lang], tu = ui.U[lang], list_ = cdata.countries.slice().sort((a, b) => T(a.name, lang).localeCompare(T(b.name, lang), lang)), hb = base(lang), hub = hubUrl(lang);
  const sec = CONT.map((k, i) => { const cs = list_.filter((c) => c.continent === k); return ui.sect(`${l.cs[i]} (${cs.length})`, ui.chipsGrid(cs.map((c) => ({ href: cUrl(lang, c.id), flag: emoji(c), name: T(c.name, lang) })))); }).join("");
  const t1 = lang === "vi" ? "207 quốc gia và vùng lãnh thổ: dân số, thủ đô, diện tích | Khám Phá Vũ Trụ" : "207 countries and territories: population, capital, area | Explore the Universe";
  const d1 = lang === "vi" ? "Danh sách 207 quốc gia và vùng lãnh thổ trên Trái Đất theo châu lục, kèm dân số, thủ đô, diện tích và bản đồ. Khám phá địa cầu 3D miễn phí." : "207 countries and territories by continent with population, capital, area and maps. Explore the 3D globe for free.";
  const src = ui.sources(lang, ["Wikipedia (CC BY-SA 4.0)", "Wikidata (CC0)", "Natural Earth (public domain)"], `<p>${esc(l.attrC)}</p>`);
  const heroC = ui.hero({ lang, crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hub], [l.allC, hb]], alt: lang === "vi" ? "/en/vu-tru/quoc-gia/" : "/vu-tru/quoc-gia/", kind: l.home, h1: esc(l.allC), lead: d1,
    cta: ui.cta(lang, "/vu-tru/#earth"), orb: { src: bImg("trai-dat"), alt: T(byId["trai-dat"].name, lang), cap: tu.tex } });
  X.write(hb, shell({ lang, path: hb, alt: lang === "vi" ? "/en/vu-tru/quoc-gia/" : "/vu-tru/quoc-gia/", title: t1, desc: d1, img: X.OG, day: X.day, hero: heroC, preload: bImg("trai-dat"),
    main: `<div class="wrap seo-body">${sec}${ui.sect(l.all, ui.cards(bodies.bodies.map((x) => ({ href: bUrl(lang, x.id), img: bImg(x.id, true), name: T(x.name, lang) })), "mini"))}${src}</div>`,
    crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hub], [l.allC, hb]], about: { "@type": "ItemList", name: l.allC, numberOfItems: list_.length } }));
  if (lang === "en") { /* trang chủ en (vi là chính app /vu-tru/) */
    const dd = "Fly through the 3D Solar System, land on Mars, walk the Moon and spin the Earth to 207 countries with 360 street photos. Free, in your browser.";
    const bl = bodies.bodies.map((b) => ({ href: bUrl("en", b.id), img: bImg(b.id, true), name: T(b.name, "en"), sub: T(b.kind, "en") }));
    const heroE = ui.hero({ lang, crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hub]], alt: "/vu-tru/", kind: "Free · 3D", h1: esc(l.home), lead: dd, cta: ui.cta("en", "/vu-tru/", { sec: [hb, l.allC] }),
      orb: { src: bImg("trai-dat"), alt: "Earth", cap: tu.tex } });
    X.write(hub, shell({ lang, path: hub, alt: "/vu-tru/", title: "Explore the Universe – 3D Solar System, planets and 207 countries | Night Play", desc: dd, img: X.OG, day: X.day, hero: heroE, preload: bImg("trai-dat"),
      main: `<div class="wrap seo-body">${ui.sect(l.all, ui.cards(bl))}${ui.sect(l.allC, ui.cards([{ href: hb, flag: "🌍", name: l.allC }]))}${ui.sources(lang, bodies.sources, `<p>${esc(l.attrB)}</p>`)}</div>`,
      crumbs: [["Night Play", lang === "vi" ? "/" : "/en/"], LRN(lang), [l.home, hub]], about: { "@type": "SoftwareApplication", name: "Explore the Universe" } }));
  }
}
module.exports = { countryPage, hubs };
