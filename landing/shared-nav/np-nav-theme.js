// Chọn giao diện Sáng / Tối / Kính mờ (chỉ trang có <meta name="np-glass">; trang khác chỉ bật tắt sáng/tối như cũ). Menu nhỏ ở thanh trên + control 3 nút trong sheet "Khác".
import { tx } from './np-nav-i18n.js';
import { icon } from './np-nav-icons.js';

export const THEMES = [['light', 'sun'], ['dark', 'moon'], ['glass', 'drop']];
const cap = (t) => 'th' + t[0].toUpperCase() + t.slice(1);
export const themeIcon = (th, glassOk) => (glassOk ? (th === 'light' ? 'sun' : th === 'glass' ? 'drop' : 'moon') : th === 'dark' ? 'sun' : 'moon'); // 2 chế độ: icon là việc sẽ làm; 3 chế độ: icon là giao diện hiện tại
export function themeBtns(root, lang, th, glassOk) { // nút giao diện trên thanh: icon + nhãn theo trạng thái
  root.querySelectorAll('[data-a="theme"]').forEach((b) => {
    if (!glassOk) return;
    b.innerHTML = icon(themeIcon(th, true)); const l = tx(lang, 'themeT') + ': ' + tx(lang, cap(th)); b.setAttribute('aria-label', l); b.title = l; b.setAttribute('aria-haspopup', 'menu');
  });
}
let pop = null, off = null;
export function closePicker(focus) {
  if (!pop) return; const a = pop.anchor; pop.el.remove(); document.removeEventListener('pointerdown', off.d, true); document.removeEventListener('keydown', off.k, true); pop = null; off = null;
  if (focus && a && a.isConnected) a.focus();
}
export function openPicker(anchor, api) { // menu nhỏ thả xuống dưới nút giao diện
  if (pop) return closePicker();
  const lang = api.getLang(), th = api.getTheme(), el = document.createElement('div');
  el.className = 'np-thpop'; el.dataset.th = th; el.setAttribute('role', 'menu'); el.setAttribute('aria-label', tx(lang, 'themeT'));
  el.innerHTML = THEMES.map(([t, ic]) => '<button type="button" role="menuitemradio" data-t="' + t + '" aria-checked="' + (t === th) + '">' + icon(ic) + '<span>' + tx(lang, cap(t)) + '</span></button>').join('');
  document.body.append(el); const r = anchor.getBoundingClientRect(), w = el.offsetWidth;
  el.style.top = Math.round(r.bottom + 8) + 'px'; el.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.right - w))) + 'px';
  pop = { el, anchor };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { closePicker(true); api.setTheme(b.dataset.t); } });
  off = { d: (e) => { if (!el.contains(e.target) && !anchor.contains(e.target)) closePicker(false); }, k: (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closePicker(true); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const L = [...el.querySelectorAll('button')], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus(); } } };
  document.addEventListener('pointerdown', off.d, true); document.addEventListener('keydown', off.k, true);
  (el.querySelector('[aria-checked="true"]') || el.firstChild).focus({ preventScroll: true });
}
