/* Chèn khối SEO vào <head> của trang Ngoại Ngữ sinh ra (gọi từ build.js sau khi điền tệp mẫu): og:image + twitter:card + JSON-LD (schema.org).
   Đọc canonical/title/description từ chính HTML đã sinh nên không phải sửa từng tệp mẫu. Bỏ qua trang noindex (Sắp ra mắt).
   Ảnh OG do scripts/ngoaingu/gen-og.js sinh: landing/ngoaingu/assets/og/og-vi.png, og-en.png. */
"use strict";
const SITE = "https://nightplay.vn";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const unesc = (s) => String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const pick = (html, re) => { const m = re.exec(html); return m ? unesc(m[1]) : ""; };
const strip = (s) => unesc(String(s).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
/* cur của trang -> loại thực thể: ứng dụng web miễn phí / khoá học / tài liệu */
const KIND = { learn: "app", sit: "app", try: "app", plan: "course", hub: "course", vocab: "resource", listen: "resource", read: "resource", place: "resource", cert: "resource" };

function build(html, l, pg) {
  if (/<meta name="robots" content="noindex/.test(html)) return html;
  const url = pick(html, /<link rel="canonical" href="([^"]+)"/), title = pick(html, /<title>([^<]*)<\/title>/), desc = pick(html, /<meta name="description" content="([^"]*)"/);
  if (!url) return html;
  const vi = l === "vi", brand = vi ? "Học Vui Ngoại Ngữ" : "Fun Languages", home = SITE + (vi ? "/ngoaingu/" : "/en/ngoaingu/"), img = SITE + "/ngoaingu/assets/og/og-" + l + ".png";
  const short = title.split("|")[0].split(":")[0].trim();
  const org = { "@type": ["Organization", "EducationalOrganization"], "@id": SITE + "/#ngoaingu-org", name: brand, description: vi ? 'Play Hub (nightplay.vn) là nền tảng học và chơi trực tuyến chạy ngay trên trình duyệt: game ngắn không quảng cáo, Học Vui cho học sinh lớp 1–5, và Học Vui Ngoại Ngữ giúp luyện tiếng Anh, Nhật, Hàn bằng tra từ vựng, luyện nghe, nghe người thật phát âm và nói với giáo viên AI. Dùng thử miễn phí, không cần tài khoản.' : 'Play Hub (nightplay.vn) is an online learning and play platform that runs in the browser: short ad-free games, Học Vui for primary school students, and Language Learning for English, Japanese and Korean with vocabulary lookup, listening practice, real-speaker pronunciation clips and an AI speaking teacher. Free to try, no account needed.', parentOrganization: { "@id": SITE + "/#org" }, url: home, logo: SITE + "/ngoaingu/assets/mascot.svg", email: "support@nightplay.vn" };
  const graph = [
    org,
    { "@type": "WebSite", "@id": home + "#site", url: home, name: brand, inLanguage: vi ? "vi" : "en", publisher: { "@id": org["@id"] } },
    { "@type": "WebPage", "@id": url + "#page", url, name: title, description: desc, inLanguage: vi ? "vi" : "en", isPartOf: { "@id": home + "#site" }, primaryImageOfPage: { "@type": "ImageObject", url: img, width: 1200, height: 630 } },
  ];
  const crumbs = [{ n: brand, u: home }];
  if (url !== home) crumbs.push({ n: short, u: url });
  graph.push({ "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.n, item: c.u })) });
  const kind = KIND[pg.cur || (/\/(hoc-cung-ai|learn-with-ai)\//.test(url) ? "try" : "")];
  const free = { "@type": "Offer", price: "0", priceCurrency: "VND", availability: "https://schema.org/InStock" };
  if (kind === "app") graph.push({ "@type": "WebApplication", name: brand, url, description: desc, applicationCategory: "EducationalApplication", operatingSystem: "Web", inLanguage: vi ? ["vi", "en", "ja", "ko"] : ["en", "ja", "ko", "vi"], offers: free, publisher: { "@id": org["@id"] } });
  if (kind === "course") graph.push({ "@type": "Course", name: short, description: desc, url, inLanguage: vi ? "vi" : "en", provider: { "@id": org["@id"] }, isAccessibleForFree: true, offers: free, hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" } });
  if (kind === "resource") graph.push({ "@type": "LearningResource", name: short, description: desc, url, inLanguage: vi ? "vi" : "en", learningResourceType: "reference", isAccessibleForFree: true, provider: { "@id": org["@id"] } });
  /* FAQPage: chỉ khi trang có khối .faq với <details><summary>…</summary><p>…</p> */
  const faq = [...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => ({ "@type": "Question", name: strip(m[1]), acceptedAnswer: { "@type": "Answer", text: strip(m[2]) } })).filter((q) => q.name && q.acceptedAnswer.text);
  if (faq.length) graph.push({ "@type": "FAQPage", mainEntity: faq });
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  const og = `<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(brand)}">\n` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">\n` +
    `<script type="application/ld+json">${ld}</script>\n`;
  return html.replace("</head>", og + "</head>");
}
module.exports = { build };
