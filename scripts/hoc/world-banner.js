/* Banner "Thế giới của …" trên trang môn (web >=1200px): ảnh thế giới bên trái, bên phải tiêu đề + lưới hoạt động THẬT (icon + tên + 1 dòng) + nút vào. CSS: landing/hoc/hoc-world-banner.css */
const { W, ACTS } = require("./worlds-data.js"), { sec, head } = require("./web-blocks.js");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = { vi: { k: "Thế giới", h: (n) => `Thế giới của ${n}`, go: (n) => `Vào ${n}`, more: "Xem màn học thật", acts: "Bé sẽ làm gì ở đây" },
  en: { k: "Worlds", h: (n) => `${n}'s world`, go: (n) => `Enter ${n}`, more: "See real lesson screens", acts: "What kids do here" } };
function worldBanner(key, l) {
  const w = W[key], v = w[l], t = T[l], acts = ACTS[key], i = l === "en" ? 3 : 1, d = l === "en" ? 4 : 2, href = w.href(l);
  const img = `<a class="world wb-img rv" style="--t1:${w.t1};--t2:${w.t2}" href="${esc(href)}" tabindex="-1" aria-hidden="true"><img src="/lp/img/hoc/${w.img}.webp" width="1000" height="750" alt="" loading="lazy" decoding="async"><span class="tag">${esc(v.plus)}</span><h3>${esc(v.name)}</h3><p>${esc(v.sub)}</p></a>`;
  const list = `<ul class="wb-acts" aria-label="${esc(t.acts)}">${acts.map((a, n) => `<li class="rv" style="--i:${n}"><i aria-hidden="true"><img src="/shared/art/learn/icons/${a[0]}.svg" width="48" height="48" alt="" loading="lazy" decoding="async"></i><span><b>${esc(a[i])}</b><small>${esc(a[d])}</small></span></li>`).join("")}</ul>`;
  const copy = `<div class="wb-copy">${head("the-gioi-web", t.k, t.h(v.name), v.hook)}${list}<div class="wb-cta rv"><a class="btn pri" href="${esc(href)}">${esc(t.go(v.name))}</a><a class="wb-more" href="#man-hoc">${esc(t.more)}</a></div></div>`;
  return sec("the-gioi-web", "alt wb-sec", `<div class="wb">${img}${copy}</div>`);
}
module.exports = { worldBanner };
