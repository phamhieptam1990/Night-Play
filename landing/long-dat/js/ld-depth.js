// Thanh độ sâu dọc (mặt đất ở đỉnh → cột hoá thạch ở đáy, 4 tầng cao bằng nhau nên thang phi tuyến): kéo ngón/chuột, bàn phím (↑↓ PgUp PgDn Home End), con lăn chuột, role=slider.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { ZONES, PMAX, depthAt } from './ld-zones.js';
import { maAt } from './ld-eras.js';
import { fmtDepth, fmtMa } from './ld-data.js';

const SEG = [
  ['#5a3c24', '#3a2616'],
  ['#343b4f', '#10141f'],
  ['#1f7482', '#04182a'],
  ['#cdbb94', '#8a5e6a']
];
export const labelAt = (p) => {
  const { zone, d } = depthAt(p);
  return zone.kind === 'fossil' ? '≈ ' + fmtMa(maAt(d)) : fmtDepth(d);
};
export function initDepthBar(root, onChange, start = 0, names = {}) {
  const segs = ZONES.map((z, i) => {
    const s = h('i', { class: 'ld-dseg' });
    s.style.background = `linear-gradient(${SEG[i][0]}, ${SEG[i][1]})`;
    return s;
  });
  const pill = h('span', { class: 'ld-dpill' }),
    thumb = h('span', { class: 'ld-dthumb' }),
    track = h('div', { class: 'ld-dtrack' }, ...segs, thumb);
  const bar = h(
    'div',
    { class: 'ld-depth', role: 'slider', tabindex: '0', 'aria-orientation': 'vertical', 'aria-valuemin': '0', 'aria-valuemax': String(PMAX) },
    track,
    pill
  );
  root.append(bar);
  let pos = start;
  function render() {
    const top = (pos / PMAX) * 100 + '%';
    thumb.style.top = top;
    pill.style.top = top;
    pill.textContent = labelAt(pos);
    const nm = names[depthAt(pos).zone.id];
    bar.setAttribute('aria-valuenow', String(pos));
    bar.setAttribute('aria-valuetext', `${labelAt(pos)}${nm ? ', ' + tr(nm) : ''}`);
    bar.setAttribute('aria-label', t('depth.slider'));
  }
  function set(v, silent) {
    pos = Math.max(0, Math.min(PMAX - 1, Math.round(v)));
    render();
    if (!silent) onChange(pos);
  }
  const fromEvent = (e) => {
    const r = track.getBoundingClientRect();
    set(((e.clientY - r.top) / r.height) * PMAX);
  };
  let drag = false;
  bar.addEventListener('pointerdown', (e) => {
    drag = true;
    bar.setPointerCapture(e.pointerId);
    fromEvent(e);
    e.preventDefault();
  });
  bar.addEventListener('pointermove', (e) => {
    if (drag) fromEvent(e);
  });
  const end = () => {
    drag = false;
  };
  bar.addEventListener('pointerup', end);
  bar.addEventListener('pointercancel', end);
  bar.addEventListener('keydown', (e) => {
    const k = { ArrowDown: 8, ArrowRight: 8, ArrowUp: -8, ArrowLeft: -8, PageDown: 100, PageUp: -100 }[e.key];
    if (k != null) {
      e.preventDefault();
      set(pos + k);
    } else if (e.key === 'Home') {
      e.preventDefault();
      set(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      set(PMAX - 1);
    }
  });
  document.getElementById('kp-canvas')?.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      set(pos + Math.sign(e.deltaY) * 12);
    },
    { passive: false }
  );
  render();
  onChange(pos);
  return {
    set,
    get pos() {
      return pos;
    },
    refresh: render
  };
}
