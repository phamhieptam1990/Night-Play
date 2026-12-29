/* Khối "Mới ra mắt" gọn trên trang chủ (vi + en): 4 mục mới nhất từ landing/moi/launches.json, ưu tiên mỗi loại một mục.
   Điền giữa <!--moi-home:start--> và <!--moi-home:end--> (nguồn để trống hai dấu): build-moi.js điền vào dist, server/server.js điền khi phục vụ bản dev.
   CSS: landing/lp/home-new.css. */
"use strict";
const { T, esc, fmtDate, catOf, load, href } = require("./data.js");
const N = 4, MARK = /<!--moi-home:start-->[\s\S]*?<!--moi-home:end-->/;
const TXT = { vi: { h2: "Mới ra mắt", all: "Xem tất cả" }, en: { h2: "New releases", all: "See all" } };

// L đã xếp mới nhất trước: lấy mục mới nhất của mỗi loại, thiếu thì bù bằng mục mới nhất còn lại; trả về theo thứ tự ngày
function pick(L, n = N) {
  const seen = new Set(), got = L.filter((x) => !seen.has(catOf(x)) && seen.add(catOf(x))).slice(0, n);
  for (const x of L) if (got.length < n && !got.includes(x)) got.push(x);
  return L.filter((x) => got.includes(x));
}
// Riêng khối trang chủ: mục có ảnh chụp quá tối thì dùng ảnh sáng sẵn có (trang /moi/ và launches.json giữ nguyên)
const SANG = { "kham-pha-long-dat": { src: "/lp/img/worlds/longdat.webp", w: 1000, h: 750 } };
const anh = (x) => SANG[x.id] || (x.wide ? { src: x.wide.replace(/\.webp$/, "-800.webp"), w: 800, h: 450 } : { src: x.image, w: 480, h: 624, cls: "tall" });
function card(x, l) {
  const a = anh(x);
  return `   <li><a class="nw-card" href="${href(x, l)}"><img${a.cls ? ` class="${a.cls}"` : ""} src="${a.src}" width="${a.w}" height="${a.h}" alt="${esc(T[l].alt(x.name[l]))}" loading="lazy" decoding="async">`
    + `<span class="nw-meta"><b>${T[l].cats[catOf(x)]}</b><time datetime="${x.date}">${fmtDate(x.date, l)}</time></span>`
    + `<h3>${esc(x.name[l])}</h3><p>${esc(x.tagline[l])}</p></a></li>`;
}
function block(l, L) {
  const t = TXT[l];
  return `<section class="sec alt nw-sec" id="moi-ra-mat" aria-labelledby="hNew">
 <div class="wrap">
  <div class="nw-head"><h2 id="hNew">${t.h2}</h2><a class="nw-all" href="${T[l].base}">${t.all}</a></div>
  <ul class="nw-list">
${pick(L).map((x) => card(x, l)).join("\n")}
  </ul>
 </div>
</section>`;
}
function fill(html, l, L = load()) {
  if (!MARK.test(html)) throw new Error("moi: trang chủ " + l + " thiếu cặp dấu <!--moi-home:start/end-->");
  return html.replace(MARK, () => "<!--moi-home:start-->\n" + block(l, L) + "\n<!--moi-home:end-->");
}
module.exports = { fill, pick };
