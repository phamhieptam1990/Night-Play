/* Đầu + chân trang dùng chung cho các trang kiểu trang chủ (np-ui-*): meta, hreflang, og, nạp CSS chuẩn, menu chung, chân trang (build-footer.js).
   Dùng: const U = require("./ui-head.js"); U.doc({ lang, title, desc, canon, alts:[[hreflang,url]...], og, css:[...], cssWeb:[...], ld:[obj], active, body, bodyCls, js:[...] }) */
const { shellHead, shellBody } = require("../build-nav-shell.js");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const BASE_CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/shared-nav/np-nav-glass.css", "/lp/np-ui-base.css", "/lp/np-ui-glass.css", "/lp/np-ui-home.css", "/lp/np-ui-shelf.css", "/lp/np-ui-list.css", "/lp/np-ui-rows.css"];
const WEB_CSS = ["/lp/home-base.css", "/lp/home-worlds.css", "/lp/home-sections.css", "/lp/home-hover.css"];
function doc(o) {
  const ev = o.lang === "en", link = (h, m) => `<link rel="stylesheet" href="${h}"${m ? ` media="${m}"` : ""}>`;
  const css = [...BASE_CSS, ...(o.css || [])].map((h) => link(h)).join("\n") + "\n"
    + [...(o.web === false ? [] : WEB_CSS), ...(o.cssWeb || [])].map((h) => link(h, "(min-width: 1200px)")).join("\n") + "\n" + link("/shared-nav/np-footer.css");
  const og = esc(o.og || ""), t = esc(o.title), d = esc(o.desc);
  return `<!doctype html>
<html lang="${o.lang}" data-app="hub">
<head>
<script src="/shared/guard.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t}</title>
<meta name="description" content="${d}">
${o.noindex ? '<meta name="robots" content="noindex">\n' : ""}${o.canon ? `<link rel="canonical" href="${o.canon}">` : ""}
${(o.alts || []).map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${a[1]}">`).join("\n")}
<meta property="og:type" content="website"><meta property="og:site_name" content="Night Play"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${o.canon}">${og ? `<meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${og}">` : ""}<meta property="og:locale" content="${ev ? "en_US" : "vi_VN"}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F6F4F1" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#12141F" media="(prefers-color-scheme: dark)">
<meta name="np-glass" content="1">
<link rel="icon" type="image/svg+xml" sizes="any" href="/shared/favicon.svg">
<script src="/lp/np-ui-boot.js"></script>
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
${css}
${(o.ld || []).map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
${shellHead(o.active)}
</head>
<body class="ui-page${o.bodyCls ? " " + o.bodyCls : ""}" data-lang="${o.lang}">
${shellBody(o.lang, o.active)}
<a class="skip" href="#main">${esc(ev ? "Skip to content" : "Bỏ qua, tới nội dung")}</a>
<main id="main">
${o.body}
</main>
<!--np-footer:start-->
<!--np-footer:end-->
<script src="/shared/site.js" defer></script>
${(o.js || []).map((s) => `<script src="${s}" defer></script>`).join("\n")}
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
module.exports = { doc, esc };
