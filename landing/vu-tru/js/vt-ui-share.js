// Chế độ chụp ảnh: nút máy ảnh ở mọi cảnh -> ẩn UI, khung xem (Phim 2.39:1 / Vuông / Dọc 9:16), nút chụp (loé trắng + tiếng màn trập), "Chia sẻ nơi này", rồi màn xem trước.
import { h } from './vt-ui-dom.js';
import { S, onLang } from './vt-ui-state.js';
import { st } from './vt-share-text.js';
import { initShareCtx, place } from './vt-share-ctx.js';
import { grab, cropRect, RATIO, shutterSound } from './vt-share-capture.js';
import { shareLink } from './vt-share-link.js';
import { openPreview } from './vt-ui-share-preview.js';
import { initArUi } from './vt-ar-ui.js';
import { initSoundRealUi } from './vt-ui-sound-real.js';
import { initAnthemUi } from './vt-ui-anthem.js';

const svg = (d, cls) => { const s = h('span', { class: 'vt-ic ' + (cls || ''), 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`; return s; };
const CAM = '<path d="M4 8.5A1.5 1.5 0 0 1 5.500 7h2.200l1.100-1.800A1.500 1.500 0 0 1 10.100 4.500h3.800a1.500 1.500 0 0 1 1.300.7L16.300 7h2.200A1.500 1.500 0 0 1 20 8.500v8.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17z"/><circle cx="12" cy="12.600" r="3.400"/>';
const LINK = '<path d="M12 15V4M8.500 7.500 12 4l3.500 3.500"/><path d="M7 11H6.200A1.700 1.700 0 0 0 4.500 12.700v5.600A1.700 1.700 0 0 0 6.200 20h11.600a1.700 1.700 0 0 0 1.700-1.700v-5.600A1.700 1.700 0 0 0 17.800 11H17"/>';
const X = '<path d="M6 6l12 12M18 6 6 18"/>';

export function initShareUi(root, data) {
  initShareCtx(data); initArUi(data); initSoundRealUi(data); initAnthemUi();
  const reduce = () => document.documentElement.dataset.vtMotion === 'reduce';
  let kind = 'film', on = false, tT = 0;
  const camBtn = h('button', { class: 'vt-circ vt-shotbtn', type: 'button', 'aria-label': st('cam'), onclick: () => enter() }, svg(CAM));
  const mask = h('div', { class: 'vt-shot-mask', 'aria-hidden': 'true' });
  const closeB = h('button', { class: 'vt-circ vt-shot-x', type: 'button', onclick: () => leave() }, svg(X));
  const linkB = h('button', { class: 'vt-shot-link', type: 'button', onclick: () => shareLink(say) }, svg(LINK), h('span'));
  const seg = h('div', { class: 'vt-seg vt-shot-seg', role: 'group' });
  const shut = h('button', { class: 'vt-shutter', type: 'button', onclick: () => snap() }, h('i'));
  const toast = h('div', { class: 'vt-shot-toast', role: 'status', 'aria-live': 'polite', hidden: true });
  const flash = h('div', { class: 'vt-shot-flash', 'aria-hidden': 'true' });
  const ui = h('div', { class: 'vt-shot-ui', hidden: true }, mask, closeB, linkB, h('div', { class: 'vt-shot-bar' }, seg, shut), toast);
  root.append(camBtn, ui); document.body.append(flash);
  const say = (m) => { clearTimeout(tT); toast.textContent = m; toast.hidden = false; tT = setTimeout(() => { toast.hidden = true; }, 2600); };
  const labels = () => {
    camBtn.setAttribute('aria-label', st('cam')); closeB.setAttribute('aria-label', st('close')); shut.setAttribute('aria-label', st('shutter')); linkB.lastChild.textContent = st('linkBtn'); seg.setAttribute('aria-label', st('frameLbl'));
    seg.replaceChildren(...[['film', 'film'], ['square', 'square'], ['story', 'story']].map(([v, key]) => h('button', { class: 'vt-segb', type: 'button', 'aria-pressed': String(kind === v), onclick: () => { kind = v; labels(); fit(); } }, st(key))));
  };
  function fit() { // khung cắt hiển thị đúng vùng sẽ lưu (cắt giữa canvas)
    const r = cropRect(innerWidth, innerHeight, RATIO[kind]); Object.assign(mask.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  }
  const key = (e) => { if (e.key === 'Escape' && on) { e.stopPropagation(); leave(); } else if ((e.key === 'Enter' || e.key === ' ') && on && e.target === document.body) { e.preventDefault(); snap(); } };
  const hide = (on) => dispatchEvent(new CustomEvent('vt:shot-hide', { detail: { on } }));
  function enter() { on = true; hide(true); ui.hidden = false; document.documentElement.dataset.vtShot = '1'; labels(); fit(); }
  function leave() { on = false; hide(false); ui.hidden = true; delete document.documentElement.dataset.vtShot; }
  let busy = false;
  async function snap() {
    if (busy || document.body.classList.contains('vt-cine-on')) return; busy = true; shut.disabled = true;
    const pl = place(); if (S.sound) shutterSound();
    if (!reduce()) { flash.classList.remove('vt-go'); void flash.offsetWidth; flash.classList.add('vt-go'); }
    const raw = await grab(); busy = false; shut.disabled = false;
    if (!raw) { say(st('fail')); return; }
    ui.hidden = true; // xem trước phủ lên; "Chụp lại" quay về chế độ chụp, "Đóng" thoát hẳn
    openPreview({ raw, pl, kind, onKind: (k) => { kind = k; }, onAgain: (done) => { if (done) leave(); else { ui.hidden = false; labels(); fit(); } } });
  }
  addEventListener('resize', () => on && fit()); document.addEventListener('keydown', key, true); onLang(labels); labels();
  const vis = (sc) => { camBtn.hidden = sc === 'intro'; document.documentElement.toggleAttribute('data-vt-shotbtn', !camBtn.hidden); };
  addEventListener('vt:scene', (e) => { const sc = (e.detail || {}).scene; vis(sc); if (on && sc === 'intro') leave(); });
  window.vtShare = { enter, leave, snap, place, get kind() { return kind; }, set kind(v) { kind = v; labels(); fit(); } };
}
