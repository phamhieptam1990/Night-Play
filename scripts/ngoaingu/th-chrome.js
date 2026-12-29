/* Header + footer RIÊNG của khu Tin học (/tinhoc/ và /tinhoc/lop-N/). build-tinhoc.js gọi header(o) / footer(o); KHÔNG còn cắt từ trang Ngoại Ngữ.
   Giữ "hợp đồng DOM" mà JS dùng chung của Học Vui đang đọc (theme-lang.js dựng ☰ từ .ng-links + .tools, m-me.js/m-app.js lấy .brand[aria-label], .flinks a, .copy, .bct-foot, #themeBtn, #yr),
   nhưng nội dung/liên kết/nhãn là của Tin học. CSS: engine/css/th-chrome.css; JS: engine/js/th-chrome.js.
   o = { cls: "lop-10" | null, grade: 10 | null, classes: [{ g, id, ready }], copyright, url }  */
const HOME = "/tinhoc/";
/* icon Tabler của Tin học (js/th-icons.js, sinh tự động): inline vào header/footer, dùng currentColor */
const ICONS = (() => { const w = {}; new Function("window", require("fs").readFileSync(require("path").join(__dirname, "../../landing/tinhoc/engine/js/th-icons.js"), "utf8"))(w); return w.TH_ICONS; })();
const ic = (n) => `<svg class="th-i" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const CHEV = '<svg class="th-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

/* màu từng lớp: cùng bảng với cổng chọn lớp (js/th-gate.js INFO) */
const CA = { 1: "#FF8A5B", 3: "#FBBF24", 4: "#FB7185", 5: "#A3E635", 6: "#34D399", 7: "#2DD4BF", 8: "#60A5FA", 9: "#A78BFA", 10: "#22D3EE", 11: "#F472B6", 12: "#FB923C" };
const GROUPS = [["Tiểu học", [1, 3, 4, 5]], ["THCS", [6, 7, 8, 9]], ["THPT", [10, 11, 12]]];
function classPicker(o) {
  const label = o.grade ? `Lớp ${o.grade}` : "Chọn lớp";
  const by = Object.fromEntries(o.classes.map((c) => [c.g, c]));
  const chip = (g) => {
    const c = by[g] || { g, id: "lop-" + g, ready: false };
    const cur = c.id === o.cls ? ' aria-current="page"' : "";
    return `<a class="th-cc${c.ready ? "" : " soon"}" href="${HOME}${c.id}/" style="--ca:${CA[g]}"${cur} aria-label="Lớp ${g}${c.ready ? "" : ", sắp có"}"><b>${g}</b>${c.ready ? "" : ic("lock")}</a>`;
  };
  const groups = GROUPS.map(([t, gs]) => `<div class="th-cg"><p>${t}</p><div class="th-cr">${gs.map(chip).join("")}</div></div>`).join("");
  return `<details class="th-cls"><summary aria-label="Chọn lớp, đang ở: ${esc(label)}">${ic("school")}<span class="th-cls-l">${label}</span>${CHEV}</summary>
    <div class="th-cls-pop"><a class="th-cls-all" href="${HOME}"${o.cls ? "" : ' aria-current="page"'}>${ic("grid")}Tất cả các lớp</a>${groups}</div></details>`;
}

const HOMELINK = `<a class="th-homel" href="/">${ic("home")}Trang chủ</a>`;
/* cổng chọn lớp: menu chung của trang chủ (shared-nav) thay thanh riêng; chỉ giữ nút ☰ (theme-lang.js dựng: giao diện, cỡ chữ, bạn đồng hành...) */
function miniHeader() {
  return `<header class="top th-top th-mini">
 <div class="bar">
  <a class="brand th-brand" href="/" aria-label="Về trang chủ Night Play (Tin học · Học Vui)"></a>
  <nav class="links ng-links" aria-label="Điều hướng Tin học">${HOMELINK}<a href="/hoc/">Học Vui</a><a href="/ngoaingu/">Ngoại Ngữ</a></nav>
  <div class="tools"><button class="ico" id="themeBtn" type="button" aria-label="Đổi giao diện sáng/tối">${MOON}</button></div>
 </div>
</header>`;
}

function header(o) {
  return `<header class="top th-top">
 <div class="wrap bar">
  <a class="brand th-brand" href="/" aria-label="Về trang chủ Night Play (Tin học · Học Vui)"><img src="/ngoaingu/assets/rp/cyber-fox-head.svg" width="38" height="38" alt=""><span class="th-bn"><b>Tin học</b><small>Học Vui</small></span></a>
  <nav class="links ng-links" aria-label="Điều hướng Tin học">${HOMELINK}<a href="/hoc/">Học Vui</a><a href="/ngoaingu/">Ngoại Ngữ</a><a href="${HOME}"${o.cls ? "" : ' aria-current="page" class="cur"'}>Chọn lớp</a></nav>
  <div class="tools">
   ${classPicker(o)}
   <button class="ico" id="themeBtn" type="button" aria-label="Đổi giao diện sáng/tối">${MOON}</button>
  </div>
 </div>
</header>`;
}

function footer(o) {
  const ready = o.classes.filter((c) => c.ready);
  const cls = ready.map((c) => `<a href="${HOME}${c.id}/">${ic("book")}Tin học ${c.g}</a>`).join("");
  /* Giống chân trang Ngoại Ngữ: thương hiệu trên + © dưới (trái), huy hiệu BCT, nút ⋯ góc phải mở danh sách MỘT cột bật lên; nguồn nằm cuối danh sách.
     .flinks/.copy/.bct-foot giữ nguyên tên cho m-me.js (sheet mobile). */
  return `<footer class="foot th-foot">
 <div class="wrap th-frow">
  <div class="th-fl"><a class="brand th-brand" href="/" aria-label="Về trang chủ Night Play (Tin học · Học Vui)"><img src="/ngoaingu/assets/rp/cyber-fox-head.svg" width="34" height="34" alt=""><span class="th-bn"><b>Tin học</b><small>Học Vui</small></span></a>
   <p class="copy">&copy; <span id="yr">2026</span> Học Vui · Tin học lớp 1 và 3–12</p></div>
  <p class="bct-foot"><a href="https://online.gov.vn/nen-tang/b8cbe783-cdb4-45c1-ab08-80acf4fb7079" target="_blank" rel="noopener" title="Đã thông báo Bộ Công Thương"><img src="https://fileserver.online.gov.vn/uploads/Resources/iconxacnhan/DaThongBao.png" alt="Đã thông báo Bộ Công Thương" width="97" height="36" loading="lazy"></a></p>
  <details class="th-fmenu"><summary aria-label="Liên kết và thông tin">${ic("dots")}</summary>
   <div class="th-fpop">
    <nav class="flinks" aria-label="Chân trang Tin học"><a href="${HOME}">${ic("grid")}Chọn lớp</a>${cls}<a href="/hoc/">${ic("home")}Trang chủ Học Vui</a><a href="/ngoaingu/">${ic("lang")}Ngoại Ngữ</a><a href="/">${ic("gamepad")}Play Hub</a><a href="/privacy.html">${ic("shield")}Chính sách bảo mật</a><a href="/terms.html">${ic("file")}Điều khoản sử dụng</a><a href="mailto:support@nightplay.vn">${ic("mail")}Liên hệ: support@nightplay.vn</a></nav>
    <p class="vp-srcnote"><b>Nguồn.</b> ${o.copyright}</p>
   </div></details>
 </div>
</footer>`;
}

module.exports = { header, miniHeader, footer };
