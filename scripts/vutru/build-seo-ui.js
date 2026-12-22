/* Thành phần giao diện (HTML tĩnh) cho trang SEO Khám Phá Vũ Trụ: hero điện ảnh, ô số liệu kính, thẻ sự thật, dòng thời gian sứ mệnh, lưới thẻ có ảnh, dải CTA.
   Dùng bởi build-seo.js / build-seo-tpl.js. Không sinh bằng JS lúc chạy: mọi chữ nằm sẵn trong HTML. */
"use strict";
const { esc, L } = require("./build-seo-lib.js");

const IC = {
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01",
  dist: "M3 12h18M3 8v8M21 8v8M8 12v3M12 12v3M16 12v3",
  dia: "M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3M12 4v16",
  mass: "M6 20h12l-1.5-9h-9zM12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  grav: "M12 4v13M7 12l5 5 5-5M5 21h14",
  day: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  year: "M21 12a9 9 0 1 1-3-6.7M21 4v5h-5",
  temp: "M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z",
  moon: "M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z",
  cap: "M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18",
  pop: "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.4M16.5 4.2a3.5 3.5 0 0 1 0 6.6",
  area: "M3 3h18v18H3zM3 9h18M9 3v18",
  dens: "M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01",
  chat: "M21 12a8 8 0 0 1-11.7 7L4 20l1-4.5A8 8 0 1 1 21 12z",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  at: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8",
  chart: "M3 3v18h18M7 15l4-4 3 3 5-6",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  rocket: "M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M12 15l-3-3a22 22 0 0 1 2-4 12 12 0 0 1 11-5c0 3-1 8-5 11a22 22 0 0 1-5 1zM9 12H4s.6-3 2-4c1.6-1 5 0 5 0M12 15v5s3-.6 4-2c1-1.6 0-5 0-5",
};
const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${Object.keys(IC).map((k) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></symbol>`).join("")}</svg>`;
const ico = (k) => `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-${k}"/></svg>`;

const U = {
  vi: { sim: "Ảnh mô phỏng nghệ thuật theo màu và đặc điểm thật", tex: "Ảnh dựng từ texture Solar System Scope (CC BY 4.0), dữ liệu NASA", photo: "Ảnh 360°", near: "Cùng châu lục",
    bodiesAll: "Xem tất cả thiên thể", ctaMidB: "Bay tới đây trong không gian 3D", ctaMidC: "Xoay địa cầu 3D tới ", ctaEnd: "Sẵn sàng khám phá?", skip: "Bỏ qua tới nội dung", sw: "English", pano: "Có ảnh đường phố 360°" },
  en: { sim: "Artistic simulation based on real colours and features", tex: "Built from Solar System Scope textures (CC BY 4.0), NASA data", photo: "360° photo", near: "Same continent",
    bodiesAll: "See all bodies", ctaMidB: "Fly here in 3D space", ctaMidC: "Spin the 3D globe to ", ctaEnd: "Ready to explore?", skip: "Skip to content", sw: "Tiếng Việt", pano: "Has 360° street photos" },
};
const btn = (lang, href, label, cls) => `<a class="btn ${cls || "pri"}" href="${lang === "en" ? href.replace(/(#|$)/, (href.includes("?") ? "&" : "?") + "lang=en$1") : href}">${esc(label)}</a>`;
const cta = (lang, href, o) => `<div class="cta">${btn(lang, href, L[lang].cta)}${o && o.sec ? `<a class="btn ghost" href="${o.sec[0]}">${esc(o.sec[1])}</a>` : ""}</div><p class="cta-s">${esc(L[lang].ctaSub)}</p>`;
const stats = (rows) => `<ul class="stats">${rows.filter(Boolean).map((r, i) => `<li class="stat glass rv${r[3] ? " wide" : ""}" style="--i:${i % 4}">${ico(r[0])}<span class="sv">${esc(r[2])}</span><span class="sl">${esc(r[1])}</span></li>`).join("")}</ul>`;
const sect = (title, inner, cls) => `<section class="blk ${cls || ""}"><h2 class="kick rv">${esc(title)}</h2>${inner}</section>`;
const textCard = (ic, text) => `<div class="glass tcard rv">${ico(ic)}<p>${esc(text)}</p></div>`;
const factCards = (a) => `<ol class="facts">${a.map((x, i) => `<li class="glass fact rv" style="--i:${i % 2}"><span class="fn">${String(i + 1).padStart(2, "0")}</span><p>${esc(x)}</p></li>`).join("")}</ol>`;
const timeline = (ms) => `<ol class="tl">${ms.map((m, i) => `<li class="glass tn rv" style="--i:${i % 4}">${ico("rocket")}<span class="ty">${esc(m.y)}</span><span class="tm">${esc(m.n)}</span></li>`).join("")}</ol>`;
const cards = (items, cls) => `<ul class="cgrid ${cls || ""}">${items.map((x, i) => `<li class="rv" style="--i:${i % 4}"><a class="rcard glass" href="${x.href}">${x.img ? `<span class="rimg"><img src="${x.img}" width="176" height="176" alt="" loading="lazy" decoding="async"></span>` : `<span class="rflag" aria-hidden="true">${x.flag || ""}</span>`}<span class="rt"><b>${esc(x.name)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span></a></li>`).join("")}</ul>`;
const chipsGrid = (items) => `<ul class="chipl">${items.map((x) => `<li><a class="lnk" href="${x.href}">${x.flag ? `<span aria-hidden="true">${x.flag}</span> ` : ""}${esc(x.name)}</a></li>`).join("")}</ul>`;
const band = (o) => `<section class="band rv" ${o.bg ? `style="--bg-img:url('${o.bg}')"` : ""}><div class="band-in"><h2 class="band-t">${esc(o.title)}</h2>${o.text ? `<p>${esc(o.text)}</p>` : ""}${btn(o.lang, o.href, L[o.lang].cta)}</div></section>`;
const sources = (lang, items, extra) => `<section class="blk src"><h2 class="kick rv">${esc(L[lang].sources)}</h2><div class="glass srcbox rv"><ul>${items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>${extra || ""}</div></section>`;
const crumbsH = (crumbs) => crumbs.map((c, i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(c[0])}</span>` : `<a class="lnk" href="${c[1]}">${esc(c[0])}</a>`)).join('<span class="sep" aria-hidden="true">/</span>');

/* hero: o = { lang, crumbs, alt, kind, h1 (HTML), lead, cta (HTML), orb: {src, alt, cap}, photo: {src, credit}, side (HTML) } */
function hero(o) {
  const l = L[o.lang], u = U[o.lang], o2 = o.lang === "vi" ? "en" : "vi";
  const sw = o.alt ? `<a class="sw lnk" href="${o.alt}" hreflang="${o2}" lang="${o2}">${esc(u.sw)}</a>` : "";
  const art = o.orb ? `<figure class="orb-w"><img class="orb" src="${o.orb.src}" width="560" height="560" alt="${esc(o.orb.alt)}" fetchpriority="high" decoding="async"><figcaption>${esc(o.orb.cap)}</figcaption></figure>` : o.side || "";
  const photo = o.photo ? `<img class="hero-photo" src="${o.photo.src}" width="960" height="442" alt="" fetchpriority="high" decoding="async"><span class="credit">${esc(u.photo)}: ${esc(o.photo.credit)}</span>` : "";
  return `<header class="hero${o.photo ? " has-photo" : ""}${o.orb ? " has-orb" : ""}"><div class="hero-bg" aria-hidden="true">${o.photo ? "" : ""}</div>${photo}
<div class="wrap hero-in"><nav class="crumbs" aria-label="Breadcrumb">${crumbsH(o.crumbs)}${sw}</nav>
<div class="hero-cols"><div class="hero-txt">${o.kind ? `<p class="kind">${esc(o.kind)}</p>` : ""}<h1>${o.h1}</h1>${o.lead ? `<p class="lead">${esc(o.lead)}</p>` : ""}${o.cta}</div>${art ? `<div class="hero-art">${art}</div>` : ""}</div></div></header>`;
}
module.exports = { U, sprite, ico, btn, cta, stats, sect, textCard, factCards, timeline, cards, chipsGrid, band, sources, hero };
