/* Header + footer RIÊNG của khu Tin học (/tinhoc/ và /tinhoc/lop-N/). build-tinhoc.js gọi header(o) / footer(o); KHÔNG còn cắt từ trang Ngoại Ngữ.
   Giữ "hợp đồng DOM" mà JS dùng chung của Học Vui đang đọc (theme-lang.js dựng ☰ từ .ng-links + .tools, m-me.js/m-app.js lấy .brand[aria-label], .flinks a, .copy, .bct-foot, #themeBtn, #yr),
   nhưng nội dung/liên kết/nhãn là của Tin học. CSS: engine/css/th-chrome.css; JS: engine/js/th-chrome.js.
   o = { cls: "lop-10" | null, grade: 10 | null, classes: [{ g, id, ready }], copyright, url }  */
const HOME = "/tinhoc/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const CHEV = '<svg class="th-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

function classPicker(o) {
  const label = o.grade ? `Lớp ${o.grade}` : "Chọn lớp";
  const items = o.classes.map((c) => {
    const cur = c.id === o.cls ? ' aria-current="page"' : "";
    return `<li><a href="${HOME}${c.id}/"${cur}><span>Lớp ${c.g}</span>${c.ready ? "" : "<em>Sắp có</em>"}</a></li>`;
  }).join("");
  return `<details class="th-cls"><summary aria-label="Chọn lớp, đang ở: ${esc(label)}"><span class="th-cls-l">${label}</span>${CHEV}</summary>
    <div class="th-cls-pop"><a class="th-cls-all" href="${HOME}"${o.cls ? "" : ' aria-current="page"'}>Tất cả các lớp</a><ul>${items}</ul></div></details>`;
}

function header(o) {
  return `<header class="top th-top">
 <div class="wrap bar">
  <a class="brand th-brand" href="${HOME}" aria-label="Tin học · Học Vui"><img src="/ngoaingu/assets/rp/cyber-fox-head.svg" width="38" height="38" alt=""><span class="th-bn"><b>Tin học</b><small>Học Vui</small></span></a>
  <nav class="links ng-links" aria-label="Điều hướng Tin học"><a href="/hoc/">Học Vui</a><a href="/ngoaingu/">Ngoại Ngữ</a><a href="${HOME}"${o.cls ? "" : ' aria-current="page" class="cur"'}>Chọn lớp</a></nav>
  <div class="tools">
   ${classPicker(o)}
   <button class="ico" id="themeBtn" type="button" aria-label="Đổi giao diện sáng/tối">${MOON}</button>
  </div>
 </div>
</header>`;
}

function footer(o) {
  const ready = o.classes.filter((c) => c.ready);
  const cls = ready.map((c) => `<a href="${HOME}${c.id}/">Tin học ${c.g}</a>`).join("");
  return `<footer class="foot th-foot">
 <div class="wrap"><div class="fcols">
  <div class="fl"><a class="brand th-brand" href="${HOME}" aria-label="Tin học · Học Vui"><img src="/ngoaingu/assets/rp/cyber-fox-head.svg" width="34" height="34" alt=""><span class="th-bn"><b>Tin học</b><small>Học Vui</small></span></a>
   <p class="th-fnote">Tin học lớp 3 đến 12, học bằng hình động và thao tác chạm cùng Bit.</p>
   <p class="copy">&copy; <span id="yr">2026</span> Học Vui</p><p class="bct-foot"><a href="https://online.gov.vn/nen-tang/b8cbe783-cdb4-45c1-ab08-80acf4fb7079" target="_blank" rel="noopener" title="Đã thông báo Bộ Công Thương"><img src="https://fileserver.online.gov.vn/uploads/Resources/iconxacnhan/DaThongBao.png" alt="Đã thông báo Bộ Công Thương" width="97" height="36" loading="lazy"></a></p></div>
  <div class="fr"><nav class="flinks" aria-label="Chân trang Tin học">
   <div class="th-fg"><h2>Tin học</h2><a href="${HOME}">Chọn lớp</a>${cls}</div>
   <div class="th-fg"><h2>Học Vui</h2><a href="/hoc/">Trang chủ Học Vui</a><a href="/ngoaingu/">Ngoại Ngữ</a><a href="/">Play Hub</a></div>
   <div class="th-fg"><h2>Thông tin</h2><a href="/privacy.html">Chính sách bảo mật</a><a href="/terms.html">Điều khoản sử dụng</a><a href="mailto:support@nightplay.vn">Liên hệ: support@nightplay.vn</a></div>
  </nav></div>
 </div>
  <p class="vp-srcnote"><b>Nguồn.</b> ${o.copyright}</p></div>
</footer>`;
}

module.exports = { header, footer };
