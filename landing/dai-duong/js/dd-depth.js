// Thanh độ sâu dọc (0 → 10.994 m, 5 vùng cao bằng nhau): kéo ngón/chuột, bàn phím (↑↓ PgUp PgDn Home End), role=slider.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, S } from '../../kham-pha/engine/js/kp-state.js';
import { ZONES, MAX_DEPTH, posOf, depthOf, zoneAt, rgb } from './dd-zones.js';

const fmt = (m) => m.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US') + ' m';
export function initDepthBar(root, onChange, start = 12) {
  const split = (c) => rgb([c >> 16, (c >> 8) & 255, c & 255]);
  const segs = ZONES.map((z) => {
    const s = h('i', { class: 'kp-dseg' }); s.style.background = `linear-gradient(${split(z.c[0])}, ${split(z.c[1])})`; return s;
  });
  const pill = h('span', { class: 'kp-dpill' }), thumb = h('span', { class: 'kp-dthumb' });
  const track = h('div', { class: 'kp-dtrack' }, ...segs, thumb);
  const bar = h('div', { class: 'kp-depth', role: 'slider', tabindex: '0', 'aria-orientation': 'vertical', 'aria-valuemin': '0', 'aria-valuemax': String(MAX_DEPTH) }, track, pill);
  root.append(bar);
  let depth = start;
  function render() {
    const p = posOf(depth);
    thumb.style.top = p * 100 + '%'; pill.style.top = p * 100 + '%';
    pill.textContent = fmt(depth);
    bar.setAttribute('aria-valuenow', String(depth)); bar.setAttribute('aria-valuetext', `${fmt(depth)}, ${t('zone.' + zoneAt(depth).id)}`);
    bar.setAttribute('aria-label', t('depth.slider'));
  }
  function set(m, silent) { depth = Math.max(0, Math.min(MAX_DEPTH, Math.round(m))); render(); if (!silent) onChange(depth); }
  const fromEvent = (e) => { const r = track.getBoundingClientRect(); set(depthOf((e.clientY - r.top) / r.height)); };
  let drag = false;
  bar.addEventListener('pointerdown', (e) => { drag = true; bar.setPointerCapture(e.pointerId); fromEvent(e); e.preventDefault(); });
  bar.addEventListener('pointermove', (e) => { if (drag) fromEvent(e); });
  const end = () => { drag = false; }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  bar.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 0.01, ArrowRight: 0.01, ArrowUp: -0.01, ArrowLeft: -0.01, PageDown: 0.1, PageUp: -0.1 }[e.key];
    if (step != null) { e.preventDefault(); set(depthOf(Math.min(0.9999, Math.max(0, posOf(depth) + step)))); }
    else if (e.key === 'Home') { e.preventDefault(); set(0); } else if (e.key === 'End') { e.preventDefault(); set(MAX_DEPTH); }
  });
  render(); onChange(depth);
  return { set, get depth() { return depth; }, refresh: render };
}
