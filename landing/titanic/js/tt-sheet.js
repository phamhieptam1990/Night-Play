// Sheet kiểu iOS 3 nấc (thấp · vừa · cao) nằm trên tab bar. Mặc định nấc vừa (~40% màn) để vẫn thấy cảnh 3D; kéo thanh đầu để đổi nấc, kéo xuống hết cỡ để đóng.
import { h, icon } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { S, setSetting } from './tt-state.js';
import { panel, wideMode, sideMode } from './tt-panel.js';

let cur = null;
const reduced = () => document.documentElement.dataset.ttMotion === 'reduce';
export { sideMode };
export const sheetOpen = () => !!cur;
export function closeSheet() {
  if (!cur) return;
  const c = cur; cur = null;
  document.removeEventListener('keydown', c.key, true);
  c.root.dataset.sheet = '0'; c.scrim.classList.remove('tt-show'); c.sheet.style.height = '0px';
  setTimeout(() => c.scrim.remove(), reduced() ? 0 : 420);
  panel.px = 0; c.root.dataset.panel = '0'; c.root.style.setProperty('--pw', '0px'); c.onSize?.(0); c.onClose?.();
}
// nấc: [thấp (chỉ thanh đầu), vừa, cao] tính theo px, từ khoảng trống phía trên tab bar
function detents(root, low) {
  if (wideMode()) { const H = Math.max(240, innerHeight - 24); return [H, H, H]; }   // bảng bên phải cao hết vùng
  const dk = root.querySelector('.tt-dock').getBoundingClientRect();
  const free = dk.top - 6 - Math.max(12, parseFloat(getComputedStyle(root).getPropertyValue('--safe-t')) || 12);
  const full = Math.max(160, Math.round(free)), big = (document.documentElement.dataset.ttFs | 0) >= 3;
  if (sideMode()) return [Math.min(full, 84), full, full];          // màn ngang thấp: bảng cạnh bên cao hết vùng
  const mid = Math.min(full, Math.max(200, Math.round(innerHeight * (big ? 0.5 : 0.415))));   // cỡ chữ lớn: nấc vừa vẫn ≤ 55% màn
  return [Math.min(mid, low || 84), mid, full];
}
export function openSheet({ root, title, build, onClose, onSize, cls = '', start = 1, low = 0 }) {
  closeSheet();
  const body = h('div', { class: 'tt-sheet-body' }), head = h('div', { class: 'tt-sheet-head' });
  const grab = h('div', { class: 'tt-sgrab', 'aria-hidden': 'true' }, h('span'));
  const sheet = h('div', { class: 'tt-sheet ' + cls, role: 'dialog', 'data-float-panel': '', 'aria-modal': 'true', tabindex: '-1' }, grab, head, body);
  const scrim = h('div', { class: 'tt-scrim', onclick: (e) => { if (e.target === scrim) closeSheet(); } }, sheet);
  const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (sideMode() && !scrim.dataset.collapsed) setCollapsed(true); else closeSheet(); } };
  const handle = h('button', { class: 'tt-phandle', type: 'button', 'aria-expanded': 'false', onclick: () => setCollapsed(false) }, icon('chev'));
  const colBtn = h('button', { class: 'tt-hbtn tt-pcol', type: 'button', onclick: () => setCollapsed(true) }, icon('chev'));
  scrim.append(handle);
  // panel.px = bề rộng bảng + lề phải; 0 khi thu gọn hoặc không ở chế độ cạnh bên. Cảnh 3D/dock/HUD đọc panel.px và --pw
  const sync = () => {
    const col = !!scrim.dataset.collapsed && sideMode(); sheet.inert = col; sheet.setAttribute('aria-hidden', String(col));
    panel.px = sideMode() && !col ? Math.round(sheet.getBoundingClientRect().width + 12) : 0;
    root.dataset.panel = panel.px ? '1' : '0'; root.style.setProperty('--pw', panel.px + 'px'); handle.setAttribute('aria-expanded', String(!col)); onSize?.(sheet.offsetHeight);
  };
  const setCollapsed = (v, save = true) => {
    if (v) scrim.dataset.collapsed = '1'; else delete scrim.dataset.collapsed;
    if (save) setSetting({ panelCollapsed: !!v });
    sync(); (v ? handle : sheet).focus({ preventScroll: true });
  };
  let D = [84, 200, 400], idx = 1;
  const size = (v, animate = true) => {
    sheet.classList.toggle('tt-dragging', !animate); sheet.style.height = v + 'px';
    const near = D.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(D[b] - v) ? i : b), 0);
    sheet.dataset.detent = String(near); onSize?.(v);
  };
  const setIdx = (i) => { idx = Math.max(0, Math.min(2, i)); size(D[idx]); };
  body.addEventListener('scroll', () => { sheet.dataset.scrolled = body.scrollTop > 34 ? '1' : '0'; }, { passive: true });
  const render = () => {
    const y = body.scrollTop, ti = title();
    handle.setAttribute('aria-label', t('panel.show')); colBtn.setAttribute('aria-label', t('panel.hide')); colBtn.title = t('panel.hide'); handle.title = t('panel.show');
    head.replaceChildren(colBtn, h('h2', { class: 'tt-sheet-title' }, ti), h('button', { class: 'tt-hbtn tt-hdone', type: 'button', onclick: closeSheet }, t('nav.done')));
    sheet.setAttribute('aria-label', ti);
    body.replaceChildren(h('h2', { class: 'tt-ltitle', 'aria-hidden': 'true' }, ti), build());
    body.scrollTop = y;
  };
  // kéo thanh đầu: đổi nấc có quán tính; chạm không kéo = đổi nấc vừa <-> cao
  let y0 = null, h0 = 0, t0 = 0, moved = 0, cur0 = 0;
  head.addEventListener('pointerdown', (e) => { if (e.target.closest('button')
    || sideMode()) return; y0 = e.clientY; h0 = cur0 = sheet.offsetHeight; t0 = performance.now(); moved = 0; head.setPointerCapture?.(e.pointerId); });
  head.addEventListener('pointermove', (e) => { if (y0 == null) return; moved = Math.max(moved, Math.abs(e.clientY - y0)); cur0 = Math.max(24, Math.min(D[2],
    h0 - (e.clientY - y0))); size(cur0, false); });
  const up = (e) => {
    if (y0 == null) return; const v = (y0 - e.clientY) / Math.max(1, performance.now() - t0); y0 = null; sheet.classList.remove('tt-dragging');
    if (moved < 6) { setIdx(idx === 2 ? 1 : 2); return; }
    const goal = cur0 + v * 160;
    if (goal < D[0] - 40) { closeSheet(); return; }
    setIdx(D.reduce((b, x, i) => (Math.abs(x - goal) < Math.abs(D[b] - goal) ? i : b), 0));
  };
  head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
  render();
  root.append(scrim); root.dataset.sheet = '1'; document.addEventListener('keydown', key, true);
  cur = { root, scrim, sheet, key, onClose, onSize, render, raise: () => setIdx(2), relayout() { D = detents(root, low); size(D[idx]); sync(); } };
  D = detents(root, low); sheet.style.height = '0px'; sheet.dataset.detent = '1';
  if (S.panelCollapsed) setSetting({ panelCollapsed: false });                      // mở mục mới từ tab bar = hiện bảng
  requestAnimationFrame(() => { scrim.classList.add('tt-show'); setIdx(start); sync(); sheet.focus({ preventScroll: true }); });
  return cur;
}
addEventListener('resize', () => cur?.relayout());
export const rerenderSheet = () => cur?.render();
export const raiseSheet = () => cur?.raise();
export const relayoutSheet = () => cur?.relayout();
