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
const CSS = ["/shared/fonts.css", "/shared-nav/np-nav.css", "/lp/home-base.css", "/lp/home-worlds.css", "/lp/home-sections.css", "/lp/home-hover.css", "/shared-nav/np-footer.css"];
function page(o) {
  const lang = o.lang || "vi", url = SITE + o.path, img = SITE + (o.img || "/lp/img/og.png");
  const alt = o.alt ? o.alt.map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${SITE + a[1]}">`).join("\n") : "";
  const css = CSS.concat(o.css || []).map((h) => `<link rel="stylesheet" href="${h}">`).join("\n");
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
<meta property="og:site_name" content="Play Hub">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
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
<script>
/* giao diện sáng/tối + cỡ chữ (khoá ng-rp-fs) + lớp js-reveal (hiện dần) chỉ khi được phép */
try{var t=localStorage.getItem("theme")}catch(e){}
var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}
</script>
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
${css}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": o.graph })}</script>
${NAVSHELL.shellHead("")}
</head>
<body class="pg ${o.cls || ""}" data-lang="${lang}">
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
const ABOUT = { vi: 'Play Hub (nightplay.vn) là nền tảng học và chơi trực tuyến chạy ngay trên trình duyệt: game ngắn không quảng cáo, Học Vui cho học sinh lớp 1–5, và Học Vui Ngoại Ngữ giúp luyện tiếng Anh, Nhật, Hàn bằng tra từ vựng, luyện nghe, nghe người thật phát âm và nói với giáo viên AI. Dùng thử miễn phí, không cần tài khoản.', en: 'Play Hub (nightplay.vn) is an online learning and play platform that runs in the browser: short ad-free games, Học Vui for primary school students, and Language Learning for English, Japanese and Korean with vocabulary lookup, listening practice, real-speaker pronunciation clips and an AI speaking teacher. Free to try, no account needed.' };
const org = { "@type": ["Organization", "EducationalOrganization"], "@id": SITE + "/#org", name: "Play Hub", alternateName: "Nightplay", description: ABOUT.vi, url: SITE + "/", logo: SITE + "/lp/img/logo.svg", email: "support@nightplay.vn" };
const site = { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "Play Hub", alternateName: ["Nightplay", "nightplay.vn"], publisher: { "@id": SITE + "/#org" } };
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) });
const faq = (qa) => ({ "@type": "FAQPage", mainEntity: qa.map((x) => ({ "@type": "Question", name: x[0], acceptedAnswer: { "@type": "Answer", text: x[1] } })) });
module.exports = { ABOUT, SITE, esc, page, org, site, crumbs, faq };
