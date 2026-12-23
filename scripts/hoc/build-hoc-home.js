/* Sinh landing/hoc/index.html + landing/en/hoc/index.html (trang Học Vui kiểu trang chủ: menu chung, màn Home, kệ lớp, Thông tin thêm, chân trang chung).
   Dữ liệu chữ: hoc-home-data.js. Component: landing/lp/np-ui-*.css, riêng trang: landing/hoc/hoc-home.css.
   Chạy: node scripts/hoc/build-hoc-home.js && node scripts/build-footer.js  (menu: shellHead/shellBody của build-nav-shell.js) */
const fs = require("fs"), path = require("path");
const { T, SUBJ } = require("./hoc-home-data.js"), { gradeCard } = require("./grade-card.js"), WEB = require("./web-blocks.js"), { worldsShelf } = require("./worlds-block.js"), WORLDS = require("./worlds-data.js"), VID = require("../learn/gen-landing-video.js"), GS = require("../learn/gen-landing-subjects.js");
const CUR = (() => { const w = {}; new Function("window", require("fs").readFileSync(path.join(__dirname, "..", "..", "learn/content/curriculum.js"), "utf8"))(w); return w.LEARN_CURRICULUM; })();
const TOPICS = Object.values(CUR.subjects).reduce((a, s) => a + s.grades.reduce((b, g) => b + g.topics.length, 0), 0);
const D = {}; ["toan", "tieng-viet", "tieng-anh"].forEach((k) => (D[k] = require("./subject-data/" + k + ".js")));
const SLUG = { toan: "toan", viet: "tieng-viet", anh: "tieng-anh" };
const { shellHead, shellBody } = require("../build-nav-shell.js");
const ROOT = path.join(__dirname, "..", "..", "landing");
const A = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const art = (d, a, n) => `/shared/art/learn/${d}/${a}_${n}.svg`;
function page(L) {
  const S = SUBJ(L), ev = L.lang === "en", st = (s) => `style="--t1:${s.t1};--t2:${s.t2}"`;
  const tiles = S.map((s) => `<a class="ui-tile ${s.k}" ${st(s)} href="${s.href}"><i><img src="${art(s.dir, s.a, "happy")}" width="160" height="160" alt=""></i><b>${s.name}</b></a>`).join("");
  const shelves = S.map((s) => `<section class="ui-shelf ${s.k}" id="${s.id}" aria-labelledby="h-${s.id}"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-${s.id}">${s.name}</h2><p class="ui-shelf-s">${s.tag}</p>`
    + `<a class="ui-shelf-more" href="${s.href}">${L.view}<span class="ui-sr"> ${s.name}</span></a><div class="ui-rail five">`
    + [1, 2, 3, 4, 5].map((g) => gradeCard(D[SLUG[s.id]].grades[g - 1], g, L.lang, `/learn/lop/index.html?grade=${g}&amp;subj=${s.subj}&amp;lang=${L.lang}`, `${L.lop} ${g}`, true)).join("")
    + `</div></div></section>`).join("\n");
  const vid = `<section class="ui-shelf" id="xem" aria-labelledby="h-xem"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-xem">${L.vidT}</h2><p class="ui-shelf-s">${L.vidS}</p><div class="ui-rail vids">${["toan", "tieng-viet", "tieng-anh"].map((k) => WEB.videoCard(k, L.lang, L.snd, L.play)).join("")}</div></div>${["toan", "tieng-viet", "tieng-anh"].map((k) => VID.ld(k, L.lang)).join("")}</section>`;
  const li = (a) => a.map((x) => `<li><b>${x[0] ? x[0] + " " : ""}${x[1]}</b>. ${x[2]}</li>`).join("");
  const row = (id, ic, t, body) => `<details id="${id}" class="i-${ic}"><summary>${t}</summary>${body}</details>`;
  const faq = L.faqs.map((q) => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("");
  const list = `<div class="ui-list"><p class="ui-list-h">${L.info}</p><div class="ui-group">`
    + row("cachhoc", "how", L.how, `<ol>${L.howItems.map((x) => `<li><b>${x[0]}</b>. ${x[1]}</li>`).join("")}</ol><p>${L.slogans.join(" ")}</p>`)
    + row("tinhnang", "feat", L.feat, `<p>${L.featIntro}</p><ul>${li(L.feats)}</ul>`)
    + row("antoan", "safe", L.safe, `<ul>${li(L.safes)}</ul>`)
    + `<a class="ui-row i-parent" href="${L.parents}">${ev ? "For parents" : "Dành cho phụ huynh"}</a>`
    + row("hoi", "faq", L.faqH, `<div class="ui-faq">${faq}</div>`)
    + row("nguon", "src", L.src, `<p>${L.srcIntro}</p><ol>${L.srcs.map((x) => `<li><a href="${x[1]}" target="_blank" rel="noopener noreferrer">${x[0]}</a></li>`).join("")}</ol>`)
    + `<a class="ui-row i-fb" href="${L.fb}">${L.feedback}</a></div></div>`;
  const x = WEB.TX[L.lang], pre = L.pre, sh = (k, i) => [`/hoc/shots/${WEB.SHOTS[k][i][0]}.jpg`, WEB.SHOTS[k][i][1], WEB.SHOTS[k][i][2]];
  const dk = [WEB.hero({ hub: true, bg: Object.values(D).map((d) => `/shared/art/learn/bg/${d.subj}.svg`), h1: L.h1, lead: L.desc.split(/(?<=\.)\s/)[0], href: L.start, cta: x.cta, parH: x.parH, par: x.par, badges: [`3 ${x.m}`, x.pickG, `${TOPICS} ${x.c}`], mas: Object.values(D).map((d) => `/shared/art/learn/${d.dir}/${d.dir}_happy.svg`) }),
    WEB.subjectWorlds(D, GS, L.lang, pre), WEB.worldCards(WORLDS.W, WORLDS.TX, L.lang, ["vuon", "vuon-thu", "khu-cho"], false),
    ...["toan", "tieng-viet", "tieng-anh"].map((k, i) => { const d = D[k]; return WEB.gradeRow(d, L.lang, (g) => `/learn/lop/index.html?grade=${g}&amp;subj=${d.key}&amp;lang=${L.lang}`, L.lop, "lop-" + k, d.name[L.lang], d.tag[L.lang], i === 0 ? x.gradeS : ""); }),
    WEB.strip([sh("toan", 1), sh("tieng-viet", 1), sh("tieng-anh", 0), sh("tieng-anh", 2)], L.lang, x.shotK, x.shotT, x.shotS, L.start, x.cta),
    WEB.steps(L.howItems, L.lang), WEB.videos(["toan", "tieng-viet", "tieng-anh"], L.lang, L.snd, L.play, L.vidT, L.vidS), WEB.parents(L.lang)].join("\n");
  const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: L.jsonName, description: L.desc, inLanguage: L.lang, isPartOf: { "@type": "WebSite", name: "Night Play", url: "https://nightplay.vn/" } };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: L.faqs.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) };
  const hero = `<a class="ui-hero" style="--t1:#7b5cff;--t2:#2a1a7a" href="${L.start}"><img class="h1" src="${art("math", "math", "happy")}" alt="" width="120" height="120"><img class="h2" src="${art("vietnamese", "vietnamese", "happy")}" alt="" width="120" height="120"><img class="h3" src="${art("english", "english", "happy")}" alt="" width="120" height="120"><b>${L.heroT}</b><span>${L.heroS}</span></a>`;
  return `<!doctype html>
<html lang="${L.lang}" data-app="hub">
<head>
<script src="/shared/guard.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${L.title}</title>
<meta name="description" content="${A(L.desc)}">
<link rel="canonical" href="${L.canon}">
<link rel="alternate" hreflang="vi" href="https://nightplay.vn/hoc/">
<link rel="alternate" hreflang="en" href="https://nightplay.vn/en/hoc/">
<link rel="alternate" hreflang="x-default" href="https://nightplay.vn/hoc/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Night Play"><meta property="og:title" content="${A(L.title)}"><meta property="og:description" content="${A(L.desc)}"><meta property="og:url" content="${L.canon}"><meta property="og:image" content="${L.og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${L.og}"><meta property="og:locale" content="${L.locale}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F6F4F1" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#12141F" media="(prefers-color-scheme: dark)">
<meta name="np-glass" content="1">
<link rel="icon" type="image/svg+xml" sizes="any" href="/shared/favicon.svg">
<script src="/lp/np-ui-boot.js"></script>
<link rel="preload" href="/shared/fonts/inter-var-latin-vi.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/shared/fonts.css">
<link rel="stylesheet" href="/shared-nav/np-nav.css">
<link rel="stylesheet" href="/shared-nav/np-nav-glass.css">
<link rel="stylesheet" href="/lp/np-ui-base.css">
<link rel="stylesheet" href="/lp/np-ui-glass.css">
<link rel="stylesheet" href="/lp/np-ui-home.css">
<link rel="stylesheet" href="/lp/np-ui-shelf.css">
<link rel="stylesheet" href="/lp/np-ui-list.css">
<link rel="stylesheet" href="/hoc/vid.css">
<link rel="stylesheet" href="/hoc/hoc-home.css">
<link rel="stylesheet" href="/hoc/hoc-grade.css">
<link rel="stylesheet" href="/hoc/hoc-worlds.css">
<link rel="stylesheet" href="/lp/home-base.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/lp/home-worlds.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/lp/home-sections.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/lp/home-hover.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/hoc/hoc-web.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/shared-nav/np-footer.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>
${shellHead("hoc")}
</head>
<body class="ui-page" data-lang="${L.lang}">
${shellBody(L.lang, "hoc")}
<a class="skip" href="#main">${L.skip}</a>
<main id="main">
<div class="mb">
<section class="ui-home hub" id="top"><div class="ui-wrap"><h1>${L.h1}</h1><p class="ui-sub">${L.sub}</p>
<div class="ui-home-body">${hero}
<nav class="ui-tiles" aria-label="${A(L.tilesH)}">${tiles}</nav></div></div></section>
${worldsShelf(L.lang, ["vuon", "vuon-thu", "khu-cho"])}
${shelves}
${vid}
</div>
<div class="dk">
${dk}
</div>
${list}
<div class="mb"><section class="ui-cta" aria-labelledby="h-cta"><div class="ui-wrap"><h2 id="h-cta">${L.ctaH}</h2><div class="ui-cta-in"><a class="btn pri" href="${L.start}">${L.ctaB}</a><a class="ui-link" href="${L.other}">${L.otherL}</a></div></div></section></div>
<div class="dk">${WEB.endCta(L.ctaH, Object.values(D).map((d) => `/shared/art/learn/${d.dir}/${d.dir}_happy.svg`), [L.start, L.ctaB], [L.other, L.otherL])}</div>
</main>
<!--np-footer:start-->
<!--np-footer:end-->
<script src="/shared/site.js" defer></script>
<script src="/hoc/vid.js" defer></script>
<script src="/lp/home.js" defer></script>
<script src="/lp/home-hover.js" defer></script>
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
fs.writeFileSync(path.join(ROOT, "hoc/index.html"), page(T.vi)); fs.writeFileSync(path.join(ROOT, "en/hoc/index.html"), page(T.en)); console.log("hoc home -> vi + en");
