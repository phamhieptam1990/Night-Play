/* Khối "thế giới" Học Vui: worldsShelf(l, keys) = dải thẻ ảnh thật + tên + câu gợi tò mò + chip trò chơi. Dùng ở /hoc/ (3 thẻ) và đầu trang môn (1 thẻ ngang). CSS: landing/hoc/hoc-worlds.css (+ hoc-web.css >=1200). */
const { W, TX } = require("./worlds-data.js");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function card(k, l, lazy) {
  const w = W[k], t = w[l], x = TX[l];
  return `<a class="ui-card wcard w-${k}" style="--t1:${w.t1};--t2:${w.t2}" href="${esc(w.href(l))}"><i class="wimg"><img src="/lp/img/hoc/${w.img}.webp" width="390" height="680" alt="${esc(t.alt)}"${lazy ? ' loading="lazy" decoding="async"' : ""}>`
    + `<span class="wbadge">${esc(t.plus)}</span><span class="wfx wfx-${k}" aria-hidden="true">${w.fx}</span></i><b>${esc(t.name)} <span class="wsubj">${esc(t.sub)}</span></b><span class="whook">${esc(t.hook)}</span><small class="wbody">${esc(t.body)}</small>`
    + `<span class="wic" aria-hidden="true">${w.ic.map((g) => `<span><i><img src="/shared/art/learn/icons/${g[0]}.svg" width="48" height="48" alt="" loading="lazy" decoding="async"></i>${esc(l === "en" ? g[2] : g[1])}</span>`).join("")}</span>`
    + `<span class="ui-sr">${esc(t.chips.join(", "))}</span><span class="wgo">${x.go}<span class="ui-sr"> ${esc(t.name)}</span></span></a>`;
}
function worldsShelf(l, keys) {
  const x = TX[l], one = keys.length === 1, t = one ? x.one(W[keys[0]][l].name) : x.t, s = x.s;
  return `<section class="ui-shelf wshelf${one ? " one" : ""}" id="the-gioi" aria-labelledby="h-tg"><div class="ui-wrap"><h2 class="ui-shelf-t" id="h-tg">${esc(t)}</h2><p class="ui-shelf-s">${esc(s)}</p><div class="ui-rail wrail">${keys.map((k) => card(k, l, !one)).join("")}</div></div></section>`;
}
module.exports = { worldsShelf };
