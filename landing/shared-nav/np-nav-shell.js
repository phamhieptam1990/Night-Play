// HTML thanh menu (dùng cả ở trình duyệt để dựng lại khi đổi ngôn ngữ/giao diện, và ở scripts/build-nav-shell.js để tiền dựng vào trang).
import { NAV, HOME, tx, pick } from './np-nav-i18n.js';
import { triggerLi, isOn } from './np-nav-mega.js';
import { icon } from './np-nav-icons.js';

const li = (i, lang, active) => '<li><a class="np-it" data-id="' + i.id + '" href="' + pick(i.href, lang) + '"' + (isOn(i, active) ? ' aria-current="page"' : '') + '><span class="np-ic">' + icon(i.icon)
  + '</span><span class="np-lb"><span class="np-lf">' + pick(i.label, lang) + '</span><span class="np-ls">' + pick(i.short, lang) + '</span></span></a></li>';
export function navHtml(lang, th, active) {
  return '<a class="np-brand" href="' + HOME[lang] + '" aria-label="' + tx(lang, 'home') + '"><img src="/lp/img/logo.svg" width="28" height="28" alt=""><span>' + tx(lang, 'brand') + '</span></a>'
    + '<ul class="np-items">' + NAV.map((i) => (i.type === 'menu' ? triggerLi(i, lang, active) : li(i, lang, active))).join('')
    + '<li class="np-more-li"><button type="button" class="np-it np-more" aria-haspopup="dialog"><span class="np-ic">' + icon('more') + '</span><span class="np-lb"><span class="np-lf">' + tx(lang, 'more') + '</span><span class="np-ls">' + tx(lang, 'more') + '</span></span></button></li></ul>'
    + '<div class="np-tools">'
    + '<button type="button" class="np-tb np-tb-search" data-a="search" aria-label="' + tx(lang, 'search') + '">' + icon('search') + '<span class="np-sl">' + tx(lang, 'search') + '</span><kbd class="np-kb" aria-hidden="true">/</kbd></button>'
    + '<button type="button" class="np-tb np-tb-lang" data-a="lang" aria-label="' + tx(lang, 'langOther') + '" title="' + tx(lang, 'langOther') + '">' + (lang === 'vi' ? 'EN' : 'VI') + '</button>'
    + '<button type="button" class="np-tb" data-a="theme" aria-label="' + tx(lang, th === 'dark' ? 'themeLight' : 'themeDark') + '" title="' + tx(lang, th === 'dark' ? 'themeLight' : 'themeDark') + '">' + icon(th === 'dark' ? 'sun' : 'moon') + '</button></div>';
}
