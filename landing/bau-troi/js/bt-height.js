// Thanh độ cao dọc (0 m ở đáy → 11.300 m ở đỉnh, 5 tầng cao bằng nhau nên thang phi tuyến): kéo ngón/chuột, bàn phím (↑↓ PgUp PgDn Home End), con lăn chuột, role=slider.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, S } from '../../kham-pha/engine/js/kp-state.js';
import { ZONES, MAX_H, posOf, heightOf, zoneAt, skyColors, rgb } from './bt-zones.js';

export const fmtM = (m) => Math.round(m).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US') + ' m';
export function initHeightBar(root, onChange, start = 0, names = {}) {
  const segs = [...ZONES].reverse().map((z, i) => { const s = h('i', { class: 'bt-dseg' }), p0 = (ZONES.length - i) / ZONES.length, a = skyColors(p0 - 0.02), b = skyColors(p0 - 0.2 + 0.02);
    s.style.background = `linear-gradient(${rgb(a.top)}, ${rgb(b.bottom)})`; return s; });
  const pill = h('span', { class: 'bt-dpill' }), thumb = h('span', { class: 'bt-dthumb' });
  const track = h('div', { class: 'bt-dtrack' }, ...segs, thumb);
  const bar = h('div', { class: 'bt-depth', role: 'slider', tabindex: '0', 'aria-orientation': 'vertical', 'aria-valuemin': '0', 'aria-valuemax': String(MAX_H) }, track, pill);
  root.append(bar);
  let ht = start;
  function render() {
    const top = (1 - posOf(ht)) * 100 + '%';
    thumb.style.top = top; pill.style.setProperty('--y', top); pill.textContent = fmtM(ht);
    const nm = names[zoneAt(ht).id]; bar.setAttribute('aria-valuenow', String(ht)); bar.setAttribute('aria-valuetext', `${fmtM(ht)}${nm ? ', ' + tr(nm) : ''}`);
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
