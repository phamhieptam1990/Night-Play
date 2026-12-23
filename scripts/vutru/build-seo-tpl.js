/* Khung trang tĩnh SEO của Khám Phá Vũ Trụ: <head> (title, canonical, hreflang, OG, JSON-LD), menu chung (shared-nav), hero, nội dung, chân trang chung np-footer. Dùng bởi build-seo.js. */
"use strict";
const fs = require("fs"), path = require("path");
const NAVSHELL = require("../build-nav-shell"); // menu chung tiền dựng
const { SITE, esc, L } = require("./build-seo-lib.js");
const { U, sprite } = require("./build-seo-ui.js");
const OG_FALLBACK = SITE + "/lp/img/og.png";
const ROOT = path.join(__dirname, "..", "..", "landing");
/* chân trang chung: lấy lại đúng khối do scripts/build-footer.js sinh trong trang chủ vi/en (một nguồn, không nhân bản logic) */
const FOOT = {};
for (const lg of ["vi", "en"]) {
  const h = fs.readFileSync(path.join(ROOT, lg === "vi" ? "index.html" : "en/index.html"), "utf8"), m = h.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/);
  FOOT[lg] = m ? m[0] : "";
}
const INIT = `<script>try{var t=localStorage.getItem("theme")}catch(e){}var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}</script>`;
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/vu-tru/css/vt-seo.css", "/vu-tru/css/vt-seo-hero.css", "/vu-tru/css/vt-seo-cards.css", "/vu-tru/css/vt-seo-hover.css", "/vu-tru/css/vt-seo-app.css", "/shared-nav/np-footer.css"];

function shell(o) {
  const o2 = o.lang === "vi" ? "en" : "vi";
  const url = SITE + o.path;
  const ld = [
    { "@type": "WebPage", "@id": url + "#page", url, name: o.title, description: o.desc, inLanguage: o.lang, isPartOf: { "@type": "WebSite", url: SITE + "/", name: "Night Play" },
      primaryImageOfPage: { "@type": "ImageObject", url: o.img }, dateModified: o.day, about: o.about },
    { "@type": "BreadcrumbList", itemListElement: o.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) },
  ];
  const ldS = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c");
  const alts = o.alt ? `<link rel="alternate" hreflang="${o.lang}" href="${url}">\n<link rel="alternate" hreflang="${o2}" href="${SITE + o.alt}">\n<link rel="alternate" hreflang="x-default" href="${SITE + (o.lang === "vi" ? o.path : o.alt)}">\n` : "";
  return `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#05060f">
<meta name="robots" content="index, follow, max-image-preview:large">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
${alts}<meta property="og:type" content="website">
<meta property="og:site_name" content="Night Play">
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
${INIT}
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
${o.preload ? `<link rel="preload" href="${o.preload}" as="image" type="image/webp" fetchpriority="high">\n` : ""}${CSS.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}
<script type="application/ld+json">${ldS}</script>
${NAVSHELL.shellHead("vutru")}
</head>
<body class="seo" data-lang="${o.lang}">
${NAVSHELL.shellBody(o.lang, "vutru")}
<a class="skip" href="#main">${esc(U[o.lang].skip)}</a>
${sprite()}
<main id="main">
${o.hero}
${o.main}
</main>
${FOOT[o.lang]}
<script>window.LANDING_OP={"operator":"Chủ website","address":"Địa chỉ","taxId":"Mã số thuế / ĐKKD","license":"Xác nhận Bộ Công Thương"}</script>
<script src="/shared/site.js" defer></script>
<script src="/vu-tru/seo/vt-seo.js" defer></script>
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
module.exports = { shell, OG_FALLBACK };
