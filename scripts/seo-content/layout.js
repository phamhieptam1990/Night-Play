/* Khung HTML chung cho trang nội dung SEO (giới thiệu sản phẩm, bài viết): đầu trang, chân trang, thẻ meta, JSON-LD. */
"use strict";
const SITE = "https://nightplay.vn";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const NAV = {
  vi: [["/play/", "Game"], ["/hoc/", "Học Vui"], ["/ngoaingu/", "Ngoại Ngữ"], ["/san-pham/", "Sản phẩm"], ["/bai-viet/", "Bài viết"]],
  en: [["/play/", "Games"], ["/en/hoc/", "Học Vui"], ["/en/ngoaingu/", "Languages"], ["/en/products/", "Products"]],
};
const FOOT = {
  vi: [["/popplay/", "Pop Play"], ["/cozyplay/", "Night Play"], ["/hoc/", "Học Vui"], ["/ngoaingu/", "Ngoại Ngữ"], ["/san-pham/", "Giới thiệu sản phẩm"], ["/bai-viet/", "Bài viết"], ["/subscribe.html", "Night Pass"], ["/privacy.html", "Chính sách bảo mật"], ["/terms.html", "Điều khoản sử dụng"], ["mailto:support@nightplay.vn", "Liên hệ: support@nightplay.vn"]],
  en: [["/popplay/", "Pop Play"], ["/cozyplay/", "Night Play"], ["/en/hoc/", "Học Vui"], ["/en/ngoaingu/", "Languages"], ["/en/products/", "Products"], ["/subscribe.html", "Night Pass"], ["/privacy.html", "Privacy"], ["/terms.html", "Terms"], ["mailto:support@nightplay.vn", "support@nightplay.vn"]],
};
function page(o) {
  const lang = o.lang || "vi", url = SITE + o.path, img = SITE + (o.img || "/lp/img/og.png");
  const alt = o.alt ? o.alt.map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${SITE + a[1]}">`).join("\n") : "";
  const links = NAV[lang].map((l) => `<a href="${l[0]}">${l[1]}</a>`).join("");
  const foot = FOOT[lang].map((l) => `<a href="${l[0]}">${l[1]}</a>`).join("");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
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
try{var t=localStorage.getItem("theme")}catch(e){}
document.documentElement.dataset.theme=t==="dark"||t==="light"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
</script>
<link rel="stylesheet" href="/shared/fonts.css">
<link rel="stylesheet" href="/shared/theme.css">
<link rel="stylesheet" href="/lp/landing.css">
<link rel="stylesheet" href="/lp/doors.css">
<link rel="stylesheet" href="/lp/seo-content.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": o.graph })}</script>
</head>
<body data-lang="${lang}">
<a class="skip" href="#main">${lang === "vi" ? "Bỏ qua tới nội dung" : "Skip to content"}</a>
<header class="top">
 <div class="wrap bar">
  <a class="brand" href="${lang === "vi" ? "/" : "/en/"}" aria-label="Play Hub"><img src="/lp/img/logo.svg" width="34" height="34" alt=""><span>Play Hub</span></a>
  <nav class="links" aria-label="${lang === "vi" ? "Chính" : "Main"}">${links}</nav>
  <div class="tools">
   <a class="lang" href="${o.langHref || (lang === "vi" ? "/en/" : "/")}" hreflang="${lang === "vi" ? "en" : "vi"}" lang="${lang === "vi" ? "en" : "vi"}" aria-label="${lang === "vi" ? "English" : "Tiếng Việt"}">${lang === "vi" ? "EN" : "VI"}</a>
   <button class="ico" id="themeBtn" type="button" aria-label="${lang === "vi" ? "Đổi giao diện sáng/tối" : "Switch light/dark theme"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button>
   <a class="btn sm" href="/play/">${lang === "vi" ? "Chơi ngay" : "Play now"}</a>
  </div>
 </div>
 <nav class="sc-strip" aria-label="${lang === "vi" ? "Mục chính" : "Sections"}">${links}</nav>
</header>
<main id="main">
${o.body}
</main>
<footer class="foot">
 <div class="wrap">
  <nav class="flinks" aria-label="${lang === "vi" ? "Chân trang" : "Footer"}">${foot}</nav>
  <p class="copy">&copy; 2026 Play Hub · nightplay.vn</p>
 </div>
</footer>
<script src="/lp/seo-content.js" defer></script>
<script src="/shared/track.js" defer></script>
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
