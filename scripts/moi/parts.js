/* Mảnh HTML dùng chung cho danh sách và trang riêng: nhãn, ngày. */
"use strict";
const { T, fmtDate, isFresh, catOf } = require("./data.js");
/* Night Pass chỉ là nhãn nhỏ ở mục giao diện (game mở miễn phí, chỉ giao diện cần gói). */
function meta(x, l, today, o) {
  const t = T[l];
  return `<p class="mo-meta" data-id="${x.id}">${isFresh(x, today) ? `<span class="chip new">${t.fresh}</span>` : ""}<span class="chip cat">${t.cats[catOf(x)]}</span>`
    + `${x.type === "skin" && x.nightPass ? `<span class="chip np">${t.np}</span>` : ""}`
    + `${o && o.noDate ? "" : `<time datetime="${x.date}" aria-label="${t.pubAria} ${fmtDate(x.date, l)}">${fmtDate(x.date, l)}</time>`}</p>`;
}
const play = (x, l, cls) => `<a class="btn ${cls}" href="${x.cta.href}">${x.cta.label[l]}<span class="mo-sr">: ${x.name[l]}</span></a>`;
module.exports = { meta, play };
