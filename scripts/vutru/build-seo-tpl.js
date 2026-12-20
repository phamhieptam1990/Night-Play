/* Khung trang tĩnh SEO của Khám Phá Vũ Trụ: <head> (title, canonical, hreflang, OG, JSON-LD), breadcrumb, CTA, chân trang. Dùng bởi build-seo.js. */
"use strict";
const { SITE, esc, L } = require("./build-seo-lib.js");
const OG_FALLBACK = SITE + "/lp/img/og.png";

function shell(o) {
  const l = L[o.lang], o2 = o.lang === "vi" ? "en" : "vi";
  const url = SITE + o.path;
  const ld = [
    { "@type": "WebPage", "@id": url + "#page", url, name: o.title, description: o.desc, inLanguage: o.lang, isPartOf: { "@type": "WebSite", url: SITE + "/", name: "Play Hub" },
      primaryImageOfPage: { "@type": "ImageObject", url: o.img }, dateModified: o.day, about: o.about },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) },
  ];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = o.alt ? `<link rel="alternate" hreflang="${o.lang}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (o.lang === "vi" ? o.path : o.alt)}">\n` : "";
  const crumbs = o.crumbs.map((c, i) => (i === o.crumbs.length - 1 ? `<span aria-current="page">${esc(c[0])}</span>` : `<a href="${c[1]}">${esc(c[0])}</a>`)).join('<span class="sep" aria-hidden="true">/</span>');
  const sw = o.alt ? `<a class="sw" href="${o.alt}" hreflang="${o2}" lang="${o2}">${esc(l.en)}</a>` : "";
  return `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#05060f">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
${alts}<meta property="og:type" content="website">
<meta property="og:site_name" content="Play Hub">
<meta property="og:locale" content="${o.lang === "vi" ? "vi_VN" : "en_US"}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${o.img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${o.img}">
<link rel="icon" href="/shared/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/vu-tru/css/vt-seo.css">
<script type="application/ld+json">${ldS}</script>
</head>
<body>
<header class="top"><a class="brand" href="${o.lang === "vi" ? "/vu-tru/" : "/en/vu-tru/"}">${esc(l.brand)}</a>${sw}</header>
<nav class="crumbs" aria-label="Breadcrumb">${crumbs}</nav>
<main>
${o.main}
</main>
<footer class="foot">${o.foot}<p class="upd">${esc(l.updated)}: ${o.day} · <a href="/">Play Hub</a></p></footer>
</body>
</html>
`;
}
const cta = (lang, href, label) => `<p class="cta-w"><a class="cta" href="${lang === 'en' ? href.replace(/(#|$)/, '?lang=en$1') : href}">${esc(label || L[lang].cta)}</a><span class="cta-s">${esc(L[lang].ctaSub)}</span></p>`;
const rows = (r) => `<dl class="kv">${r.filter(Boolean).map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>`;
module.exports = { shell, cta, rows, OG_FALLBACK };
