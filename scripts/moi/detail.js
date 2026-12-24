/* Thân trang riêng /moi/<id>/ (bản M1: giữ cấu trúc nội dung cũ, khung chung mới; thiết kế đầy đủ ở bước M3). */
"use strict";
const { T, esc, href } = require("./data.js");
const { meta, play } = require("./parts.js");
const shot = (x, l, first) => `<div class="md-shot"><img src="${x.image}" width="480" height="624" alt="${esc(T[l].alt(x.name[l]))}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div>`;
const other = (y, l, today) => `<article class="md-card" id="${y.id}" data-item>
     ${shot(y, l, false)}
     <div>
      ${meta(y, l, today)}
      <h3><a href="${href(y, l)}">${esc(y.name[l])}</a></h3>
      <p>${esc(y.tagline[l])}</p>
      ${play(y, l, "ghost md-play")}
     </div>
    </article>`;
function body(L, x, l, today) {
  const t = T[l], fl = x.facts && x.facts[l], others = L.filter((y) => y.id !== x.id).slice(0, 3);
  let h = `<div class="wrap md">
   <p class="md-back"><a href="${t.base}">${t.all}</a></p>
   <article class="md-feat" id="${x.id}" data-item>
    <div>
     ${meta(x, l, today)}
     <h1>${esc(x.name[l])}</h1>
     <p class="md-tg">${esc(x.tagline[l])}</p>
     <p class="md-bd">${esc(x.body[l])}</p>
     <p class="md-cta">${play(x, l, "pri big")}</p>
    </div>
    ${shot(x, l, true)}
   </article>`;
  if (fl && fl.length) h += `
   <section aria-labelledby="hFacts">
    <h2 id="hFacts">${t.facts}</h2>
    <ul class="md-facts">${fl.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <p class="md-fine">${t.freeNote}</p>
   </section>`;
  if (others.length) h += `
   <section aria-labelledby="hMore">
    <h2 id="hMore">${t.more}</h2>
    <div class="md-grid">
    ${others.map((y) => other(y, l, today)).join("\n    ")}
    </div>
   </section>`;
  return h + "\n  </div>";
}
module.exports = { body };
