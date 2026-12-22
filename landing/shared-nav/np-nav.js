// Menu chung Night Play (module). Nhúng: <link rel="stylesheet" href="/shared-nav/np-nav.css"> + <script type="module" src="/shared-nav/np-nav.js" data-active="vutru">
// Sự kiện (huỷ được bằng preventDefault để trang chủ xử lý): np:search, np:theme {theme}, np:lang {lang}. Hàm: window.npNav.sync()
import { NAV, ITEMS, HOME, tx, pick } from './np-nav-i18n.js';
import { triggerLi, megaHtml, isOn } from './np-nav-mega.js';
import { bindExplore } from './np-nav-explore.js';
import { openMenuSheet } from './np-nav-sheet.js';
import { icon } from './np-nav-icons.js';
import { openSearch, openMore } from './np-nav-overlay.js';

const R = document.documentElement;
const me = document.querySelector('script[src*="shared-nav/np-nav.js"]');
const active = (me && me.dataset.active) || '';
const dir = new URL('.', import.meta.url).pathname;
const mq = matchMedia('(prefers-color-scheme: dark)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const link = (f) => { if (document.querySelector('link[href$="' + f + '"]')) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = dir + f; document.head.append(l); };

export const getLang = () => ((R.lang || 'vi').toLowerCase().startsWith('en') ? 'en' : 'vi');
export function getTheme() {
  const v = R.dataset.vtTheme; if (v) return v === 'light' ? 'light' : 'dark';
  const d = R.dataset.theme; if (d === 'light' || d === 'dark') return d;
  let s = null; try { s = localStorage.getItem('theme'); } catch (e) { /* riêng tư */ }
  return s === 'light' || s === 'dark' ? s : (mq.matches ? 'dark' : 'light');
}
function fire(name, detail) { return window.dispatchEvent(new CustomEvent(name, { detail, cancelable: true })); } // true = không ai huỷ
export function setTheme(theme) {
  if (!fire('np:theme', { theme })) return;
  try { localStorage.setItem('theme', theme); } catch (e) { /* riêng tư */ }
  R.dataset.theme = theme; sync();
}
export function setLang(lang) {
  if (!fire('np:lang', { lang })) return;
  try { localStorage.setItem('lang', lang); } catch (e) { /* riêng tư */ }
  const p = location.pathname; let to = p;
  const it = ITEMS.find((i) => p.startsWith(pick(i.href, lang === 'en' ? 'vi' : 'en')) && i.href.vi !== i.href.en);
  if (it) to = p.replace(pick(it.href, lang === 'en' ? 'vi' : 'en'), pick(it.href, lang));
  else if (lang === 'en') to = p === '/' ? HOME.en : p.startsWith('/en/') ? p : '/en' + p;
  else to = p.startsWith('/en/') ? p.slice(3) || '/' : p;
  if (to !== p) location.href = to + location.search + location.hash; else { R.lang = lang; sync(); }
}
export const doSearch = () => { if (fire('np:search', {})) openSearch(); };
export const doMore = (opener) => openMore(opener, { getLang, getTheme, setTheme, setLang, doSearch });

let nav = null, mega = null;
const li = (i, lang) => '<li><a class="np-it" data-id="' + i.id + '" href="' + pick(i.href, lang) + '"' + (isOn(i, active) ? ' aria-current="page"' : '') + '><span class="np-ic">' + icon(i.icon)
  + '</span><span class="np-lb"><span class="np-lf">' + pick(i.label, lang) + '</span><span class="np-ls">' + pick(i.short, lang) + '</span></span></a></li>';
function render() {
  const lang = getLang(), th = getTheme();
  mega.dataset.th = th; mega.innerHTML = megaHtml(lang);
  nav.setAttribute('aria-label', tx(lang, 'nav')); nav.dataset.th = th;
  nav.innerHTML = '<a class="np-brand" href="' + HOME[lang] + '" aria-label="' + tx(lang, 'home') + '"><img src="/lp/img/logo.svg" width="28" height="28" alt=""><span>' + tx(lang, 'brand') + '</span></a>'
    + '<ul class="np-items">' + NAV.map((i) => (i.type === 'menu' ? triggerLi(i, lang, active) : li(i, lang))).join('')
    + '<li class="np-more-li"><button type="button" class="np-it np-more" aria-haspopup="dialog"><span class="np-ic">' + icon('more') + '</span><span class="np-lb"><span class="np-lf">' + tx(lang, 'more') + '</span><span class="np-ls">' + tx(lang, 'more') + '</span></span></button></li></ul>'
    + '<div class="np-tools">'
    + '<button type="button" class="np-tb np-tb-search" data-a="search" aria-label="' + tx(lang, 'search') + '">' + icon('search') + '<span class="np-sl">' + tx(lang, 'search') + '</span><kbd class="np-kb" aria-hidden="true">/</kbd></button>'
    + '<button type="button" class="np-tb np-tb-lang" data-a="lang" aria-label="' + tx(lang, 'langOther') + '" title="' + tx(lang, 'langOther') + '">' + (lang === 'vi' ? 'EN' : 'VI') + '</button>'
    + '<button type="button" class="np-tb" data-a="theme" aria-label="' + tx(lang, th === 'dark' ? 'themeLight' : 'themeDark') + '" title="' + tx(lang, th === 'dark' ? 'themeLight' : 'themeDark') + '">' + icon(th === 'dark' ? 'sun' : 'moon') + '</button></div>';
}
export function sync() { if (nav) { const k = getLang() + getTheme(); if (nav.dataset.k !== k) { nav.dataset.k = k; render(); } measure(); } }
function measure() {
  nav.classList.remove('np-tight');
  const ul = nav.querySelector('.np-items'); // 6 nhãn không vừa một hàng thì chuyển sang chỉ icon + nhãn mục đang chọn
  if (ul && matchMedia('(max-width: 899px)').matches) { // cần chỗ cho nhãn + khoảng thở 14px mỗi mục (nhãn không được chạm nhau)
    const need = [...ul.querySelectorAll('.np-ls')].reduce((a, e) => a + e.scrollWidth + 14, 0);
    if (need > ul.clientWidth || ul.scrollWidth > ul.clientWidth + 1) nav.classList.add('np-tight');
  }
  R.style.setProperty('--np-h', nav.offsetHeight + 'px');
}

function init() {
  if (document.getElementById('np-nav')) return;
  link('np-nav-overlay.css'); link('np-nav-explore.css'); link('np-nav-sheet.css'); link('np-nav-find.css');
  nav = document.createElement('nav'); nav.id = 'np-nav'; nav.className = 'np-nav';
  document.body.prepend(nav); R.classList.add('np-on');
  mega = document.createElement('div'); mega.id = 'np-mega'; mega.className = 'np-mega'; nav.after(mega);
  if (document.querySelector('#vt-stage')) { R.classList.add('np-host-vutru'); link('np-nav-vutru.css'); } else R.classList.add('np-pad');
  sync(); bindExplore(nav, mega, (id, opener) => openMenuSheet(id, getLang(), opener));
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('np-gb')) return;
    if (b.classList.contains('np-more')) return doMore(b);
    const a = b.dataset.a;
    if (a === 'search') doSearch(); else if (a === 'lang') setLang(getLang() === 'vi' ? 'en' : 'vi'); else if (a === 'theme') setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });
  new MutationObserver(sync).observe(R, { attributes: true, attributeFilter: ['lang', 'data-theme', 'data-vt-theme'] });
  new MutationObserver(measure).observe(R, { attributes: true, attributeFilter: ['style', 'class'] }); // cỡ chữ hệ thống/trang đổi (html font-size) thì đo lại
  addEventListener('resize', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  mq.addEventListener && mq.addEventListener('change', sync);
  addEventListener('keydown', (e) => { // phím tắt: "/" hoặc Ctrl/Cmd+K mở tìm kiếm
    const t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if (((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !document.querySelector('.np-ov')) { e.preventDefault(); doSearch(); }
  });
  const ro = new ResizeObserver(measure); ro.observe(nav); nav.querySelectorAll('.np-items li').forEach((x) => ro.observe(x));
  // mờ dần khi cuộn xuống (chỉ desktop, CSS), hiện lại khi cuộn lên
  let y = scrollY, tick = false;
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; const d = scrollY - y; if (Math.abs(d) < 6) return; nav.classList.toggle('np-dim', d > 0 && scrollY > 80 && !reduce.matches); y = scrollY; }); }, { passive: true });
  window.npNav = { sync, setTheme, setLang, search: doSearch, more: doMore };
}
if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
