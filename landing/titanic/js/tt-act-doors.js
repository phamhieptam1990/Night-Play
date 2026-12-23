// Cửa kín nước: mặt cắt dọc 16 khoang (mũi bên phải), nước tràn vào 5 khoang mũi; chạm đóng cửa thì nước dừng ở vách, rồi mũi chúi và nước tràn qua đỉnh vách (chỉ cao tới boong E).
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { loadAct, realPanel, stage, el, reduced, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import { LEN, N } from './tt-lab-sim.js';
import * as A from './tt-act-audio.js';

export default async function build() {
  const act = await loadAct(), real = realPanel(act.cards.doors), tot = LEN.reduce((a, b) => a + b, 0), W = 280, sc = W / tot; let timers = [], closed = false;
  const svg = el('svg', { viewBox: '0 0 320 150', role: 'img', 'aria-label': ta('door') }), g = el('g', { style: 'transform-origin:160px 80px;transition:transform 2s ease-in-out' });
  const xs = []; let x = 10 + W; LEN.forEach((l) => { x -= l * sc; xs.push(x); });                         // mép trái của khoang i (khoang 0 = mũi, bên phải)
  g.append(el('path', { d: `M10 40H${10 + W}l22 18-26 44H${10 + 14 * sc}L10 100z`, fill: 'var(--cell)', stroke: 'var(--label-2)', 'stroke-width': 2, transform: 'translate(0 0)' }));
  const water = LEN.map((l, i) => { const w = el('rect', { x: xs[i] + 1, y: 40, width: l * sc - 2, height: 60, fill: 'var(--ta-water)', opacity: 0.75, style: 'transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);transition:transform 2.400s ease-out' }); g.append(w); return w; });
  const doors = xs.slice(0, N - 1).map((xx) => { const d = el('rect', { x: xx - 1.500, y: 40, width: 3, height: 60, fill: 'var(--label-2)' }); const dr = el('rect', { x: xx - 3, y: 40, width: 6, height: 0, fill: 'var(--ta-bad)', style: 'transition:height .5s' }); g.append(d, dr); return dr; });
  const lbl = (t, xx, anchor) => { const e = el('text', { x: xx, y: 124, 'text-anchor': anchor, 'font-size': 11, fill: 'var(--label-2)' }); e.textContent = t; svg.append(e); };
  svg.append(g); lbl('◀ ' + ta('door.stern'), 12, 'start'); lbl(ta('door.bow') + ' ▶', 310, 'end');
  const msg = h('p', { class: 'ta-task', role: 'status' }, ta('door.hint')), btn = h('button', { class: 'ta-btn', type: 'button' }, ta('door.btn')), again = h('button', { class: 'ta-btn ta-alt', type: 'button', hidden: true }, ta('door.again'));
  const later = (f, ms) => timers.push(setTimeout(f, reduced() ? 30 : ms)); const clear = () => { timers.forEach(clearTimeout); timers = []; };
  function run() {
    clear(); closed = false; msg.textContent = ta('door.hint'); btn.disabled = false; again.hidden = true; real.close(); g.style.transform = 'rotate(0deg)';
      doors.forEach((d) => d.setAttribute('height', 0)); water.forEach((w) => { w.style.transition = 'none'; w.style.transform = 'scaleY(0)'; });
    later(() => { water.forEach((w, i) => { w.style.transition = ''; if (i < 5) w.style.transform = 'scaleY(' + (0.35 + 0.1 * (4 - i)) + ')'; }); A.thud(); }, 80);
  }
  btn.addEventListener('click', () => { if (closed) return; closed = true; btn.disabled = true; A.clank(); msg.textContent = ta('door.closed'); tell(msg.textContent); doors.forEach((d) => d.setAttribute('height', 60)); stamp('act', 'door');
    later(() => { g.style.transform = 'rotate(4deg)'; water[5].style.transform = 'scaleY(.25)'; msg.textContent = ta('door.spill'); tell(msg.textContent); A.bad(); }, 2500);
    later(() => { water[5].style.transform = 'scaleY(.7)'; water[6].style.transform = 'scaleY(.3)'; }, 4500); later(() => { again.hidden = false; real.open(); }, 5800); });
  again.addEventListener('click', run);
  const sv = h('div', { class: 'ta-dial ta-wide' }); sv.append(svg); const st = stage(msg, sv, btn, again, real.btn); st.append(real.panel); run();
  return { title: () => ta('door'), el: st, dispose: clear };
}
