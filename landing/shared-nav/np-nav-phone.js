// Điện thoại (<600px): chỉ báo trượt dưới thanh tab đáy (mục của trang / sheet đang mở / scroll-spy trang chủ), thanh đáy thu gọn khi cuộn, thanh đỉnh mảnh.
import { NAV, tx, pick, HOME } from './np-nav-i18n.js';
import { icon } from './np-nav-icons.js';
import { themeIcon } from './np-nav-theme.js';

const SPY = { vutru: 'explore', titanic: 'explore', daiduong: 'explore', rungxanh: 'explore', bautroi: 'explore', longdat: 'explore', rubik: 'explore', hocvui: 'learn', tinhoc: 'learn', ngoaingu: 'ngoaingu', game: 'game' }; // id section trang chủ -> mục menu
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
export function initPhone(nav, api) {
  let ind = null, top = null, ov = null, spy = null, idle = 0, y = scrollY, tick = false;
  const home = document.body.classList.contains('home');
  const key = (e) => e.dataset.m || e.dataset.id;
  const find = (k) => k && [...nav.querySelectorAll('.np-items .np-it')].find((e) => key(e) === k);
  // cỡ chữ lớn / màn hẹp: tên không đủ chỗ cạnh các nút thì chỉ để logo (không cắt chữ)
  function fitBrand() {
    const b = top && top.querySelector('.np-brand'); if (!b) return;
    b.classList.remove('np-notext'); if (b.scrollWidth > b.clientWidth + 1) b.classList.add('np-notext');
  }
  function place() {
    fitBrand();
    if (!ind || !ind.isConnected) return;
    const cur = nav.querySelector('.np-items [aria-current]'), k = ov || spy || (cur && key(cur)), t = find(k);
    nav.querySelectorAll('.np-cur').forEach((e) => e.classList.remove('np-cur'));
    if (!t || !t.offsetWidth) { ind.classList.remove('np-on'); return; }
    t.classList.add('np-cur'); ind.dataset.g = k;
    const nr = nav.getBoundingClientRect(), r = t.getBoundingClientRect(), b = parseFloat(getComputedStyle(nav).borderLeftWidth) || 0;
    ind.style.width = r.width + 'px'; ind.style.height = r.height + 'px'; ind.style.transform = 'translate(' + (r.left - nr.left - b) + 'px,' + (r.top - nr.top - b) + 'px)';
    ind.classList.add('np-on'); nav.classList.add('np-ind-on');
  }
  // lối vào "Mới ra mắt" trên điện thoại (thanh đáy không đủ chỗ cho mục thứ 5)
  const newLink = (lang) => {
    const it = NAV.find((m) => m.id === 'new'); if (!it) return '';
    const on = api.active === 'moi' ? ' aria-current="page"' : '';
    return '<a class="np-tb np-tb-new" href="' + pick(it.href, lang) + '"' + on + '>' + icon(it.icon) + '<span>' + pick(it.label, lang) + '</span></a>';
  };
  function topHtml(lang, th) {
    const L = tx(lang, 'themeT'), thn = tx(lang, 'th' + th[0].toUpperCase() + th.slice(1));
    return '<a class="np-brand" href="' + HOME[lang] + '" aria-label="' + tx(lang, 'home') + '"><img src="/lp/img/logo.svg" width="28" height="28" alt=""><span>' + tx(lang, 'brand') + '</span></a><div class="np-tools">' + newLink(lang)
      + '<button type="button" class="np-tb" data-a="search" aria-label="' + tx(lang, 'search') + '">' + icon('search') + '</button>'
      + '<button type="button" class="np-tb np-tb-lang" data-a="lang" aria-label="' + tx(lang, 'langOther') + '" title="' + tx(lang, 'langOther') + '">' + icon('lang') + '<span class="np-lc">' + (lang === 'vi' ? 'EN' : 'VI') + '</span></button>'
      + '<button type="button" class="np-tb" data-a="theme" aria-label="' + L + ': ' + thn + '" aria-haspopup="' + (api.glassOk() ? 'menu' : 'false') + '">' + icon(themeIcon(th, api.glassOk())) + '</button></div>';
  }
  function refresh() {
    const lang = api.getLang(), th = api.getTheme();
    if (!ind || !ind.isConnected) { ind = document.createElement('span'); ind.className = 'np-ind'; ind.setAttribute('aria-hidden', 'true'); nav.prepend(ind); }
    if (!top) {
      top = document.createElement('div'); top.id = 'np-topbar'; top.className = 'np-topbar'; nav.before(top);
      top.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'search') api.doSearch(); else if (b.dataset.a === 'lang') api.setLang(api.getLang() === 'vi' ? 'en' : 'vi'); else if (b.dataset.a === 'theme') api.themeClick(b); });
      onScroll();
    }
    top.dataset.th = th; top.innerHTML = topHtml(lang, th); place();
    if (document.fonts) document.fonts.ready.then(fitBrand);
  }
  function onScroll() {
    tick = false; const d = scrollY - y, dn = d > 0 && scrollY > 80 && !reduce.matches;
    if (top) { top.classList.toggle('np-glass', !home || scrollY > 40); top.classList.remove('np-onhero'); /* trang chủ điện thoại: màn đầu là nền trang, không còn hero tối */ if (Math.abs(d) >= 6) top.classList.toggle('np-dim', dn); if (scrollY <= 40) top.classList.remove('np-dim'); }
    if (Math.abs(d) >= 6) y = scrollY;
    clearTimeout(idle); if (nav.classList.contains('np-dim')) idle = setTimeout(() => { nav.classList.remove('np-dim'); }, 900); // dừng cuộn thì thanh đáy mở lại
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('np:ov', (e) => { const d = e.detail; ov = d && d.kind === 'menu' ? d.id : null; nav.toggleAttribute('data-ov', !!ov); place(); });
  if (home && 'IntersectionObserver' in window) { // scroll-spy: section nằm ngang giữa màn hình thì sáng mục tương ứng
    const inter = new Set(), io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) inter.add(e.target.id); else inter.delete(e.target.id); }); spy = [...inter].map((i) => SPY[i] || null).pop() || null; place(); }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));
  }
  refresh();
  return { refresh, place };
}
