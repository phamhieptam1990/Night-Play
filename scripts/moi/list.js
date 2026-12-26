/* Thân trang danh sách /moi/: hero + dải chọn, lưới "Vừa ra mắt", dòng thời gian theo tháng có bộ lọc.
   Mỗi mục có đúng MỘT khối mang id (hero, lưới hoặc dòng thời gian); bản lặp chỉ hiện khi cần (điện thoại: kệ; bộ lọc: dòng thời gian). */
"use strict";
const { T, esc, fmtMonth, catOf, href, wideImg } = require("./data.js");
const { meta, play } = require("./parts.js");
const HERO = 3, BENTO = 5;   // hero chỉ lấy mục có cảnh thật chiếm trọn khung

function slide(x, l, today, i) {
  const t = T[l];
  return `<article class="mh-slide${i ? "" : " on"}" ${x.clip ? `data-clip="${x.clip}" ` : ""}id="${x.id}" data-item>
     ${wideImg(x, l, { cls: "mh-bg", big: true, eager: i === 0, sizes: "(min-width: 1200px) 100vw, (min-width: 600px) 100vw, 100vw" })}
     <div class="mh-in"><div class="mh-txt">
      ${meta(x, l, today)}
      <h2>${esc(x.name[l])}</h2>
      <p class="mh-tg">${esc(x.tagline[l])}</p>
      <p class="mh-cta">${play(x, l, "pri big")}${x.page ? `<a class="btn ghost big" href="${href(x, l)}">${t.detail}<span class="mo-sr">: ${esc(x.name[l])}</span></a>` : ""}</p>
     </div></div>
    </article>`;
}
function card(x, l, today, cls, primary) {
  return `<article class="mc ${cls}"${primary ? ` id="${x.id}" data-item` : ""}>
     ${wideImg(x, l, { big: /\bbig\b/.test(cls), sizes: "(min-width: 1200px) 580px, 92vw" })}
     <div class="mc-in">
      ${meta(x, l, today)}
      <h3><a class="mc-go" href="${href(x, l)}">${esc(x.name[l])}</a></h3>
      <p class="mc-tg">${esc(x.tagline[l])}</p>
      ${play(x, l, "mc-play")}
     </div>
    </article>`;
}
function row(x, l, today, up) {
  return `<li class="mt-row${up ? " up" : ""}" data-cat="${catOf(x)}">
      <article class="mt-item"${up ? "" : ` id="${x.id}" data-item`}>
       <div class="mt-pic">${wideImg(x, l, { thumb: true })}</div>
       <div class="mt-txt">
        <h4><a class="mt-go" href="${href(x, l)}">${esc(x.name[l])}</a></h4>
        <p class="mt-tg">${esc(x.tagline[l])}</p>
        ${meta(x, l, today)}
       </div>
       ${play(x, l, "mt-play")}
      </article>
     </li>`;
}
function hero(L, l, today) {
  const t = T[l], top = L.slice(0, HERO);
  return `<section class="mh" aria-labelledby="mo-h1">
   <h1 id="mo-h1" class="mh-h1">${t.h1}</h1>
   <div class="mh-stage">
    ${top.map((x, i) => slide(x, l, today, i)).join("\n    ")}
   </div>
   <div class="mh-pick" role="tablist" aria-label="${t.pickAria}">
    ${top.map((x, i) => `<button type="button" role="tab" id="tab-${x.id}" aria-controls="${x.id}" aria-label="${esc(x.name[l])}"
      aria-selected="${!i}" tabindex="${i ? -1 : 0}">${wideImg(x, l, {})}<span>${esc(x.name[l])}</span></button>`).join("\n    ")}
   </div>
  </section>`;
}
function bento(L, l, today) {
  const t = T[l], again = L.slice(1, HERO), list = L.slice(HERO, HERO + BENTO);
  if (!list.length) return "";
  return `<section class="mb-sec" aria-labelledby="mo-bento">
   <div class="wrap">
    <h2 id="mo-bento">${t.bento}</h2>
    <div class="mb-grid" tabindex="-1">
    ${again.map((x) => card(x, l, today, "again", false)).join("\n    ")}
    ${list.map((x, i) => card(x, l, today, i ? "" : "big", true)).join("\n    ")}
    </div>
   </div>
  </section>`;
}
function timeline(L, l, today) {
  const t = T[l], months = [];
  L.forEach((x, i) => {
    const ym = x.date.slice(0, 7); let m = months[months.length - 1];
    if (!m || m.ym !== ym) months.push(m = { ym, rows: [], up: true });
    const up = i < HERO + BENTO; m.rows.push(row(x, l, today, up)); if (!up) m.up = false;
  });
  const cats = ["all", "explore", "learn", "game", "skin"].filter((c) => c === "all" || L.some((x) => catOf(x) === c));
  return `<section class="mt" data-f="all" aria-labelledby="mo-tl">
   <div class="wrap">
    <div class="mt-head">
     <h2 id="mo-tl">${t.before}</h2>
     <div class="mt-filter" role="group" aria-label="${t.filterAria}">${cats.map((c) => `<button type="button" data-f="${c}" aria-pressed="${c === "all"}">${t.cats[c]}</button>`).join("")}</div>
    </div>
    ${L.length > HERO + BENTO ? `<p class="mt-note">${t.cont}</p>` : ""}
    ${months.map((m) => `<div class="mt-month${m.up ? " up" : ""}">
     <h3><time datetime="${m.ym}">${fmtMonth(m.ym, l)}</time></h3>
     <ul>
     ${m.rows.join("\n     ")}
     </ul>
    </div>`).join("\n    ")}
   </div>
  </section>`;
}
const body = (L, l, today) => [hero(L, l, today), bento(L, l, today), timeline(L, l, today)].join("\n  ");
module.exports = { body, card };
