/* Sinh 3 trang môn x 2 ngôn ngữ: landing/hoc/<môn>/index.html + landing/en/hoc/<môn>/index.html (khuôn trang chủ: menu chung, màn Home, kệ, Thông tin thêm, chân trang chung).
   Chữ dài: scripts/learn/gen-landing-subjects.js (S) + gen-landing-text.js (L, đối chiếu trang cũ); riêng môn: scripts/hoc/subject-data/<môn>.js; thẻ lớp: grade-card.js.
   CSS: landing/lp/np-ui-*.css + landing/hoc/hoc-home.css + hoc-grade.css (+ hoc-web.css cho >=1200px).
   Chạy: node scripts/hoc/build-hoc-subject.js && node scripts/build-footer.js */
const fs = require("fs"), path = require("path");
const { shellHead, shellBody } = require("../build-nav-shell.js"), { ogSection } = require("../og-section.js");
const S = require("../learn/gen-landing-subjects.js"), L = require("../learn/gen-landing-text.js"), VID = require("../learn/gen-landing-video.js"), SPK = require("../learn/gen-landing-speak.js");
const { gradeCard, gradeTile } = require("./grade-card.js"), WEB = require("./web-blocks.js"), { worldsShelf } = require("./worlds-block.js"), WORLDS = require("./worlds-data.js");
const ROOT = path.join(__dirname, "..", "..", "landing"), BASE = "https://nightplay.vn";
const CUR = (() => { const w = {}; new Function("window", fs.readFileSync(path.join(ROOT, "..", "learn/content/curriculum.js"), "utf8"))(w); return w.LEARN_CURRICULUM; })();
const SLUGS = ["toan", "tieng-viet", "tieng-anh"], D = {}; SLUGS.forEach((s) => (D[s] = require("./subject-data/" + s + ".js")));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TX = {
  vi: { grades: "Chọn lớp", topicsT: "Chủ đề theo lớp", topicsS: "Bám chương trình GDPT 2018, chạm để xem từng chủ đề", view: "Xem", vidTile: "Xem 20 giây", vidT: "Xem thử 20 giây", info: "Thông tin thêm",
    heroS: (d) => `${d.name.vi} đi cùng bé`, next: (d) => `Xem ${d.name.vi}`, ctaH: "Vào học thử, không cần đăng ký trước", parents: "Dành cho phụ huynh", fb: "Góp ý cho chúng tôi", fbH: "/gop-y/", also: "Học thêm", gmore: (n) => `Xem chương trình Lớp ${n} trong ứng dụng`, play: "Phát video", snd: ["Tắt tiếng", "Bật tiếng"] },
  en: { grades: "Pick a grade", topicsT: "Topics by grade", topicsS: "Follows the 2018 curriculum, tap to see each topic", view: "View", vidTile: "Watch 20 s", vidT: "Watch for 20 seconds", info: "More information",
    heroS: (d) => `${d.name.en} learns alongside your child`, next: (d) => `Explore ${d.name.en}`, ctaH: "Try it now, no sign-up needed first", parents: "For parents", fb: "Send us feedback", fbH: "/en/feedback/", also: "Also", gmore: (n) => `See the Grade ${n} programme in the app`, play: "Play video", snd: ["Mute", "Unmute"] }
};
const mascotFix = (str, n) => String(str).split("Mít").join(n);
function page(l, sl) {
  const t = L[l], s = S[sl][l], d = D[sl], x = TX[l], pre = t.prefix, url = `${BASE}${pre}${sl}/`, ev = l === "en";
  const learn = `/learn/lop/index.html?subj=${d.key}&lang=${l}`, grade = (n) => `/learn/lop/index.html?grade=${n}&subj=${d.key}&lang=${l}`;
  const gr = CUR.subjects[d.key].grades, art = (k) => `/shared/art/learn/${d.dir}/${d.a}_${k}.svg`, st = `style="--t1:${d.t1};--t2:${d.t2}"`;
  const poster = `/hoc/shots/${d.key}-2.jpg`;
  const tiles = gr.map((g) => gradeTile(d.grades[g.grade - 1], g.grade, grade(g.grade), t.gradeLbl + g.grade)).join("")
    + `<a class="ui-tile gtile" ${st} href="#xem"><i><img class="vposter" src="${poster}" width="180" height="180" alt="" decoding="async"><span class="vtag" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></i><b>${x.vidTile}</b></a>`;
  const hero = `<a class="ui-hero" ${st} href="${learn}"><img class="hm" src="${art("happy")}" alt="" width="140" height="140"><b>${t.cta}</b><span>${esc(x.heroS(d))}</span></a>`;
  const topicCards = gr.map((g) => g.topics.map((tp, ti) => `<a class="ui-card tcard" style="--t1:${d.grades[g.grade - 1].c[0]};--t2:${d.grades[g.grade - 1].c[1]}" href="/learn/lop/chu-de.html?grade=${g.grade}&amp;subj=${d.key}&amp;topic=${encodeURIComponent(tp.id)}&amp;lang=${l}">`
    + `<i${g.optional ? ` class="opt" data-b="${t.opt}"` : tp.ready ? ` class="rd" data-b="${esc(t.ready)}"` : ""}><em aria-hidden="true">${g.grade}</em><img src="/shared/art/learn/icons/${d.grades[g.grade - 1].ic[ti % 3]}.svg" width="64" height="64" alt="" loading="lazy" decoding="async"></i><b>${esc(tp.name)}</b><small>${t.gradeLbl}${g.grade}</small></a>`).join("")).join("");
  const shelfTopics = `<section class="ui-shelf ${d.cls}" id="chude" aria-labelledby="h-chude"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-chude">${x.topicsT}</h2><p class="ui-shelf-s">${x.topicsS}</p><a class="ui-shelf-more" href="${learn}">${x.view}<span class="ui-sr"> ${x.topicsT}</span></a><div class="ui-rail">${topicCards}</div></div></section>`;
  const gameCards = s.games.map((g, i) => `<div class="ui-card mcard" style="--t1:${d.grades[i % 5].c[0]};--t2:${d.grades[i % 5].c[1]}"><i><span aria-hidden="true">${g[0]}</span></i><b>${esc(g[1])}</b><small>${esc(g[2])} ${esc(g[3])}</small></div>`).join("");
  const shelfGames = `<section class="ui-shelf" id="trochoi" aria-labelledby="h-tc"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-tc">${esc(s.gamesH)}</h2><p class="ui-shelf-s">${esc(s.gamesSub)}</p><div class="ui-rail five">${gameCards}</div></div></section>`;
  const vid = `<section class="ui-shelf" id="xem" aria-labelledby="h-xem"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-xem">${x.vidT}</h2><p class="ui-shelf-s">${esc(VID.V[sl][l][1])}</p><div class="ui-rail">${WEB.videoCard(sl, l, x.snd, x.play)}</div></div>${VID.ld(sl, l)}</section>`;
  /* Thông tin thêm: giữ hết chữ của trang cũ (cách học, gia sư, tính năng, chương trình từng lớp, ôn lên lớp 6, phụ huynh, an toàn, hỏi đáp, nguồn) */
  const li = (a) => a.map((y) => `<li>${esc(y)}</li>`).join(""), row = (id, ic, title, body) => `<details id="${id}" class="i-${ic}"><summary>${esc(title)}</summary>${body}</details>`;
  const lnk = (h, tx) => `<li><a href="${h}">${esc(tx)}</a></li>`;
  const chat = s.chat.map((m) => `<li><small>${m[0] === "ai" ? `${d.n} (${ev ? "tutor" : "gia sư"})` : t.kidLbl}</small>${esc(m[1])}</li>`).join("");
  const prog = gr.map((g) => `<h3>${t.gradeLbl}${g.grade}</h3>${g.focus && !ev ? `<p class="foc">${esc(g.focus)}</p>` : ""}<ul class="tlist">${g.topics.map((tp) => `<li><b>${esc(tp.name)}${g.optional ? ` (${t.opt})` : ""}${tp.ready ? ` (${esc(t.ready)})` : ""}</b><span>${esc(tp.sub[0])}</span></li>`).join("")}${lnk(grade(g.grade), x.gmore(g.grade))}</ul>`).join("");
  const faqs = [...s.faq, ...t.common_faq], faq = faqs.map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("");
  const others = d.other.map((o) => `<a class="ui-row i-sub" href="${pre}${o.slug}/">${esc(x.also)}: ${esc(D[o.slug].name[l])}</a>`).join("");
  const list = `<div class="ui-list"><p class="ui-list-h">${x.info}</p><div class="ui-group">`
    + row("cachhoc", "how", s.stepsH, `<p>${esc(s.lead)}</p><ol>${s.steps.map((y) => `<li><b>${esc(y[0])}</b>. ${esc(y[1])}</li>`).join("")}</ol><ul>${li(s.badges)}</ul><p>${t.slogan.map(esc).join(" ")}</p>`)
    + row("giasu", "chat", s.demoH, `<p>${esc(s.demoSub)}</p><ul>${li(s.demoPoints)}</ul><ul class="chat" aria-label="${t.ex}">${chat}</ul><p class="note">${t.ex}</p>`)
    + row("tinhnang", "feat", `${t.featTag}: ${t.featH}`, `<p>${esc(t.featSub)}</p><ul>${t.feats.map((f2) => `<li><b>${esc(mascotFix(f2[1], d.n))}</b>. ${esc(mascotFix(f2[2], d.n))}</li>`).join("")}</ul>`)
    + row("chuongtrinh", "map", t.mapH, `<p>${esc(t.mapSub.replace(/[:：]\s*[^:：]*$/, "."))}</p>${prog}<h3>${t.citeH}</h3><p>${esc(t.citeNote)}</p><ol>${t.cite.map((c) => `<li><a href="${c[1]}" target="_blank" rel="noopener noreferrer">${esc(c[0])}</a></li>`).join("")}</ol>`)
    + (s.exam ? row("luyenthi", "exam", `${t.exTag}: ${t.exH}`, `<p>${esc(t.exSub)}</p><ul>${t.exItems.map((y) => `<li><b>${esc(y[1])}</b>. ${esc(y[2])}</li>`).join("")}</ul>`) : "")
    + row("phuhuynh", "parent", t.parH, `<p>${esc(t.parSub)}</p><ul>${li(t.parPoints)}<li><b>${esc(t.timeH)}.</b> ${esc(t.timeP)}</li></ul><p><b>${esc(t.zaloHead)}</b>: ${esc(s.zalo)} <b>${esc(s.zaloTail)}</b> ${esc(s.zaloTip)}</p><ul class="bars">${s.bars.map((b) => `<li>${esc(b[0])}<span style="--p:${b[1]}%"></span></li>`).join("")}</ul><p class="note">${esc(t.zaloNote)}</p><ul class="tlist">${lnk(ev ? "/en/hoc/parents/" : "/hoc/phu-huynh/", x.parents)}</ul>`)
    + row("antoan", "safe", t.safeH, `<ul>${t.safe.map((y) => `<li><b>${esc(y[1])}</b>. ${esc(y[2])}</li>`).join("")}</ul>`)
    + (sl === "tieng-anh" ? row("noi", "chat", SPK.T[l].h, `<p>${esc(SPK.T[l].p)}</p><ul class="tlist">${lnk(SPK.T[l].href, SPK.T[l].btn)}</ul>`) : "")
    + others + row("hoi", "faq", t.faqH, `<div class="ui-faq">${faq}</div>`)
    + `<a class="ui-row i-fb" href="${x.fbH}">${x.fb}</a></div></div>`;
  const nxt = sl === "toan" ? D["tieng-viet"] : sl === "tieng-viet" ? D["tieng-anh"] : D["toan"];
  const wk = { toan: "vuon", "tieng-viet": "vuon-thu", "tieng-anh": "khu-cho" }[sl], wx = WEB.TX[l], mk = `/shared/art/learn/${d.dir}/${d.dir}_happy.svg`;
  const shots = WEB.SHOTS[sl].map((h) => [`/hoc/shots/${h[0]}.jpg`, h[1], h[2]]).concat([[`/lp/img/hoc/${WORLDS.W[wk].img}.webp`, WORLDS.W[wk].vi.name, WORLDS.W[wk].en.name]]);
  const dk = [WEB.hero({ hub: false, bg: `/shared/art/learn/bg/${d.subj}.svg`, h1: s.h1, lead: s.lead, href: learn, cta: wx.cta, parH: wx.parH, par: wx.par, mas: [mk],
      badges: [wx.pickG, `${gr.reduce((a, g) => a + g.topics.length, 0)} ${wx.c}`, `${s.games.length} ${wx.t}`] }),
    require("./world-banner.js").worldBanner(wk, l),
    WEB.gradeRow(d, l, grade, t.gradeLbl.trim(), "lop", wx.gradeK, wx.gradeT, wx.gradeS),
    require("./topic-tabs.js").topicTabs(gr, d, l, t.gradeLbl.trim(), (g2, tp) => `/learn/lop/chu-de.html?grade=${g2}&amp;subj=${d.key}&amp;topic=${encodeURIComponent(tp.id)}&amp;lang=${l}`),
    WEB.strip(shots, l, wx.shotK, wx.shotT, wx.shotS, learn, wx.cta), WEB.gameGrid(s.games, d, s.gamesH, s.gamesSub),
    WEB.steps(s.steps, l), WEB.videos([sl], l, x.snd, x.play, x.vidT, VID.V[sl][l][1]), WEB.parents(l)].join("\n");
  const jsonld = { "@context": "https://schema.org", "@type": "Course", name: s.title, description: s.desc, provider: { "@type": "Organization", name: "Play Hub", url: BASE + "/" }, inLanguage: l, educationalLevel: ev ? "Primary school" : "Tiểu học" };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) };
  const og = BASE + ogSection(url.slice(BASE.length)), alt = (k) => `${BASE}${L[k].prefix}${sl}/`;
  return `<!doctype html>
<html lang="${l}" data-app="hub">
<head>
<script src="/shared/guard.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(s.title)} | ${t.brand}</title>
<meta name="description" content="${esc(s.desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="vi" href="${alt("vi")}">
<link rel="alternate" hreflang="en" href="${alt("en")}">
<link rel="alternate" hreflang="x-default" href="${alt("vi")}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Night Play"><meta property="og:title" content="${esc(s.title)}"><meta property="og:description" content="${esc(s.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${og}">
<meta property="og:locale" content="${ev ? "en_US" : "vi_VN"}"><meta name="twitter:card" content="summary_large_image">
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
<link rel="stylesheet" href="/hoc/hoc-world-banner.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/hoc/hoc-topic-tabs.css" media="(min-width: 1200px)">
<link rel="stylesheet" href="/shared-nav/np-footer.css">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>
${shellHead("hoc")}
</head>
<body class="ui-page ${d.cls}" data-lang="${l}">
${shellBody(l, "hoc")}
<a class="skip" href="#main">${t.skip}</a>
<main id="main">
<div class="mb">
<section class="ui-home" id="top" ${st}><div class="ui-wrap"><h1>${s.h1}</h1><p class="ui-sub">${esc(s.kick)}</p>
<div class="ui-home-body">${hero}
<nav class="ui-tiles gtiles" aria-label="${esc(x.grades)}">${tiles}</nav></div></div></section>
${worldsShelf(l, [wk])}
${shelfTopics}
${shelfGames}
${vid}
</div>
<div class="dk">
${dk}
</div>
${list}
<div class="mb"><section class="ui-cta" aria-labelledby="h-cta"><div class="ui-wrap"><h2 id="h-cta">${esc(x.ctaH)}</h2><div class="ui-cta-in"><a class="btn pri" href="${learn}">${t.cta}</a><a class="ui-link" href="${pre}${nxt.slug}/">${esc(x.next(nxt))}</a></div></div></section></div>
<div class="dk">${WEB.endCta(x.ctaH, [`/shared/art/learn/${d.dir}/${d.dir}_happy.svg`], [learn, t.cta], [`${pre}${nxt.slug}/`, x.next(nxt)])}</div>
</main>
<!--np-footer:start-->
<!--np-footer:end-->
<script src="/shared/site.js" defer></script>
<script src="/hoc/hoc-topic-tabs.js" defer></script>
<script src="/hoc/vid.js" defer></script>
<script src="/lp/home.js" defer></script>
<script src="/lp/home-hover.js" defer></script>
<script src="/shared-nav/np-footer.js" defer></script>
</body>
</html>
`;
}
for (const l of ["vi", "en"]) for (const sl of SLUGS) {
  const p = path.join(ROOT, l === "vi" ? "hoc" : "en/hoc", sl, "index.html"); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, page(l, sl));
}
console.log("hoc subjects -> 3 môn x vi + en");
