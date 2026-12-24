/* Sinh chân trang Night Play từ landing/shared-nav/nav-data.json (cùng nguồn với mega-menu) vào các trang đã đánh dấu.
   Chạy: node scripts/build-footer.js   (thêm trang: thêm một dòng vào TARGETS, đặt cặp <!--np-footer:start--> <!--np-footer:end--> trong trang)
   Trang chưa có cặp dấu mà có <footer class="foot">…</footer> (chân trang cũ) thì được thay lần đầu. CSS/JS: landing/shared-nav/np-footer.css + np-footer.js. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "landing"), DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "shared-nav/nav-data.json"), "utf8"));
const TARGETS = [{ file: "hoc/index.html", lang: "vi", bct: true }, { file: "404.html", lang: "vi", bct: true }, { file: "en/404.html", lang: "en", bct: true }, { file: "hoc/phu-huynh/index.html", lang: "vi", bct: true }, { file: "en/hoc/parents/index.html", lang: "en", bct: true }, { file: "en/hoc/index.html", lang: "en", bct: true }, { file: "index.html", lang: "vi", bct: true }, { file: "en/index.html", lang: "en", bct: true },{ file: "hoc/toan/index.html", lang: "vi", bct: true },{ file: "en/hoc/toan/index.html", lang: "en", bct: true },{ file: "hoc/tieng-viet/index.html", lang: "vi", bct: true },{ file: "en/hoc/tieng-viet/index.html", lang: "en", bct: true },{ file: "hoc/tieng-anh/index.html", lang: "vi", bct: true },{ file: "en/hoc/tieng-anh/index.html", lang: "en", bct: true }];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const pick = (o, l) => (typeof o === "string" ? o : o[l] || o.vi);
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';
const UI = { vi: { nav: "Chân trang", lang: "English", langHref: "/en/", langCode: "en", legal: "Thông tin pháp lý", home: "/", logo: "Night Play, trang chủ", bct: "Đã thông báo Bộ Công Thương", bctT: "Đã xác nhận với Bộ Công Thương" },
  en: { nav: "Footer", lang: "Tiếng Việt", langHref: "/", langCode: "vi", legal: "Legal information", home: "/en/", logo: "Night Play, home", bct: "Notified to the Ministry of Industry and Trade", bctT: "Notified to the Ministry of Industry and Trade of Vietnam" } };
// nhãn có địa chỉ email (vd "Liên hệ: support@…") tách thành nhãn + email, để email không bị ngắt giữa chữ
const MAIL = /^(.*?)\s*([\w.+-]+@[\w.-]+)$/;
const labelHtml = (s) => { const m = String(s).match(MAIL); return m ? `<span class="np-ft-lbl">${esc(m[1])}</span><span class="np-ft-mail">${esc(m[2])}</span>` : esc(s); };
function colItems(c) {
  const from = c.from ? DATA.nav.find((m) => m.id === c.from) : null;
  const base = from ? from.columns.flatMap((x) => x.items).filter((i) => i.foot && !i.hidden) : (c.items || []);
  return base.concat(c.extra || []);
}
function build(t) {
  const l = t.lang, u = UI[l], F = DATA.footer;
  const cols = F.columns.map((c, n) => {
    const id = "npft" + n;
    return `<section class="np-ft-col"><h3 class="np-ft-h"><button type="button" class="np-ft-tg" aria-expanded="true" aria-controls="${id}"><span>${esc(pick(c.title, l))}</span>${CHEV}</button></h3>`
      + `<ul id="${id}">${colItems(c).map((i) => `<li><a href="${esc(pick(i.href, l))}"${MAIL.test(pick(i.label, l)) ? ' class="np-ft-mailink"' : ""}>${labelHtml(pick(i.label, l))}</a></li>`).join("")}</ul></section>`;
  }).join("");
  const bct = t.bct ? `<a class="np-ft-bct" href="https://online.gov.vn/nen-tang/b8cbe783-cdb4-45c1-ab08-80acf4fb7079" target="_blank" rel="noopener" title="${esc(u.bctT)}"><img src="https://fileserver.online.gov.vn/uploads/Resources/iconxacnhan/DaThongBao.png" alt="${esc(u.bct)}" width="118" height="44" style="height:44px;width:118px" loading="lazy"></a>` : "";
  return `<footer class="np-ft" id="npFooter">
 <div class="np-ft-in">
  <div class="np-ft-brand">
   <a class="np-ft-logo" href="${u.home}" aria-label="${esc(u.logo)}"><img src="/lp/img/logo.svg" width="34" height="34" alt="">Night Play</a>
   <p class="np-ft-tag">${esc(pick(F.tagline, l))}</p>
   <div class="np-ft-ctl"><a class="np-ft-lang" href="${t.langHref || u.langHref}" hreflang="${u.langCode}" lang="${u.langCode}" data-set-lang="${u.langCode}">${esc(u.lang)}</a></div>
  </div>
  <nav class="np-ft-cols" aria-label="${u.nav}">${cols}</nav>
 </div>
 <div class="np-ft-base"><div class="np-ft-in2">
  <p class="np-ft-copy"><span>&copy; <span id="yr">2026</span> Night Play</span><span class="np-ft-sep" aria-hidden="true">·</span><span>${esc(pick(F.legal.text, l))}</span><span class="np-ft-pv"><span class="np-ft-sep" aria-hidden="true">·</span><a href="${esc(pick(F.legal.link.href, l))}">${esc(pick(F.legal.link.label, l))}</a></span></p>
  <details class="np-ft-legal" open><summary>${esc(u.legal)}</summary>
  <div id="operator" class="op" hidden></div>
  </details>
  ${bct}
 </div></div>
</footer>`;
}
module.exports = { build };   // bộ sinh trang khác (scripts/moi/shell.js) dùng cùng chân trang; t: { lang, bct, langHref? }
if (require.main === module) for (const t of TARGETS) {
  const p = path.join(ROOT, t.file); let s = fs.readFileSync(p, "utf8"), html = "<!--np-footer:start-->\n" + build(t) + "\n<!--np-footer:end-->";
  if (s.includes("<!--np-footer:start-->")) s = s.replace(/<!--np-footer:start-->[\s\S]*?<!--np-footer:end-->/, () => html);
  else s = s.replace(/<footer class="foot">[\s\S]*?<\/footer>/, () => html);
  fs.writeFileSync(p, s); console.log("footer ->", t.file);
}
