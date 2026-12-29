/* Khung chung của trang /moi/ giống trang chủ: head (SEO, theme Sáng/Tối/Kính mờ + cỡ chữ), menu chung (shared-nav, có thanh đáy điện thoại), chân trang chung. */
"use strict";
const fs = require("fs"), path = require("path");
const { T, ORIGIN, root, esc } = require("./data.js");
const { shellHead, shellBody } = require("../build-nav-shell.js");
const footer = require("../build-footer.js").build;
/* thông tin chủ website: đọc shared/site.js, ghi thẳng vào HTML (không cần JS) */
function operator(l) {
  const w = {}; new Function("window", fs.readFileSync(path.join(root, "shared", "site.js"), "utf8"))(w);
  const K = l === "vi" ? { operator: "Chủ website", address: "Địa chỉ", taxId: "Mã số thuế / ĐKKD", license: "Xác nhận Bộ Công Thương" }
    : { operator: "Website owner", address: "Address", taxId: "Tax / business ID", license: "Ministry of Industry and Trade" };
  const ps = Object.keys(K).filter((k) => w.SITE[k] && !/\[CẦN/.test(w.SITE[k])).map((k) => `<p>${K[k]}: ${esc(w.SITE[k])}</p>`).join("");
  return `<div id="operator" class="op">${ps}</div>`;
}
function doc(l, o) {
  const t = T[l];
  const ft = footer({ lang: l, bct: true, langHref: o.other }).replace('<div id="operator" class="op" hidden></div>', () => operator(l));
  const css = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/shared-nav/np-nav-glass.css", "/lp/np-ui-base.css", "/lp/np-ui-glass.css", "/lp/moi-base.css", ...o.css, "/shared-nav/np-footer.css"];
  return `<!doctype html>
<html lang="${l}" data-app="hub">
<head>
<script src="/shared/guard.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.canon}">
<link rel="alternate" hreflang="vi" href="${o.vi}">
<link rel="alternate" hreflang="en" href="${o.en}">
<link rel="alternate" hreflang="x-default" href="${o.vi}">
<meta property="og:type" content="${o.ogType}">
<meta property="og:site_name" content="Night Play">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${o.canon}">
<meta property="og:image" content="${ORIGIN + o.og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.loc}">
<meta property="og:locale:alternate" content="${t.locAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${ORIGIN + o.og}">
<meta name="theme-color" content="#F6F4F1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12141F" media="(prefers-color-scheme: dark)">
<meta name="np-glass" content="1">
<link rel="icon" type="image/svg+xml" sizes="any" href="/shared/favicon.svg">
<script src="/lp/np-ui-boot.js"></script>
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
${css.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}
<script src="/lp/moi.js" defer></script>
<script src="/lp/moi-fx.js" defer></script>
<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, "\\u003c")}</script>
${shellHead("moi")}
</head>
<body class="mo-page" data-lang="${l}" data-seen="${t.seen}" data-pause="${t.pause}" data-resume="${t.resume}">
${shellBody(l, "moi")}
<a class="skip" href="#main">${l === "vi" ? "Bỏ qua, tới nội dung" : "Skip to content"}</a>
<main id="main">
  ${o.body}
</main>
${ft}
<script src="/shared/site.js" defer></script>
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
module.exports = { doc };
