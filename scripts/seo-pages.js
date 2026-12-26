/* SEO cho các trang công khai CÒN LẠI của repo (ngoài trang đã tự có og/ld: landing "/", /en/, /hoc/, /moi/, và Ngoại Ngữ do scripts/ngoaingu/seo.js).
   Chạy trên dist/ sau khi build: với mỗi trang chưa có og:image và không noindex, chèn canonical (nếu thiếu), Open Graph, Twitter Card và JSON-LD (WebPage + BreadcrumbList; trang game thêm VideoGame).
   Ảnh: /moi/img/og-<id>.png nếu có (ảnh game), không thì /lp/img/og.png. Tiêu đề/mô tả lấy từ chính trang (có sẵn <title>, meta description), thiếu mô tả thì dùng mô tả mặc định theo khu. */
"use strict";
const fs = require("fs"), path = require("path");
const { ogSection } = require("./og-section.js");
const SITE = "https://nightplay.vn";
const SKIP = /^(admin|shared|help|join|passcheck|voice|restricted|nightpass|gioi-thieu|moi|hoc|en|ngoaingu|tomgionghuyhoang|index)(\.html|\/|$)/;   // đã có SEO riêng hoặc không công khai
const SEC = {
  popplay: { vi: "Pop Play", d: "Pop Play: game ngắn, an toàn, không quảng cáo cho bé. Học chữ, số, màu, nhịp trong vài phút." },
  cozyplay: { vi: "Night Play", d: "Night Play: game ngắn một màn hình để xả stress sau giờ làm. Không quảng cáo, không theo dõi cá nhân." },
  learn: { vi: "Học Vui", d: "Học Vui: Toán, Tiếng Việt, Tiếng Anh cho bé lớp 1–5, vào là học liền." },
  play: { vi: "Chọn thế giới", d: "Chọn thế giới của bạn: Pop Play cho bé, Night Play cho người lớn." },
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const unesc = (s) => String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const pick = (h, re) => { const m = re.exec(h); return m ? unesc(m[1]) : ""; };

function urlOf(rel) {
  const p = rel.replace(/\\/g, "/");
  if (/\/index\.html$/.test(p)) return "/" + p.replace(/index\.html$/, "");
  return "/" + p.replace(/\.html$/, "");
}
function seo(dist, rel) {
  const f = path.join(dist, rel); let h = fs.readFileSync(f, "utf8");
  if (/og:image/.test(h) || /name="robots" content="noindex/i.test(h) || !/<title>/.test(h) || !h.includes("</head>")) return false;
  const url = urlOf(rel), parts = url.split("/").filter(Boolean), sec = SEC[parts[0]];
  const title = pick(h, /<title>([^<]*)<\/title>/), name = title.split(/\s[·|]\s/)[0].trim() || title;
  const desc = pick(h, /<meta name="description" content="([^"]*)"/) || (sec ? sec.d : "Play Hub: game ngắn, không quảng cáo cho bé và người lớn.");
  const gm = /^\/(popplay|cozyplay)\/games\/([a-z0-9-]+)\/$/.exec(url), gid = gm && gm[2];
  const img = SITE + (ogSection(url) || (gid && fs.existsSync(path.join(dist, "moi", "img", "og-" + gid + ".png")) ? "/moi/img/og-" + gid + ".png" : "/lp/img/og.png"));   // trang con của Game / Học Vui dùng ảnh của mục (scripts/og-section.js)
  const lang = pick(h, /<html[^>]*\blang="([a-z]{2})"/) || "vi";
  const canon = SITE + url;
  const crumbs = [{ n: "Play Hub", u: SITE + "/" }];
  if (sec && parts.length > 0) crumbs.push({ n: sec.vi, u: SITE + "/" + parts[0] + "/" });
  if (url !== "/" + (parts[0] || "") + "/" && canon !== crumbs[crumbs.length - 1].u) crumbs.push({ n: name, u: canon });
  const graph = [
    { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "Play Hub", alternateName: ["Nightplay", "nightplay.vn"], inLanguage: "vi" },
    { "@type": "WebPage", "@id": canon + "#page", url: canon, name: title, description: desc, inLanguage: lang, isPartOf: { "@id": SITE + "/#site" }, primaryImageOfPage: { "@type": "ImageObject", url: img, width: 1200, height: 630 } },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.n, item: c.u })) },
  ];
  if (gid) graph.push({ "@type": "VideoGame", name, url: canon, description: desc, image: img, applicationCategory: "Game", gamePlatform: "Web browser", playMode: "SinglePlayer", isAccessibleForFree: true, inLanguage: ["vi", "en"], publisher: { "@type": "Organization", name: "Play Hub", url: SITE + "/" } });
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  const loc = lang === "en" ? "en_US" : "vi_VN";
  let add = "";
  if (!/rel="canonical"/.test(h)) add += `<link rel="canonical" href="${canon}">\n`;
  if (!/name="description"/.test(h)) add += `<meta name="description" content="${esc(desc)}">\n`;
  add += `<meta property="og:type" content="website"><meta property="og:site_name" content="Play Hub"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${loc}">\n` +
    `<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(name)}">\n` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">\n` +
    `<script type="application/ld+json">${ld}</script>\n`;
  fs.writeFileSync(f, h.replace("</head>", add + "</head>")); return true;
}
function apply(dist) {
  let n = 0;
  const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "data" && !SKIP.test(r + "/")) walk(path.join(d, e.name), r); }
    else if (e.name.endsWith(".html") && !SKIP.test(r) && seo(dist, r)) n++;
  } };
  walk(dist, ""); return n;
}
module.exports = { apply };
if (require.main === module) console.log("SEO:", apply(path.join(__dirname, "..", "dist")), "trang");
