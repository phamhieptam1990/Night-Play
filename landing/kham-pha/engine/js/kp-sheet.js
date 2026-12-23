// Sheet modal kiểu iOS (Tìm, Cài đặt): thanh điều hướng, tiêu đề lớn thu nhỏ khi cuộn, vuốt xuống để đóng. Một sheet một lúc.
import { h, icon } from './kp-dom.js';
import { t } from './kp-state.js';

let cur = null;
const FOCUSABLE = 'button:not([disabled]), input, [href], [tabindex]:not([tabindex="-1"])';
const reduced = () => document.documentElement.dataset.kpMotion === 'reduce';
export const sheetOpen = () => !!cur;
export function closeSheet() {
  if (!cur) return;
  const c = cur; cur = null;
  document.removeEventListener('keydown', c.key, true);
  c.scrim.classList.remove('kp-show'); c.sheet.style.transform = '';
  setTimeout(() => c.scrim.remove(), reduced() ? 0 : 420);
  c.opener?.focus?.(); c.onClose?.();
}
function dragDismiss(sheet, zones) {
  let y0 = null, dy = 0, t0 = 0;
  const down = (e) => { if (e.target.closest('button,input')) return; y0 = e.clientY; dy = 0; t0 = performance.now();
    e.currentTarget.setPointerCapture?.(e.pointerId); sheet.classList.add('kp-dragging'); };
  const move = (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
  const up = () => {
    if (y0 == null) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; sheet.classList.remove('kp-dragging');
    if (dy > 90 || v > 0.7) closeSheet(); else sheet.style.transform = '';
  };
  zones.forEach((z) => { z.addEventListener('pointerdown', down); z.addEventListener('pointermove', move); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); });
}
export function openSheet({ title, build, opener, onClose, cls = '', large, back, headNode, search, doneKey = 'nav.done' }) {
  closeSheet();
  const body = h('div', { class: 'kp-sheet-body' }), headC = h('div', { class: 'kp-sheet-head' });
  const grab = h('div', { class: 'kp-sgrab', 'aria-hidden': 'true' }, h('span'));
  const sheet = h('div', { class: 'kp-sheet ' + cls, role: 'dialog', 'aria-modal': 'true', 'data-search': search ? '1' : '0', tabindex: '-1' }, grab, headC, body);
  const scrim = h('div', { class: 'kp-scrim', onclick: (e) => { if (e.target === scrim) closeSheet(); } }, sheet);
  const key = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); return; }
    if (e.key !== 'Tab') return;
    const f = [...sheet.querySelectorAll(FOCUSABLE)].filter((n) => !n.hidden); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  body.addEventListener('scroll', () => { sheet.dataset.scrolled = body.scrollTop > 34 ? '1' : '0'; }, { passive: true });
  const render = () => {
    const y = body.scrollTop, ti = title(), bk = back && back(), isL = !!(large && large());
    const done = h('button', { class: 'kp-hbtn kp-hdone', type: 'button', onclick: closeSheet }, t(doneKey));
    const mid = headNode ? headNode() : h('h2', { class: 'kp-sheet-title', id: 'kp-sheet-t' }, ti);
    const lead = bk ? h('button', { class: 'kp-hbtn kp-hback', type: 'button', onclick: bk.fn }, icon('back'), bk.label) : h('span');
    headC.replaceChildren(...(headNode ? [mid, done] : [lead, mid, done]));
    sheet.dataset.large = isL ? '1' : '0'; sheet.setAttribute('aria-label', ti);
    body.replaceChildren(...(isL ? [h('h2', { class: 'kp-ltitle', 'aria-hidden': 'true' }, ti)] : []), build());
    body.scrollTop = y;
  };
  render(); dragDismiss(sheet, [headC]);
  document.body.append(scrim); document.addEventListener('keydown', key, true);
  cur = { scrim, sheet, key, opener, onClose, render };
  requestAnimationFrame(() => { scrim.classList.add('kp-show'); sheet.focus({ preventScroll: true }); });
  return cur;
}
export function rerenderSheet() { cur?.render(); }
