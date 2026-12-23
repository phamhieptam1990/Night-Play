/* Sinh landing/404.html (vi) và landing/en/404.html (en) theo khuôn trang chủ: menu chung, tiêu đề gọn, 4 ô đi tiếp, nút về trang chủ, chân trang chung.
   Cloudflare (not_found_handling "404-page") phục vụ 404.html GẦN NHẤT lên cây thư mục nên /en/<sai> hiện bản tiếng Anh. Đếm ngược về trang chủ: lp/not-found.js. Chạy: node scripts/seo-content/gen-404.js && node scripts/build-footer.js */
const fs = require("fs"), path = require("path");
const U = require("../hoc/ui-head.js");
const C = [["🎈", "/popplay/", "#f472b6", "#be185d"], ["🌙", "/cozyplay/", "#7b5cff", "#3a22a8"], ["📚", "/hoc/", "#3DD6A0", "#0F8A66"], ["🌏", "/ngoaingu/", "#60A5FA", "#1D4ED8"]];
const L = {
  vi: { out: "404.html", home: "/", tiles: [["Pop Play", "Game cho bé"], ["Night Play", "Game cho người lớn"], ["Học Vui", "Bé lớp 1–5"], ["Ngoại Ngữ", "Anh, Nhật, Hàn"]], h1: "Ối, trang này lạc mất rồi", sub: "Địa chỉ có thể gõ sai hoặc đã đổi. Mình sẽ đưa bạn về trang chủ sau <b id=\"nfN\">8</b> giây, hoặc chọn một nơi để đi tiếp:", aria: "Đi tiếp", btn: "Về trang chủ", note: "Page not found. Taking you home in a few seconds.", title: "Không tìm thấy trang | Night Play", desc: "Không tìm thấy trang." },
  en: { out: "en/404.html", home: "/en/", tiles: [["Pop Play", "Games for kids"], ["Night Play", "Games for grown-ups"], ["Fun Learning", "Grades 1–5"], ["Languages", "English, Japanese, Korean"]], h1: "Oops, this page got lost", sub: "The address may be mistyped or may have moved. We'll take you to the home page in <b id=\"nfN\">8</b> seconds, or pick somewhere to go next:", aria: "Go next", btn: "Back to home", note: "", title: "Page not found | Night Play", desc: "Page not found." },
};
for (const lang of ["vi", "en"]) {
  const x = L[lang], pre = lang === "en" ? "/en" : "";
  const href = (h) => (lang === "en" && h !== "/popplay/" && h !== "/cozyplay/" ? pre + h : h);
  const body = `<section class="ui-home nf" id="top"><div class="ui-wrap"><div class="nf-code" aria-hidden="true">404</div><h1>${x.h1}</h1>
<p class="ui-sub">${x.sub}</p>
<nav class="nf-tiles" aria-label="${x.aria}">${C.map((c, i) => `<a class="ui-prow" style="--t1:${c[2]};--t2:${c[3]}" href="${href(c[1])}"><i aria-hidden="true">${c[0]}</i><div><h3>${x.tiles[i][0]}</h3><p>${x.tiles[i][1]}</p></div></a>`).join("")}</nav>
<a class="btn pri nf-home" href="${x.home}">${x.btn}</a>${x.note ? `<p class="nf-en">${x.note}</p>` : ""}</div></section>`;
  fs.writeFileSync(path.join(__dirname, "../../landing", x.out), U.doc({ lang, title: x.title, desc: x.desc, noindex: true, active: "", css: ["/lp/not-found.css"], web: false, js: ["/lp/not-found.js"], body }));
  console.log("404 ->", "landing/" + x.out);
}
