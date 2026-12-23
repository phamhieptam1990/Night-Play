// Lớp phủ dùng chung (tìm kiếm, sheet menu).

const R = document.documentElement;
const lng = () => ((R.lang || 'vi').toLowerCase().startsWith('en') ? 'en' : 'vi');
const glassOk = () => !!document.querySelector('meta[name="np-glass"]');
const th = () => (R.dataset.vtTheme ? (R.dataset.vtTheme === 'light' ? 'light' : 'dark') : R.dataset.theme === 'light' ? 'light' : R.dataset.theme === 'dark' ? 'dark' : R.dataset.theme === 'glass' && glassOk() ? 'glass' : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let cur = null;

export function closeOv(restore = true) {
  if (!cur) return; const { el, opener, onKey } = cur; cur = null;
  document.removeEventListener('keydown', onKey, true); el.classList.remove('np-show'); document.documentElement.classList.remove('np-ov-open'); dispatchEvent(new CustomEvent('np:ov', { detail: null }));
  setTimeout(() => el.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  if (restore && opener && opener.isConnected) opener.focus();
}
export function mount(kind, html, opener, meta) {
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
  cur = { el, opener, onKey }; void el.offsetWidth; el.classList.add('np-show'); document.documentElement.classList.add('np-ov-open'); dispatchEvent(new CustomEvent('np:ov', { detail: { kind, id: meta && meta.id } })); return el;
}

export const openSearch = () => import('./np-nav-find.js').then((m) => m.openFind());
