/* Thân trang riêng /moi/<id>/: hero cùng cảnh với trang danh sách, đoạn mô tả + ảnh chụp dọc, các điểm nổi bật, mục liên quan. */
"use strict";
const { T, esc, catOf, wideImg } = require("./data.js");
const { meta, play } = require("./parts.js");
const { card } = require("./list.js");
/* mục liên quan: cùng loại trước, còn thiếu thì lấy mục mới nhất (check-moi.js chọn cùng cách) */
const related = (L, x) => L.filter((y) => y.id !== x.id).sort((a, b) => (catOf(b) === catOf(x)) - (catOf(a) === catOf(x))).slice(0, 3);

function hero(x, l, today) {
  const t = T[l];
  return `<article class="md-feat"${x.clip ? ` data-clip="${x.clip}"` : ""} id="${x.id}" data-item>
    ${wideImg(x, l, { cls: "md-bg", big: true, eager: true, sizes: "100vw" })}
    <div class="md-in">
     <p class="md-back"><a href="${t.base}">${t.all}</a></p>
     <div class="md-txt">
      ${meta(x, l, today)}
      <h1>${esc(x.name[l])}</h1>
      <p class="md-tg">${esc(x.tagline[l])}</p>
      <p class="md-cta">${play(x, l, "pri big")}</p>
     </div>
    </div>
   </article>`;
}
function body(L, x, l, today) {
  const t = T[l], fl = x.facts && x.facts[l], others = related(L, x);
  let h = `${hero(x, l, today)}
  <div class="wrap md">
   <section class="md-about" aria-labelledby="hAbout">
    <div>
     <h2 id="hAbout">${t.about}</h2>
     <p class="md-bd">${esc(x.body[l])}</p>
    </div>
    <figure class="md-shot"><img src="${x.image}" width="480" height="624" alt="${esc(t.alt(x.name[l]))}" loading="lazy" decoding="async"></figure>
   </section>`;
  if (fl && fl.length) h += `
   <section aria-labelledby="hFacts">
    <h2 id="hFacts">${t.facts}</h2>
    <ul class="md-facts">${fl.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <p class="md-fine">${t.freeNote}</p>
   </section>`;
  if (others.length) h += `
   <section class="md-rel" aria-labelledby="hMore">
    <h2 id="hMore">${t.more}</h2>
    <div class="mb-grid">
    ${others.map((y) => card(y, l, today, "", true)).join("\n    ")}
    </div>
   </section>`;
  return h + "\n  </div>";
}
module.exports = { body };
