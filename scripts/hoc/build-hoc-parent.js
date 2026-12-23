/* Sinh /hoc/phu-huynh/ + /en/hoc/parents/ (trang phụ huynh Học Vui kiểu trang chủ: menu chung, màn Home, hàng icon, Thông tin thêm, chân trang chung).
   Chữ chính: scripts/learn/gen-landing-hub-text.js (PAR, đúng trang cũ). CSS: lp/np-ui-*.css + hoc/hoc-parent.css (+ hoc-web.css, home-*.css >=1200px). Ảnh: landing/hoc/shots/parent-*.jpg (chụp thật, dữ liệu mẫu).
   Chạy: node scripts/hoc/build-hoc-parent.js && node scripts/build-footer.js */
const fs = require("fs"), path = require("path");
const U = require("./ui-head.js"), { esc } = U, WEB = require("./web-blocks.js"), { ogSection } = require("../og-section.js");
const { PAR } = require("../learn/gen-landing-hub-text.js");
const ROOT = path.join(__dirname, "..", "..", "landing"), BASE = "https://nightplay.vn";
const DIRS = [["math", "toan"], ["vietnamese", "viet"], ["english", "anh"]], BG = ["toan", "tviet", "tanh"];
const mas = (d) => `/shared/art/learn/${d}/${d}_happy.svg`;
const X = {
  vi: { pre: "", slug: "/hoc/phu-huynh/", heroS: "Có cổng người lớn, bé không vào nhầm", tilesH: "Trang phụ huynh trong app", sample: "mẫu", t1: "Bản tin tuần", t2: "Số câu mỗi ngày",
    shotAlt: ["Trang phụ huynh: bản tin tuần của bé (dữ liệu mẫu)", "Trang phụ huynh: biểu đồ số câu mỗi ngày (dữ liệu mẫu)"], info: "Thông tin thêm", badges: ["Cổng người lớn", "Hẹn giờ 15–90 phút", "Dữ liệu trên thiết bị"],
    ctaH: "Biết bé đang học thế nào", back: "Về Học Vui", hoc: "/hoc/", fb: "Góp ý cho chúng tôi", fbH: "/gop-y/", shotK: "Trang phụ huynh thật", shotT: "Bố mẹ thấy gì trong app", shotS: "Ảnh chụp từ ứng dụng, dùng dữ liệu mẫu.", learn: "/learn/lop/index.html?lang=vi", open: "/learn/parent/index.html?lang=vi" },
  en: { pre: "/en", slug: "/en/hoc/parents/", heroS: "Behind an adult gate, so kids do not wander in", tilesH: "The parent area in the app", sample: "sample", t1: "Weekly summary", t2: "Questions per day",
    shotAlt: ["Parent page: weekly summary (sample data)", "Parent page: questions per day chart (sample data)"], info: "More information", badges: ["Adult gate", "15–90 min daily timer", "Data stays on device"],
    ctaH: "Know how your child is doing", back: "Back to Fun Learning", hoc: "/en/hoc/", fb: "Send us feedback", fbH: "/en/feedback/", shotK: "The real parent area", shotT: "What parents see in the app", shotS: "Screenshots from the app, using sample data.", learn: "/learn/lop/index.html?lang=en", open: "/learn/parent/index.html?lang=en" }
};
const COL = [["#3DD6A0", "#0F8A66"], ["#60A5FA", "#1D4ED8"], ["#FFB020", "#C2410C"], ["#7b5cff", "#3a22a8"], ["#f472b6", "#be185d"], ["#22d3ee", "#0e7490"]];
const rows = (a, off) => `<div class="ui-rows">${a.map((x, i) => `<div class="ui-prow" style="--t1:${COL[(i + off) % 6][0]};--t2:${COL[(i + off) % 6][1]}"><i aria-hidden="true">${x[0]}</i><div><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></div></div>`).join("")}</div>`;
const shelf = (id, h, s, inner) => `<section class="ui-shelf ui-flow" id="${id}" aria-labelledby="h-${id}"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-${id}">${esc(h)}</h2>${s ? `<p class="ui-shelf-s">${esc(s)}</p>` : ""}${inner}</div></section>`;
const pcards = (a, off, c) => `<div class="pgrid c${c || 3}">${a.map((x, i) => `<article class="pcard glass rv" style="--i:${i % 3}"><span class="pi" aria-hidden="true">${x[0]}</span><div><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></div></article>`).join("")}</div>`;
function page(l) {
  const h = PAR[l], x = X[l], ev = l === "en", url = BASE + x.slug, o = l === "vi" ? "en" : "vi", ourl = BASE + X[o].slug, S = (n) => `/hoc/shots/parent-${l}-${n}.jpg`;
  const head = (id, k, t, s) => WEB.head(id, k, t, s);
  const tiles = [1, 2].map((n) => `<a class="ui-tile ptile" style="--t1:${COL[n - 1][0]};--t2:${COL[n - 1][1]}" href="${x.open}"><i><img src="${S(n)}" width="195" height="360" alt="${esc(x.shotAlt[n - 1])}" loading="lazy" decoding="async"></i><b>${x["t" + n]} <small>(${x.sample})</small></b></a>`).join("")
    + `<a class="ui-tile" style="--t1:#7b5cff;--t2:#2a1a7a" href="${x.learn}"><i><img src="${mas("math")}" width="160" height="160" alt=""></i><b>${esc(h.try)}</b></a>`;
  const hero = `<a class="ui-hero" style="--t1:#7b5cff;--t2:#2a1a7a" href="${x.open}"><img class="h1" src="${mas("math")}" alt="" width="120" height="120"><img class="h2" src="${mas("vietnamese")}" alt="" width="120" height="120"><img class="h3" src="${mas("english")}" alt="" width="120" height="120"><b>${esc(h.open)}</b><span>${esc(x.heroS)}</span></a>`;
  const mb = `<div class="mb"><section class="ui-home" id="top"><div class="ui-wrap"><h1>${h.h1}</h1><p class="ui-sub">${esc(h.kick)}</p><div class="ui-home-body">${hero}<nav class="ui-tiles" aria-label="${esc(x.tilesH)}">${tiles}</nav></div></div></section>`
    + shelf("tinhnang", h.featH, h.featSub, rows(h.feats, 0)) + shelf("phuhuynh", h.timeH, h.timeSub, rows(h.time, 1))
    + shelf("antoan", h.privH, "", rows(h.priv, 2) + `<aside class="ui-note"><h3>${esc(h.soon)}</h3><p>${esc(h.soonP)}</p></aside>`) + `</div>`;
  const dk = `<div class="dk">${WEB.hero({ hub: false, bg: BG.map((b) => `/shared/art/learn/bg/${b}.svg`), h1: h.h1, lead: h.lead, href: x.open, cta: h.open, parH: x.learn, par: h.try, badges: x.badges, mas: [mas("math")] })}`
    + WEB.sec("tinhnang-web", "alt", head("tf", h.kick, h.featH, h.featSub) + pcards(h.feats, 0))
    + WEB.sec("man-hoc", "vt-sec", head("man", x.shotK, x.shotT, x.shotS) + `<div class="pshots"><img class="rv" src="${S(1)}" width="195" height="360" alt="${esc(x.shotAlt[0])}" loading="lazy" decoding="async"><img class="rv" src="${S(2)}" width="195" height="360" alt="${esc(x.shotAlt[1])}" loading="lazy" decoding="async"></div>`)
    + WEB.sec("hen-gio", "alt", head("tt", "", h.timeH, h.timeSub) + pcards(h.time, 1))
    + WEB.sec("du-lieu", "", head("pv", "", h.privH, "") + pcards(h.priv, 2, 2) + `<aside class="cite rv"><h3>${esc(h.soon)}</h3><p>${esc(h.soonP)}</p></aside>`)
    + WEB.endCta(h.kick, DIRS.map((d) => mas(d[0])), [x.open, h.open], [x.learn, h.try]) + `</div>`;
  const faq = h.faq.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("");
  const list = `<div class="ui-list" id="hoi"><p class="ui-list-h">${x.info}</p><div class="ui-group"><details class="i-faq"><summary>${esc(h.faqH)}</summary><div class="ui-faq">${faq}</div></details>`
    + `<a class="ui-row i-feat" href="${x.learn}">${esc(h.try)}</a><a class="ui-row i-how" href="${x.hoc}">${esc(x.back)}</a><a class="ui-row i-fb" href="${x.fbH}">${x.fb}</a></div></div>`;
  const cta = `<div class="mb"><section class="ui-cta" aria-labelledby="h-cta"><div class="ui-wrap"><h2 id="h-cta">${esc(x.ctaH)}</h2><div class="ui-cta-in"><a class="btn pri" href="${x.open}">${esc(h.open)}</a><a class="ui-link" href="${x.learn}">${esc(h.try)}</a></div></div></section></div>`;
  const ld = { "@context": "https://schema.org", "@type": "WebPage", name: h.title, description: h.desc, inLanguage: l, isPartOf: { "@type": "WebSite", name: "Night Play", url: BASE + "/" } };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: h.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) };
  return U.doc({ lang: l, title: h.title, desc: h.desc, canon: url, og: BASE + ogSection(x.slug), alts: [[l, url], [o, ourl], ["x-default", BASE + X.vi.slug]], active: "hoc", bodyCls: "hoc-parent",
    css: ["/hoc/hoc-home.css", "/hoc/hoc-grade.css", "/hoc/hoc-parent.css"], cssWeb: ["/hoc/hoc-web.css", "/hoc/hoc-parent-web.css"], ld: [ld, faqLd], js: ["/lp/home.js", "/lp/home-hover.js"], body: [mb, dk, list, cta].join("\n") });
}
for (const l of ["vi", "en"]) { const p = path.join(ROOT, l === "vi" ? "hoc/phu-huynh" : "en/hoc/parents", "index.html"); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, page(l)); }
console.log("hoc parent -> vi + en");
