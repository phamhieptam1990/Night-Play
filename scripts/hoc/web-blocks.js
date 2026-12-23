/* Khối WEB (>=1200px) của /hoc/ và 3 trang môn, dựng bằng CHÍNH các lớp của trang chủ (lp/home-base|worlds|sections|hover.css):
   .hero, .sec + .kick/h2/.sub, .worlds/.world, .vt-sec/.vt-strip/.vt-shot, .games/.gcard, .pgrid/.pcard, .feat/.pic/.pts, .endcta, hiện dần .rv.
   Ẩn ở điện thoại/iPad (hoc-grade.css: .dk {display:none}); hiện ở >=1200 (hoc-web.css). Phần riêng của trang chỉ ở landing/hoc/hoc-web.css. */
const VID = require("../learn/gen-landing-video.js"), { gradeArt } = require("./grade-card.js");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const mas = (d) => `/shared/art/learn/${d.dir}/${d.dir}_happy.svg`, bg = (d) => `/shared/art/learn/bg/${d.subj}.svg`, ico = (n) => `/shared/art/learn/icons/${n}.svg`;
const st = (d, i) => `style="${i === undefined ? "" : `--i:${i};`}--t1:${d.t1 || d.c[0]};--t2:${d.t2 || d.c[1]}"`;
/* ảnh chụp THẬT màn học (app Học Vui), 3 ảnh mỗi môn; chú thích đúng với ảnh */
const SHOTS = {
  toan: [["toan-1", "Quy luật số", "Number pattern"], ["toan-2", "So sánh", "Compare"], ["toan-3", "Đúng hay sai", "True or false"]],
  "tieng-viet": [["tviet-1", "Xếp từ thành câu", "Order words into a sentence"], ["tviet-2", "Bắn bong bóng", "Balloon pop"], ["tviet-3", "Viết câu", "Write a sentence"]],
  "tieng-anh": [["tanh-1", "Nghe, chọn hình", "Listen, pick the picture"], ["tanh-2", "Ghép chữ", "Build the word"], ["tanh-3", "Nghe, chọn số", "Listen, pick the number"]]
};
const TX = {
  vi: { cta: "Vào học thử", par: "Dành cho phụ huynh", parH: "/hoc/phu-huynh/", try: "Học thử", m: "môn", c: "chủ đề", t: "kiểu trò chơi", g: "lớp",
    pickK: "Ba người bạn", pickT: "Chọn môn của bé", pickG: "Lớp 1–5", gradeK: "Lớp 1–5", gradeT: "Chọn lớp của bé", gradeS: "Mỗi lớp có chủ đề riêng, bám chương trình GDPT 2018.", topK: "Chủ đề", topT: "Chủ đề theo lớp", topS: "Chạm vào chủ đề để vào học.",
    shotK: "Màn học thật", shotT: "Bé học thế này đây", shotS: "Ảnh chụp từ ứng dụng: chạm, ghép, nghe, viết ngay trên màn hình.", howK: "Cách học", howT: "Bé học thế nào", vidK: "Xem thử", parK: "Dành cho bố mẹ", parT: "Bố mẹ yên tâm, bé tự học",
    parCards: [["Cổng người lớn", "Trang phụ huynh nằm sau cổng người lớn, bé không vào nhầm."], ["Hẹn giờ học", "Bố mẹ tự cài thời gian học mỗi ngày. Hết giờ, app dừng và nhắc bé nghỉ."], ["Báo cáo tiến độ", "Cho thấy bé vững phần nào, yếu phần nào, kèm gợi ý kèm con tại nhà."]],
    pAlt1: "Trang phụ huynh: bản tin tuần của bé (dữ liệu mẫu)", pAlt2: "Trang phụ huynh: biểu đồ số câu mỗi ngày (dữ liệu mẫu)", shotAlt: "Màn học thật", more: "Xem môn", infoH: "Thông tin thêm" },
  en: { cta: "Try it now", par: "For parents", parH: "/en/hoc/parents/", try: "Try it", m: "subjects", c: "topics", t: "game types", g: "grades",
    pickK: "Three friends", pickT: "Pick your subject", pickG: "Grades 1–5", gradeK: "Grades 1–5", gradeT: "Pick your grade", gradeS: "Each grade has its own topics, following Vietnam's 2018 curriculum.", topK: "Topics", topT: "Topics by grade", topS: "Tap a topic to start learning.",
    shotK: "Real lesson screens", shotT: "This is how kids learn", shotS: "Screenshots from the app: tap, match, listen, write right on the screen.", howK: "How it works", howT: "How kids learn", vidK: "Watch", parK: "For parents", parT: "Parents relax, kids learn on their own",
    parCards: [["Adult gate", "The parent area sits behind an adult gate, so kids do not wander in."], ["Daily time limit", "Parents set the daily study time. When it ends, the app pauses and tells your child to rest."], ["Progress report", "Shows what your child is solid on and what is weak, with tips for practising at home."]],
    pAlt1: "Parent page: weekly summary (sample data)", pAlt2: "Parent page: questions per day chart (sample data)", shotAlt: "Real lesson screen", more: "Explore", infoH: "More information" }
};
const head = (id, k, h, s) => `<p class="kick rv">${esc(k)}</p><h2 id="h-${id}" class="rv">${h}</h2>${s ? `<p class="sub rv">${esc(s)}</p>` : ""}`;
const sec = (id, cls, inner) => `<section class="sec ${cls}" id="${id}" aria-labelledby="h-${id}"><div class="wrap">${inner}</div></section>`;
const badges = (a) => `<ul class="badges">${a.map((x) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc(x)}</li>`).join("")}</ul>`;
/* hero kiểu trang chủ (ảnh nền + lớp phủ tối + chữ trắng + 2 nút + huy hiệu) kèm linh vật nổi bên phải */
function hero(o) {
  return `<section class="hero${o.hub ? "" : " sm"}" id="top" aria-labelledby="hHero"><div class="hero-bg">${[].concat(o.bg).map((b) => `<img src="${b}" alt="" width="400" height="800" decoding="async">`).join("")}</div>`
    + `<div class="wrap hero-in"><h1 id="hHero">${o.h1}</h1><p class="lead">${esc(o.lead)}</p><div class="cta"><a class="btn pri" href="${o.href}">${o.cta}</a><a class="btn ghost" href="${o.parH}">${o.par}</a></div>${badges(o.badges)}</div>`
    + `<div class="hmas" aria-hidden="true">${o.mas.map((m) => `<img src="${m}" alt="" width="360" height="360" decoding="async">`).join("")}</div><span class="scrollhint" aria-hidden="true"></span></section>`;
}
/* thẻ .world: ảnh nền + nhãn + tên + 1 câu; thẻ môn có linh vật (.wm) */
const world = (i, o) => `<a class="world rv" style="--i:${i};--t1:${o.t1};--t2:${o.t2}" href="${esc(o.href)}"><img src="${o.img}" width="1000" height="750" alt="${esc(o.alt)}" loading="lazy" decoding="async">${o.m ? `<img class="wm" src="${o.m}" alt="" width="260" height="260" loading="lazy" decoding="async">` : ""}`
  + `<span class="tag">${esc(o.tag)}</span><h3>${esc(o.name)}</h3><p>${esc(o.p)}</p>${o.ic || ""}<span class="wgo">${esc(o.go)}<span class="ui-sr"> ${esc(o.name)}</span></span></a>`;
function subjectWorlds(D, S, l, pre) {
  const x = TX[l];
  return sec("mon", "", head("mon", x.pickK, x.pickT, "") + `<div class="worlds w3 sj">${["toan", "tieng-viet", "tieng-anh"].map((s, i) => { const d = D[s]; return world(i, { t1: d.t1, t2: d.t2, href: `${pre}/hoc/${s}/`, img: bg(d), m: mas(d), alt: "", tag: x.pickG, name: d.name[l], p: S[s][l].lead, go: x.more }); }).join("")}</div>`);
}
function worldCards(W, WT, l, keys, one) {
  const t = WT[l];
  const cards = keys.map((k, i) => { const w = W[k], v = w[l];
    return world(i, { t1: w.t1, t2: w.t2, href: w.href(l), img: `/lp/img/hoc/${w.img}.webp`, alt: v.alt, tag: v.plus, name: v.name, p: v.hook, go: t.go,
      ic: `<span class="wic" aria-hidden="true">${w.ic.map((g) => `<span><i><img src="${ico(g[0])}" width="48" height="48" alt="" loading="lazy" decoding="async"></i>${esc(l === "en" ? g[2] : g[1])}</span>`).join("")}</span>` }); }).join("");
  const k = l === "en" ? "Worlds" : "Thế giới", h = one ? t.one(W[keys[0]][l].name) : t.t;
  return sec("the-gioi", one ? "alt" : "", head("tg", k, h, t.s) + `<div class="worlds w3${one ? " one" : ""}">${cards}</div>`);
}
/* 5 ô lớp: icon + số lớp nhỏ + mô tả thật; mỗi ô màu/hình riêng */
function gradeRow(d, l, href, label, id, k, h, s) {
  const cards = d.grades.map((g, i) => `<a class="gcard rv" ${st(g, i)} href="${href(i + 1)}">${gradeArt(g, i + 1, true)}<b>${label} ${i + 1}</b><small>${esc(g.s[l])}</small></a>`).join("");
  return sec(id, "alt", head(id, k, h, s) + `<div class="games g5">${cards}</div>`);
}
function strip(items, l, k, h, s, href, cta) {
  const sh = items.map((it, i) => `<a class="vt-shot rv" style="--i:${i}" href="${href}"><img src="${it[0]}" width="195" height="360" alt="${esc(TX[l].shotAlt)}: ${esc(l === "en" ? it[2] : it[1])}" loading="lazy" decoding="async"><span>${esc(l === "en" ? it[2] : it[1])}</span></a>`).join("");
  return sec("man-hoc", "vt-sec", head("man", k, h, s) + `<div class="vt-strip s4">${sh}</div><a class="btn pri rv" href="${href}">${cta}</a>`);
}
const steps = (st2, l) => sec("cach-hoc", "alt", head("how", TX[l].howK, TX[l].howT, "") + `<div class="pgrid c3">${st2.slice(0, 3).map((s, i) => `<article class="pcard glass rv" style="--i:${i}"><span class="pi" aria-hidden="true">${["🚀", "💡", "⭐"][i]}</span><div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div></article>`).join("")}</div>`);
function parents(l) {
  const x = TX[l], ic = ["🔒", "⏱", "📈"];
  return sec("phu-huynh", "", `<div class="feat flip"><div class="pic wp rv"><img src="/hoc/shots/parent-${l}-1.jpg" width="195" height="360" loading="lazy" decoding="async" alt="${esc(x.pAlt1)}"><img src="/hoc/shots/parent-${l}-2.jpg" width="195" height="360" loading="lazy" decoding="async" alt="${esc(x.pAlt2)}"></div>`
    + `<div class="copy">${head("par", x.parK, x.parT, "")}<ul class="pts rv">${x.parCards.map((c) => `<li><b>${esc(c[0])}.</b> ${esc(c[1])}</li>`).join("")}</ul><a class="btn pri rv" href="${x.parH}">${x.par}</a></div></div>`);
}
/* chủ đề theo lớp (trang môn): 5 cột, mỗi chủ đề là liên kết vào học */
function topics(gr, l, label, link) {
  const x = TX[l];
  return sec("chu-de", "", head("cd", x.topK, x.topT, x.topS) + `<div class="tcols">${gr.map((g, i) => `<div class="tcol rv" style="--i:${i}"><h3>${label} ${g.grade}</h3><ul>${g.topics.map((tp) => `<li><a href="${link(g.grade, tp)}">${esc(tp.name)}</a></li>`).join("")}</ul></div>`).join("")}</div>`);
}
/* trò chơi của môn (thẻ không liên kết: chỉ giới thiệu kiểu chơi) */
const gameGrid = (games, d, h, sub) => sec("tro-choi", "alt", head("tc", "", h, sub).replace(/<p class="kick[^>]*><\/p>/, "") + `<div class="games g5">${games.map((g, i) => `<div class="gcard rv" ${st(d.grades[i % 5], i)}><span class="ge" aria-hidden="true">${g[0]}</span><b>${esc(g[1])}</b><small>${esc(g[2])} ${esc(g[3])}</small></div>`).join("")}</div>`);
const endCta = (h, mascots, a, b) => `<section class="sec endcta"><div class="wrap"><div class="wc-end" aria-hidden="true">${mascots.map((m) => `<img src="${m}" alt="" width="150" height="150" loading="lazy" decoding="async">`).join("")}</div><h2 class="rv">${esc(h)}</h2><div class="cta-row rv"><a class="btn pri" href="${a[0]}">${a[1]}</a><a class="btn ghost" href="${b[0]}">${b[1]}</a></div></div></section>`;
/* thẻ video (poster = ảnh thật màn học, sáng; tiêu đề dưới video) */
function videoCard(id, l, snd, play) {
  const f = `/hoc/video/${VID.FILE[id]}-${l}`, [name] = VID.V[id][l], k = { toan: "toan", "tieng-viet": "tviet", "tieng-anh": "tanh" }[id], poster = `/hoc/shots/${k}-2.jpg`;
  return `<div class="ui-card vid"><i class="vscr" data-click><video class="vid" data-vid="${f}.mp4${VID.ver(f + ".mp4")}" poster="${poster}" width="720" height="1480" muted playsinline loop preload="none" aria-label="${esc(name)}"></video>`
    + `<button class="vplay" type="button" aria-label="${esc(play)}"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button>`
    + `<button class="vsnd" type="button" data-on="${esc(snd[0])}" data-off="${esc(snd[1])}" aria-label="${esc(snd[1])}" aria-pressed="false"><span aria-hidden="true">🔇</span></button></i><b>${esc(name.replace(/:.*$/, ""))}</b></div>`;
}
const videos = (ids, l, snd, play, h, s) => sec("xem-dk", "", head("xemdk", TX[l].vidK, h, s) + `<div class="vgrid v${ids.length}">${ids.map((i) => videoCard(i, l, snd, play)).join("")}</div>`);
module.exports = { topics, gameGrid, hero, subjectWorlds, worldCards, gradeRow, strip, steps, parents, endCta, videos, videoCard, SHOTS, TX, sec, head };
