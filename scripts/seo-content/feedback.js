/* Trang Góp ý (vi: /gop-y/, en: /en/feedback/): khung trang chủ + hộp góp ý nhúng (shared/feedback.js, giữ nguyên chức năng gửi). */
"use strict";
const { SITE, page, org, site, crumbs } = require("./layout");
const T = {
  vi: { path: "/gop-y/", title: "Góp ý · Night Play", desc: "Ý tưởng, lỗi gặp phải hay lời khen — tụi mình đọc từng tin nhắn.", home: ["/", "Trang chủ"], kick: "Góp ý", h1: "<em>Góp ý</em> cho Night Play",
    sub: "Ý tưởng, lỗi gặp phải hay lời khen — tụi mình đọc từng tin nhắn.", foot: "Không quảng cáo, không theo dõi cá nhân. Bạn có thể góp ý ẩn danh.", alt: [["vi", "/gop-y/"], ["en", "/en/feedback/"], ["x-default", "/gop-y/"]] },
  en: { path: "/en/feedback/", title: "Feedback · Night Play", desc: "Ideas, bugs or kind words — we read every message.", home: ["/en/", "Home"], kick: "Feedback", h1: "<em>Feedback</em> for Night Play",
    sub: "Ideas, bugs or kind words — we read every message.", foot: "No ads, no personal tracking. You can send feedback anonymously.", alt: [["vi", "/gop-y/"], ["en", "/en/feedback/"], ["x-default", "/gop-y/"]] },
};
function build(lang) {
  const c = T[lang], url = SITE + c.path;
  const body = `<header class="ph"><div class="wrap">
<p class="crumb"><a href="${c.home[0]}">${c.home[1]}</a><span aria-hidden="true">›</span>${c.kick}</p>
<p class="kick">${c.kick}</p>
<h1>${c.h1}</h1>
<p class="lead">${c.sub}</p>
</div></header>
<div class="wrap fm"><div class="fm-card glass"><div id="np-fb-inline"></div></div>
<p class="fm-foot">${c.foot}</p></div>
<script src="/shared/feedback.js" defer></script>`;
  const graph = [org, site, { "@type": "ContactPage", "@id": url + "#page", url, name: c.title, description: c.desc, inLanguage: lang, isPartOf: { "@id": SITE + "/#site" } }, crumbs([[c.home[1], c.home[0]], [c.kick, c.path]])];
  return page({ lang, path: c.path, title: c.title, desc: c.desc, alt: c.alt, langHref: lang === "vi" ? "/en/feedback/" : "/gop-y/", body, graph, css: ["/lp/page-article.css", "/lp/page-cards.css", "/shared/feedback.css", "/lp/page-form.css"], cls: "form-pg" });
}
module.exports = { vi: build("vi"), en: build("en"), paths: { vi: "gop-y", en: "en/feedback" } };
