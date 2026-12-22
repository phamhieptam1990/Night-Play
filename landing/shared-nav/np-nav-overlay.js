// Ô tìm kiếm (desktop + mobile) và sheet "Khác" (mobile): dùng chung một lớp phủ.
import { tx } from './np-nav-i18n.js';
import { icon } from './np-nav-icons.js';

const R = document.documentElement;
const lng = () => ((R.lang || 'vi').toLowerCase().startsWith('en') ? 'en' : 'vi');
const th = () => (R.dataset.vtTheme ? (R.dataset.vtTheme === 'light' ? 'light' : 'dark') : R.dataset.theme === 'light' ? 'light' : R.dataset.theme === 'dark' ? 'dark' : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let cur = null;

export function closeOv(restore = true) {
  if (!cur) return; const { el, opener, onKey } = cur; cur = null;
  document.removeEventListener('keydown', onKey, true); el.classList.remove('np-show');
  setTimeout(() => el.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  if (restore && opener && opener.isConnected) opener.focus();
}
export function mount(kind, html, opener) {
  closeOv(false);
  const el = document.createElement('div'); el.className = 'np-ov np-ov-' + kind; el.dataset.th = th(); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="np-scrim" data-x="1"></div>' + html; document.body.append(el);
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeOv(); return; }
    if (e.key !== 'Tab') return;
    const f = [...el.querySelectorAll('a[href],button,input')].filter((x) => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  el.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) closeOv(); });
  cur = { el, opener, onKey }; void el.offsetWidth; el.classList.add('np-show'); return el;
}

export const openSearch = () => import('./np-nav-find.js').then((m) => m.openFind());

export function openMore(opener, api) {
  const L = lng(), dark = th() === 'dark';
  const el = mount('more', '<div class="np-panel np-sheet"><div class="np-grab" aria-hidden="true"></div><div class="np-sh-h"><h2 class="np-h2">' + tx(L, 'moreTitle') + '</h2><button type="button" class="np-x" data-x="1" aria-label="' + tx(L, 'close') + '">' + icon('close') + '</button></div>'
    + '<div class="np-list"><button type="button" class="np-lr" data-a="search"><span class="np-ic">' + icon('search') + '</span><span class="np-rt">' + tx(L, 'search') + '</span></button>'
    + '<div class="np-lr"><span class="np-ic">' + icon('lang') + '</span><span class="np-rt">' + tx(L, 'lang') + '</span><span class="np-seg" role="group" aria-label="' + tx(L, 'lang') + '"><button type="button" data-l="vi" aria-pressed="' + (L === 'vi') + '">VI</button><button type="button" data-l="en" aria-pressed="' + (L === 'en') + '">EN</button></span></div>'
    + '<div class="np-lr"><span class="np-ic">' + icon('moon') + '</span><span class="np-rt" id="np-th-l">' + tx(L, 'theme') + '</span><button type="button" class="np-sw" role="switch" data-a="theme" aria-checked="' + dark + '" aria-labelledby="np-th-l"><span></span></button></div></div></div>', opener);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'search') { closeOv(false); api.doSearch(); } else if (b.dataset.a === 'theme') { const to = b.getAttribute('aria-checked') === 'true' ? 'light' : 'dark'; api.setTheme(to); setTimeout(() => { el.dataset.th = th(); b.setAttribute('aria-checked', String(th() === 'dark')); }, 30); } else if (b.dataset.l && b.dataset.l !== L) { closeOv(false); api.setLang(b.dataset.l); }
  });
  setTimeout(() => el.querySelector('.np-lr').focus(), 30);
}
