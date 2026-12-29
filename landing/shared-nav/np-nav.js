// Menu chung Night Play (module). Nhúng: <link rel="stylesheet" href="/shared-nav/np-nav.css"> + <script type="module" src="/shared-nav/np-nav.js" data-active="vutru">
// Sự kiện (huỷ được bằng preventDefault để trang chủ xử lý): np:search, np:theme {theme}, np:lang {lang}. Hàm: window.npNav.sync()
import { ITEMS, HOME, tx, pick } from './np-nav-i18n.js';
import { megaHtml } from './np-nav-mega.js';
import { navHtml } from './np-nav-shell.js';
import { bindExplore } from './np-nav-explore.js';

const R = document.documentElement;
const me = document.querySelector('script[src*="shared-nav/np-nav.js"]');
const active = (me && me.dataset.active) || '';
const dir = new URL('.', import.meta.url).pathname;
const mq = matchMedia('(prefers-color-scheme: dark)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const link = (f) => { if (document.querySelector('link[href$="' + f + '"]')) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = dir + f; document.head.append(l); };

export const getLang = () => ((R.lang || 'vi').toLowerCase().startsWith('en') ? 'en' : 'vi');
// giao diện: light | dark | glass. 'glass' chỉ có hiệu lực ở trang khai báo <meta name="np-glass"> (trang chưa hỗ trợ coi như dark)
export const glassOk = () => !!document.querySelector('meta[name="np-glass"]');
export function getTheme() {
  const v = R.dataset.vtTheme; if (v) return v === 'light' ? 'light' : 'dark';
  const d = R.dataset.theme; if (d === 'light' || d === 'dark') return d; if (d === 'glass') return glassOk() ? 'glass' : 'dark';
  let s = null; try { s = localStorage.getItem('theme'); } catch (e) { /* riêng tư */ }
  if (s === 'glass') return glassOk() ? 'glass' : 'dark';
  return s === 'light' || s === 'dark' ? s : (mq.matches ? 'dark' : 'light');
}
function fire(name, detail) { return window.dispatchEvent(new CustomEvent(name, { detail, cancelable: true })); } // true = không ai huỷ
export function setTheme(theme) {
  if (theme === 'glass' && !glassOk()) theme = 'dark';
  if (!fire('np:theme', { theme })) return;
  try { localStorage.setItem('theme', theme); } catch (e) { /* riêng tư */ }
  R.dataset.theme = theme; sync();
}
export function setLang(lang) {
  if (!fire('np:lang', { lang })) return;
  try { localStorage.setItem('lang', lang); } catch (e) { /* riêng tư */ }
  const p = location.pathname, tail = location.search + location.hash;
  const go = (to) => { if (to !== p) location.href = to + tail; else { R.lang = lang; sync(); } };
  const alt = altByHreflang(lang); // trang có <link rel=alternate hreflang> thì đi đúng trang tương ứng
  if (alt) return go(alt);
  let to = p;
  const it = ITEMS.find((i) => p.startsWith(pick(i.href, lang === 'en' ? 'vi' : 'en')) && i.href.vi !== i.href.en);
  if (it) to = p.replace(pick(it.href, lang === 'en' ? 'vi' : 'en'), pick(it.href, lang));
  else if (lang === 'en') to = p === '/' ? HOME.en : p.startsWith('/en/') ? p : '/en' + p;
  else to = p.startsWith('/en/') ? p.slice(3) || '/' : p;
  if (to === p) return go(p);
  // không có hreflang: đoán bằng thêm/bỏ /en; nếu đích không tồn tại (404) thì về trang chủ ngôn ngữ đó
  fetch(to, { method: 'HEAD' }).then((r) => go(r.ok ? to : HOME[lang]), () => go(HOME[lang]));
}
function altByHreflang(lang) {
  const l = document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]');
  if (!l) return null;
  try { return new URL(l.getAttribute('href'), location.href).pathname; } catch (e) { return null; }
}
export const doSearch = () => { if (fire('np:search', {})) import('./np-nav-overlay.js').then((m) => m.openSearch()); }; // tìm kiếm/sheet nạp lười khi mở lần đầu

let nav = null, mega = null, phone = null, tcss = false;
const api = () => ({ active, getLang, getTheme, setTheme, setLang, doSearch, glassOk, themeClick });
function themeClick(b) { if (glassOk()) import('./np-nav-theme.js').then((m) => m.openPicker(b, api())); else setTheme(getTheme() === 'dark' ? 'light' : 'dark'); }
const isPhone = matchMedia('(max-width: 599px)');
function bootPhone() { if (phone || !isPhone.matches || !R.classList.contains('np-pad')) return; phone = 0; import('./np-nav-phone.js').then((m) => { phone = m.initPhone(nav, api()); }); }
function render(withNav = true) {
  const lang = getLang(), th = getTheme();
  mega.dataset.th = th; mega.innerHTML = megaHtml(lang);
  if (!withNav) return;
  nav.setAttribute('aria-label', tx(lang, 'nav')); nav.dataset.th = th; nav.innerHTML = navHtml(lang, th, active);
}
function themed() { const th = getTheme(); if (glassOk()) import('./np-nav-theme.js').then((m) => m.themeBtns(nav, getLang(), th, true)); if (phone) phone.refresh(); }
export function sync() { if (nav) { const k = getLang() + getTheme(); if (nav.dataset.k !== k) { nav.dataset.k = k; render(); } measure(); themed(); } }
// tiền dựng: thanh đã có sẵn trong HTML (scripts/build-nav-shell.js) cùng ngôn ngữ+giao diện thì chỉ đổ mega-menu, không dựng lại thanh (không nhấp nháy)
function measure() {
  nav.classList.remove('np-tight');
  const ul = nav.querySelector('.np-items'); // 6 nhãn không vừa một hàng thì chuyển sang chỉ icon + nhãn mục đang chọn
  if (ul) { // cần chỗ cho nhãn + (icon, đệm) mỗi mục; thanh trên (>=600) đo nhãn dài, điện thoại đo nhãn ngắn
    const top = matchMedia('(min-width: 600px)').matches, need = [...ul.querySelectorAll(top ? '.np-lf' : '.np-ls')].filter((e) => e.closest('li').offsetWidth).reduce((a, e) => a + e.scrollWidth + (top ? 60 : 14), 0);
    if (need > ul.clientWidth || ul.scrollWidth > ul.clientWidth + 1) nav.classList.add('np-tight');
  }
  if (!nav.classList.contains('np-dim')) R.style.setProperty('--np-h', nav.offsetHeight + 'px'); // thanh đáy thu gọn khi cuộn: giữ chiều cao chuẩn cho chỗ chừa
  if (phone) phone.place();
}

function init() {
  if (document.getElementById('np-nav') && document.getElementById('np-nav').dataset.hy) return;
  link('np-nav-overlay.css'); link('np-nav-explore.css'); link('np-nav-sheet.css'); link('np-nav-find.css'); link('np-nav-tablet.css'); link('np-nav-worlds.css'); link('np-nav-phone.css'); link('np-nav-theme.css');
  if (glassOk()) link('np-nav-glass.css');
  nav = document.getElementById('np-nav'); const pre = !!nav;
  if (!pre) { nav = document.createElement('nav'); nav.id = 'np-nav'; nav.className = 'np-nav'; document.body.prepend(nav); }
  nav.dataset.hy = '1'; R.classList.add('np-on');
  mega = document.createElement('div'); mega.id = 'np-mega'; mega.className = 'np-mega'; nav.after(mega);
  if (document.querySelector('#vt-stage')) { R.classList.add('np-host-vutru'); link('np-nav-vutru.css'); } else R.classList.add('np-pad');
  if (pre && nav.dataset.k === getLang() + getTheme()) { render(false); measure(); } else sync(); bindExplore(nav, mega, (id, opener) => import('./np-nav-sheet.js').then((m) => m.openMenuSheet(id, getLang(), opener)));
  bootPhone(); isPhone.addEventListener && isPhone.addEventListener('change', bootPhone);
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('np-gb')) return;
    const a = b.dataset.a;
    if (a === 'search') doSearch(); else if (a === 'lang') setLang(getLang() === 'vi' ? 'en' : 'vi'); else if (a === 'theme') themeClick(b);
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
  window.npNav = { sync, setTheme, setLang, getTheme, search: doSearch };
}
if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
