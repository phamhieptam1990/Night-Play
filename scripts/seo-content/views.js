/* Giao diện bài viết + trang chỉ mục bài viết (HTML tĩnh, bám ngôn ngữ trang chủ). Nội dung chữ lấy nguyên từ articles*.js. */
"use strict";
const imgOf = require("./images");
const li = (a) => a.map((x) => `<li>${x}</li>`).join("");
const strip = (s) => String(s).replace(/<[^>]+>/g, "");
const CLK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
const readMin = (a) => Math.max(2, Math.round(strip([a.lead].concat(a.sec.map((s) => s[0] + " " + [].concat(s[1]).join(" ")), a.faq.map((q) => q.join(" "))).join(" ")).split(/\s+/).length / 200));
const cardOf = (a, i, big) => { const im = imgOf(a.slug, a); return `<a class="world${big ? " big" : ""} rv" style="--i:${i}" href="/bai-viet/${a.slug}/"><img src="${im.src}" width="${im.w}" height="${im.h}" alt="${im.alt}" loading="lazy" decoding="async"><span class="tag">${im.cat}</span><h3>${a.t}</h3><p>${a.d}</p></a>`; };
const ctaBlock = (a, text, im) => `<div class="cta-img rv"><img src="${im.src}" width="${im.w}" height="${im.h}" alt="" loading="lazy" decoding="async"><p>${text}</p><a class="btn pri" href="${a.link[0]}">${a.link[1]}</a></div>`;
function section(s, a, n) {
  const [h, c, kind] = s, id = "m" + (n + 1);
  let inner = Array.isArray(c) ? `<${kind}>${li(c)}</${kind}>` : `<p>${c}</p>`;
  if (kind === "table" && a.table) inner += `<div class="tw"><table><thead><tr>${a.table.head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${a.table.rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const co = /^Mẹo/.test(h) ? ["tip", "Mẹo"] : /^(Giới hạn|Lưu ý)/.test(h) ? ["note", "Lưu ý"] : null;
  if (co) inner = `<div class="callout ${co[0]}"><span class="co-l" aria-hidden="true">${co[1]}</span>${inner}</div>`;
  return `<h2 class="num" id="${id}">${h}</h2>\n${inner}`;
}
const gidOf = (g) => "g-" + g.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\W+/g, "-");
function article(a, all) {
  const im = imgOf(a.slug, a), i = a.t.indexOf(":");
  const h1 = i > 0 ? `<em>${a.t.slice(0, i)}</em>${a.t.slice(i)}` : a.t;
  const toc = a.sec.map((s, n) => `<li><a href="#m${n + 1}">${s[0]}</a></li>`).concat('<li><a href="#faq">Câu hỏi thường gặp</a></li>').join("");
  const secs = a.sec.map((s, n) => section(s, a, n));
  const mid = ctaBlock(a, "Đọc đến đây rồi? Mở thử ngay trong trình duyệt, không cần cài ứng dụng.", im);
  const body = secs.slice(0, 2).concat(secs.length > 2 ? [mid] : [], secs.slice(2)).join("\n");
  const others = all.filter((x) => x.slug !== a.slug), k = all.findIndex((x) => x.slug === a.slug);
  const near = others.slice(k).concat(others.slice(0, k)), top = near.slice(0, 3), rest = near.slice(3);
  return `<header class="ah"><div class="wrap ah-in"><div>
<p class="crumb"><a href="/">Trang chủ</a><span aria-hidden="true">›</span><a href="/bai-viet/">Tìm hiểu</a><span aria-hidden="true">›</span><a href="/bai-viet/#${gidOf(im.cat)}">${im.cat}</a></p>
<p class="kick">${im.cat}</p>
<h1>${h1}</h1>
<p class="lead">${a.lead}</p>
<p class="ameta"><span>${CAL}<time datetime="${a.date}">${a.date.split("-").reverse().join("/")}</time></span><span>${CLK}${readMin(a)} phút đọc</span><span>Play Hub</span></p>
</div><figure class="ah-pic"><img src="${im.src}" width="${im.w}" height="${im.h}" alt="${im.alt}" fetchpriority="high" decoding="async"></figure></div></header>
<div class="wrap ab"><nav class="toc" aria-label="Mục lục"><p class="toc-h">Mục lục</p><ol>${toc}</ol></nav>
<article class="art">
${body}
<h2 id="faq">Câu hỏi thường gặp</h2>
<div class="faq">${a.faq.map((q) => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("\n")}</div>
${ctaBlock(a, `${a.t.split(":")[0]}: thử ngay, miễn phí để bắt đầu.`, im)}
</article></div>
<section class="wrap rel"><h2 class="rv">Đọc tiếp</h2><div class="cards c3">${top.map((x, n) => cardOf(x, n)).join("")}</div>
<div class="rel-more glass rv"><ul>${rest.map((x) => `<li><a href="/bai-viet/${x.slug}/">${x.t}</a></li>`).join("")}</ul></div>
<p class="rel-note"><a href="/san-pham/">Giới thiệu sản phẩm</a><a href="/bai-viet/">Tìm hiểu: tất cả bài viết và hướng dẫn</a></p></section>`;
}
/* /bai-viet/: chip chủ đề (liên kết tới nhóm) + mỗi nhóm một khối thẻ; nhóm rỗng không hiện. Chịu được 20+ bài. */
function index(all, d) {
  const cat = (a) => imgOf(a.slug, a).cat, groups = imgOf.GROUPS.map((g) => [g, all.filter((a) => cat(a) === g)]).filter((x) => x[1].length), gid = (g) => "g-" + g.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\W+/g, "-");
  return `<header class="ph"><div class="wrap">
<p class="crumb"><a href="/">Trang chủ</a><span aria-hidden="true">›</span>Bài viết</p>
<p class="kick">Bài viết</p>
<h1><em>Hướng dẫn</em> và giải thích chi tiết</h1>
<p class="lead">Cách dùng và giải thích chi tiết các sản phẩm Night Play: Khám Phá Vũ Trụ, Titanic, Rubik 3D, Học Vui, Ngoại Ngữ, Tin học và game.</p>
<nav class="topics" aria-label="Chủ đề">${groups.map((g) => `<a href="#${gid(g[0])}">${g[0]}<span>${g[1].length}</span></a>`).join("")}</nav>
</div></header>
<div class="wrap pgbody">${groups.map((g) => `<section class="grp" id="${gid(g[0])}"><h2 class="rv">${g[0]}</h2><div class="cards c3">${g[1].map((a, n) => cardOf(a, n % 3)).join("")}</div></section>`).join("\n")}
<div class="endcta rv"><p class="eh">Muốn xem toàn bộ sản phẩm?</p><div class="cta-row"><a class="btn pri" href="/san-pham/">Giới thiệu sản phẩm</a></div></div></div>`;
}
module.exports = { article, index };
