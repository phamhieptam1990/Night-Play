/* Trang SEO một thiên thể: /vu-tru/<id>/ (vi) và /en/vu-tru/<id>/ (en). Giữ nguyên toàn bộ chữ/số liệu/JSON-LD, chỉ đổi bố cục thành hero + thẻ kính. */
"use strict";
const { SITE, esc, num, L } = require("./build-seo-lib.js");
const { shell } = require("./build-seo-tpl.js");
const ui = require("./build-seo-ui.js");
const X = require("./build-seo-ctx.js");
const { bodies, byId, T, bUrl, bImg } = X;

const bodyThumbs = (lang, list) => ui.cards(list.map((x) => ({ href: bUrl(lang, x.id), img: bImg(x.id, true), name: T(x.name, lang), sub: T(x.kind, lang) })));
const allMini = (lang) => ui.cards(bodies.bodies.map((x) => ({ href: bUrl(lang, x.id), img: bImg(x.id, true), name: T(x.name, lang) })), "mini");

function bodyPage(b, lang) {
  const l = L[lang], u = l.units, n = b.num, name = T(b.name, lang), kind = T(b.kind, lang), tu = ui.U[lang];
  const dRef = n.distRef && byId[n.distRef];
  const temp = n.tMean != null ? num(n.tMean, lang) + " °C" : "";
  const r = [
    ["tag", l.kind, kind],
    n.dist != null ? ["dist", dRef && dRef.id !== "mat-troi" ? l.distP + T(dRef.name, lang) : l.dist, num(n.dist, lang) + " " + u.km] : null,
    n.diaKm != null ? ["dia", l.dia, num(n.diaKm, lang) + " " + u.km + (n.diaEarth != null ? " (" + num(n.diaEarth, lang, 3) + " " + u.e + ")" : "")] : null,
    n.massEarth != null ? ["mass", l.mass, num(n.massEarth, lang, n.massEarth < 1 ? 4 : 1) + " " + u.e] : null,
    n.g != null ? ["grav", l.g, num(n.g, lang, 2) + " " + u.m] : null,
    n.dayH != null ? ["day", l.day, num(n.dayH, lang, 1) + " " + u.h] : null,
    n.yearD != null ? ["year", l.year, num(n.yearD, lang, 1) + " " + u.d] : null,
    temp ? ["temp", l.temp, temp] : null,
    n.tMin != null ? ["temp", l.tmin, num(n.tMin, lang) + " °C"] : null,
    n.tMax != null ? ["temp", l.tmax, num(n.tMax, lang) + " °C"] : null,
    n.moons != null && b.group !== "moon" ? ["moon", l.moons, n.moons === 0 ? l.none : num(n.moons, lang, 0) + (n.moonsYear ? " (" + n.moonsYear + (n.moonsNote ? ", " + T(n.moonsNote, lang) : "") + ")" : "")] : null,
  ];
  const rel = bodies.bodies.filter((x) => x.id !== b.id && (x.parent === b.id || x.id === b.parent || (b.parent && x.parent === b.parent && x.group === b.group)));
  const ms = b.missions || [];
  const sum = T(b.summary, lang), spl = sum.split(/(?<=[.!?])\s/)[0];
  const title = lang === "vi" ? `${name} – kích thước, nhiệt độ, sự thật thú vị | Khám Phá Vũ Trụ` : `${name} – size, temperature, fun facts | Explore the Universe`;
  const facts = T(b.facts, lang);
  const href = `/vu-tru/#${b.id}`, tex = X.TEX.has(b.id), path_ = bUrl(lang, b.id);
  const hero = ui.hero({ lang, crumbs: [["Night Play", "/"], [lang === "vi" ? "Tìm hiểu" : "Learn", lang === "vi" ? "/bai-viet/" : "/en/learn/"], [l.home, lang === "vi" ? "/vu-tru/" : "/en/vu-tru/"], [name, path_]], alt: bUrl(lang === "vi" ? "en" : "vi", b.id),
    kind, h1: esc(name), lead: sum, cta: ui.cta(lang, href, { sec: [lang === "vi" ? "#tat-ca" : "#all", tu.bodiesAll] }),
    orb: { src: bImg(b.id), alt: `${name}, ${kind}${tex ? "" : ", " + (lang === "vi" ? "ảnh mô phỏng" : "simulated image")}`, cap: tex ? tu.tex : tu.sim } });
  const m1 = ui.sect(l.data, ui.stats(r))
    + (b.atmo || b.sky ? `<div class="cols2">${b.atmo ? ui.sect(l.atmo, ui.textCard("globe", T(b.atmo, lang))) : ""}${b.sky ? ui.sect(l.sky, ui.textCard("moon", T(b.sky, lang))) : ""}</div>` : "")
    + (facts && facts.length ? ui.sect(l.facts, ui.factCards(facts)) : "");
  const m2 = (ms.length ? ui.sect(l.missions, ui.timeline(ms)) : "") + (rel.length ? ui.sect(l.related, bodyThumbs(lang, rel)) : "")
    + `<div id="${lang === "vi" ? "tat-ca" : "all"}">${ui.sect(l.all, allMini(lang), "all")}</div>`
    + ui.sources(lang, bodies.sources, `<p>${esc(l.attrB)}</p>`) + `<p class="upd">${esc(l.updated)}: ${X.day}</p>`;
  const main = `<div class="wrap seo-body">${m1}</div>`
    + ui.band({ lang, href, title: `${tu.ctaMidB}: ${name}`, text: l.ctaSub, bg: bImg(b.id) })
    + `<div class="wrap seo-body">${m2}</div>`
    + ui.band({ lang, href, title: tu.ctaEnd, text: l.ctaSub, bg: bImg(b.id), end: true });
  const img = X.IMG[b.id] ? SITE + "/vu-tru/img/" + X.IMG[b.id] + ".webp" : X.OG;
  const desc = X.clip(`${spl} ${n.diaKm != null ? l.dia + ": " + num(n.diaKm, lang) + " km." : ""} ${temp ? l.temp + ": " + temp + "." : ""}`, 200);
  return X.write(path_, shell({ lang, path: path_, alt: bUrl(lang === "vi" ? "en" : "vi", b.id), title, desc, img, day: X.day, hero, main, preload: bImg(b.id),
    crumbs: [["Night Play", "/"], [lang === "vi" ? "Tìm hiểu" : "Learn", lang === "vi" ? "/bai-viet/" : "/en/learn/"], [l.home, lang === "vi" ? "/vu-tru/" : "/en/vu-tru/"], [name, path_]],
    about: { "@type": "Thing", name, description: X.clip(sum, 300), alternateName: T(b.name, lang === "vi" ? "en" : "vi") } }));
}
module.exports = { bodyPage };
