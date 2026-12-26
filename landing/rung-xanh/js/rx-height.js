// Thanh tầng rừng dọc (0 m ở đáy → 60 m ở đỉnh, 5 tầng cao bằng nhau): kéo ngón/chuột, bàn phím (↑↓ PgUp PgDn Home End), con lăn chuột, role=slider.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, S } from '../../kham-pha/engine/js/kp-state.js';
import { LAYERS, MAX_H, posOf, heightOf, layerAt, rgb } from './rx-zones.js';

const fmt = (m) => m.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US') + ' m';
export function initHeightBar(root, onChange, start = 0, names = {}) {
  const split = (c) => rgb([c >> 16, (c >> 8) & 255, c & 255]);
  const segs = [...LAYERS].reverse().map((z) => { const s = h('i', { class: 'rx-dseg' }); s.style.background = `linear-gradient(${split(z.day[0])}, ${split(z.day[1])})`; return s; });
  const pill = h('span', { class: 'rx-dpill' }), thumb = h('span', { class: 'rx-dthumb' });
  const track = h('div', { class: 'rx-dtrack' }, ...segs, thumb);
  const bar = h('div', { class: 'rx-depth', role: 'slider', tabindex: '0', 'aria-orientation': 'vertical', 'aria-valuemin': '0', 'aria-valuemax': String(MAX_H) }, track, pill);
  root.append(bar);
  let ht = start;
  function render() {
    const top = (1 - posOf(ht)) * 100 + '%';
    thumb.style.top = top; pill.style.top = top; pill.textContent = fmt(ht);
    const nm = names[layerAt(ht).id]; bar.setAttribute('aria-valuenow', String(ht)); bar.setAttribute('aria-valuetext', `${fmt(ht)}${nm ? ', ' + tr(nm) : ''}`);
    bar.setAttribute('aria-label', t('depth.slider'));
  }
  function set(m, silent) { ht = Math.max(0, Math.min(MAX_H, Math.round(m))); render(); if (!silent) onChange(ht); }
  const fromEvent = (e) => { const r = track.getBoundingClientRect(); set(heightOf(1 - (e.clientY - r.top) / r.height)); };
  let drag = false;
  bar.addEventListener('pointerdown', (e) => { drag = true; bar.setPointerCapture(e.pointerId); fromEvent(e); e.preventDefault(); });
  bar.addEventListener('pointermove', (e) => { if (drag) fromEvent(e); });
  const end = () => { drag = false; }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  const step = (d) => set(heightOf(Math.min(0.9999, Math.max(0, posOf(ht) + d))));
  bar.addEventListener('keydown', (e) => {
    const k = { ArrowUp: 0.01, ArrowRight: 0.01, ArrowDown: -0.01, ArrowLeft: -0.01, PageUp: 0.1, PageDown: -0.1 }[e.key];
    if (k != null) { e.preventDefault(); step(k); } else if (e.key === 'Home') { e.preventDefault(); set(0); } else if (e.key === 'End') { e.preventDefault(); set(MAX_H); }
  });
  document.getElementById('kp-canvas')?.addEventListener('wheel', (e) => { e.preventDefault(); step(-Math.sign(e.deltaY) * 0.012); }, { passive: false });
  render(); onChange(ht);
  return { set, get height() { return ht; }, refresh: render };
}
