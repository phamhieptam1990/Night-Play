/* Khung HTML chung cho trang nội dung SEO (giới thiệu sản phẩm, bài viết, góp ý): menu chung np-nav, chân trang np-footer (lấy từ trang chủ), thẻ meta, JSON-LD.
   Ngôn ngữ thiết kế = trang chủ (home-base.css, home-hover.css); CSS riêng: lp/page-*.css. */
"use strict";
const fs = require("fs"), path = require("path");
const NAVSHELL = require("../build-nav-shell"); // menu chung tiền dựng (hết trễ + hết CLS)
const SITE = "https://nightplay.vn";
const LANDING = path.join(__dirname, "../../landing");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/* chân trang: cùng khối do scripts/build-footer.js sinh trong trang chủ (vi: index.html, en: en/index.html) */
const footerOf = (lang) => { const s = fs.readFileSync(path.join(LANDING, lang === "en" ? "en/index.html" : "index.html"), "utf8"); const m = s.match(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/); return m ? m[0] : ""; };
/* nền chung np-ui-* (token, nút, kính mờ, hàng icon) mọi cỡ màn; lớp trang chủ home-* chỉ từ 1200px; lớp app điện thoại/iPad: lp/page-app.css (nạp sau css riêng) */
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/shared-nav/np-nav-glass.css", "/lp/np-ui-base.css", "/lp/np-ui-glass.css", "/lp/np-ui-home.css", "/lp/np-ui-shelf.css", "/lp/np-ui-list.css", "/lp/np-ui-rows.css"];
const CSS_WEB = ["/lp/home-base.css", "/lp/home-worlds.css", "/lp/home-sections.css", "/lp/home-hover.css"];
function page(o) {
  const lang = o.lang || "vi", url = SITE + o.path, img = SITE + (o.img || "/lp/img/og.png");
  const alt = o.alt ? o.alt.map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${SITE + a[1]}">`).join("\n") : "";
  const css = CSS.concat(o.css || []).map((h) => `<link rel="stylesheet" href="${h}">`).join("\n") + "\n" + CSS_WEB.map((h) => `<link rel="stylesheet" href="${h}" media="(min-width: 1200px)">`).join("\n") + `\n<link rel="stylesheet" href="/lp/page-app.css">\n<link rel="stylesheet" href="/shared-nav/np-footer.css">`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="${o.article ? "article" : "website"}">
<meta property="og:site_name" content="Night Play">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="${o.imgW || 1200}">
<meta property="og:image:height" content="${o.imgH || 630}">
<meta property="og:locale" content="${lang === "vi" ? "vi_VN" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#F6F4F1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12141F" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/lp/img/favicon-192.png" sizes="192x192">
<link rel="icon" type="image/svg+xml" sizes="any" href="/shared/favicon.svg">
<meta name="np-glass" content="1">
<script src="/lp/np-ui-boot.js"></script>
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
${css}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": o.graph })}</script>
${NAVSHELL.shellHead("")}
</head>
<body class="pg ui-page ${o.cls || ""}" data-lang="${lang}">
${NAVSHELL.shellBody(lang, "")}
<a class="skip" href="#main">${lang === "vi" ? "Bỏ qua tới nội dung" : "Skip to content"}</a>
<main id="main">
${o.body}
</main>
${footerOf(lang)}
<script src="/shared/site.js" defer></script>
<script src="/lp/seo-content.js" defer></script>
<script src="/lp/home-hover.js" defer></script>
<script src="/shared/track.js" defer></script>
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
const ABOUT = { vi: "Night Play (nightplay.vn, còn gọi là Play Hub) là nền tảng chơi, học và khám phá chạy ngay trên trình duyệt: Khám Phá Vũ Trụ 3D (28 thiên thể, 207 quốc gia và vùng lãnh thổ), Khám Phá Titanic 3D, Rubik 3D, Học Vui cho học sinh lớp 1–5, Ngoại Ngữ luyện tiếng Anh, Nhật, Hàn với giáo viên AI, Tin học lớp 1 và 3–12 và game ngắn không quảng cáo. Chơi và học miễn phí, không cần tài khoản.", en: "Night Play (nightplay.vn, also known as Play Hub) is a platform to play, learn and explore that runs in the browser: Explore the Universe 3D (28 bodies, 207 countries and territories), Explore Titanic 3D, Rubik 3D, Fun Learning for Grades 1–5, Languages for English, Japanese and Korean with an AI teacher, Computer Science for Grades 1 and 3–12 and short ad-free games. Free to play and learn, no account needed." };
const org = { "@type": ["Organization", "EducationalOrganization"], "@id": SITE + "/#org", name: "Night Play", alternateName: ["Play Hub", "Nightplay"], description: ABOUT.vi, url: SITE + "/", logo: SITE + "/lp/img/logo.svg", email: "support@nightplay.vn" };
const site = { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "Night Play", alternateName: ["Play Hub", "Nightplay", "nightplay.vn"], publisher: { "@id": SITE + "/#org" } };
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) });
const faq = (qa) => ({ "@type": "FAQPage", mainEntity: qa.map((x) => ({ "@type": "Question", name: x[0], acceptedAnswer: { "@type": "Answer", text: x[1] } })) });
module.exports = { ABOUT, SITE, esc, page, org, site, crumbs, faq };
