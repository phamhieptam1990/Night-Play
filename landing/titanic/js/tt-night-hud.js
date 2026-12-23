// HUD Đêm định mệnh: một chip mảnh (Phát/Dừng · giờ tàu + tốc độ · Thoát) và phụ đề mốc (tiêu đề, mô tả khi sheet đóng). Màu chỉ dùng biến token.
import { h } from './tt-dom.js';
import { nt, certLabel } from './tt-night-i18n.js';
import { S } from './tt-state.js';
import { pick } from './tt-places.js';
import * as C from './tt-night-clock.js';
import { TTHud } from './tt-hud.js';

const IC = { play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', pause: '<path d="M8 5.500v13M16 5.500v13"/>',
  prev: '<path d="M7 5.500v13M18 6l-9 6 9 6z" fill="currentColor"/>', next: '<path d="M17 5.500v13M6 6l9 6-9 6z" fill="currentColor"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>' };
export function nicon(n) {
  const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; return s;
}
export function createHud(root, { onClose }) {
  const play = h('button', { class: 'tt-nb', type: 'button', onclick: () => C.toggle() }), spd = h('button', { class: 'tt-nsp', type: 'button',
    onclick: () => C.setSpeed(C.SPEEDS[(C.SPEEDS.indexOf(C.clock.speed) + 1) % 3]) });
  const time = h('b', { class: 'tt-ntm' }), close = h('button', { class: 'tt-nb tt-nx', type: 'button', onclick: () => onClose() }, nicon('close'));
  const badge = h('i', { class: 'tt-ndot' }), title = h('span', { class: 'tt-nttl' });
  const open = h('button', { class: 'tt-nopen', type: 'button', onclick: () => dispatchEvent(new Event('tt-night-card')) }, badge, title);
  // MỘT dải mảnh: ▶ giờ · tốc độ · ✕ · tên mốc (chạm tên mốc mở thẻ chi tiết). Vùng chạm 44px lớn hơn dải 36px nhờ lề âm.
  const chip = h('div', { class: 'tt-nchip tt-glass', role: 'group' }, play, time, spd, close, open);
  const box = h('div', { class: 'tt-nhud', hidden: true }, chip); root.append(box); TTHud.slot('R2', box, 2);
  const water = h('div', { class: 'tt-nwater', 'aria-hidden': 'true' }); root.append(water);
  function texts() {
    const on = C.clock.playing; play.replaceChildren(nicon(on ? 'pause' : 'play')); play.setAttribute('aria-label', on ? nt('pause') : nt('play')); play.setAttribute('aria-pressed', String(on));
    spd.setAttribute('aria-label', nt('speed') + ' ' + C.clock.speed + '×'); spd.textContent = C.clock.speed + '×';
    close.setAttribute('aria-label', nt('close')); close.title = nt('close'); chip.setAttribute('aria-label', nt('walkClock'));
  }
  function tick() { time.textContent = C.hhmm(C.clock.T, C.clock.speed === 1); }
  function marker() {
const e = C.current(); if (!e) return; title.textContent = pick(e.title, S.lang);
      open.setAttribute('aria-label', pick(e.title, S.lang) + ' · ' + certLabel(e.certainty)); badge.dataset.c = e.certainty; badge.title = certLabel(e.certainty);
  }
  const unsub = [C.onState(texts), C.onTick(tick), C.onMarker(marker)];
  texts(); tick(); marker();
  return { show: (v) => { box.hidden = !v; }, texts, marker, tick, water: (k) => { water.style.opacity = k.toFixed(2); }, destroy() { unsub.forEach((f) => f()); box.remove(); water.remove(); } };
}
