// Điện báo máy ở đài chỉ huy: chạm một lệnh trên mặt số, kim đồng thau gạt tới, chuông kêu, phòng máy đáp bằng kim thứ hai. Thử thách: STOP rồi FULL ASTERN. Tab "Bánh lái": lệnh Hard a-starboard.
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { loadAct, realPanel, stage, el, reduced, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import * as A from './tt-act-audio.js';

const ORD = [['st', 0], ['ds', 30], ['sa', 60], ['fh', 90], ['fa', 120], ['da', -30], ['ha', -60], ['fu', -90], ['sb', 180]];       // góc (độ) trên mặt số, + = nghiêng sang phải (tiến)
const SHORT = { st: 'STOP', ds: 'D.SLOW', sa: 'SLOW', fh: 'HALF', fa: 'FULL', da: 'D.SLOW', ha: 'HALF', fu: 'FULL', sb: 'STAND BY' };
const pt = (r, deg) => [150 + r * Math.sin((deg * Math.PI) / 180), 150 - r * Math.cos((deg * Math.PI) / 180)];
const wedge = (a) => { const a0 = a - 14.500, a1 = a + 14.500, [x0, y0] = pt(142, a0), [x1, y1] = pt(142, a1), [x2, y2] = pt(60, a1), [x3, y3] = pt(60, a0);
  return `M${x0} ${y0}A142 142 0 0 1 ${x1} ${y1}L${x2} ${y2}A60 60 0 0 0 ${x3} ${y3}Z`; };
export default async function build(ctx) {
  const act = await loadAct(), real = realPanel(act.cards.telegraph), real2 = realPanel(act.cards.rudder);
  let seq = [], done = false;
  const task = h('p', { class: 'ta-task' }, ta('tel.task')), hint = h('p', { class: 'ta-hint' }, ta('tel.hint')), reply = h('p', { class: 'ta-hint' });
  const svg = el('svg', { viewBox: '0 0 300 300', role: 'group', 'aria-label': ta('tel'), class: 'ta-tel-svg' });
  svg.append(el('circle', { cx: 150, cy: 150, r: 148, fill: 'var(--ta-brass-d)' }), el('circle', { cx: 150, cy: 150, r: 142, fill: 'var(--cell)', stroke: 'var(--ta-brass)', 'stroke-width': 3 }));
  const orders = ORD.map(([id, a]) => {
    const g = el('g', { class: 'ta-tel-o', role: 'button', tabindex: 0, 'aria-label': ta('o.' + id) + ', ' + SHORT[id] }), p = el('path', { d: wedge(a), fill: 'var(--fill)', stroke: 'var(--separator)', 'stroke-width': 1 });
    const [tx, ty] = pt(118, a), t = el('text', { x: tx, y: ty, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'var(--label)', 'pointer-events': 'none' });
      t.textContent = SHORT[id];
    g.append(p, t); g.addEventListener('click', () => order(id, a)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); order(id, a); } });
      svg.append(g); return { id, p, g };
  });
  [['AHEAD', 214, 190], ['ASTERN', 86, 190]].forEach(([w, x, y]) => {  const t = el('text', { x, y, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: 'var(--label-2)', 'letter-spacing': 1, 'pointer-events': 'none' }); t.textContent = w; svg.append(t); });
  const rep = el('g', { style: 'transform-origin:150px 150px;transition:transform .7s var(--spring)' }), hand = el('g', { style: 'transform-origin:150px 150px;transition:transform .55s var(--spring)' });
  rep.append(el('path', { d: 'M150 150L146 80L150 72L154 80Z', fill: 'var(--green)', opacity: 0.9 }));
    hand.append(el('path', { d: 'M150 168L143 150L147 70L150 62L153 70L157 150Z', fill: 'var(--ta-brass)', stroke: 'var(--ta-brass-d)', 'stroke-width': 1.500 }));
  svg.append(rep, hand, el('circle', { cx: 150, cy: 150, r: 9, fill: 'var(--ta-brass-d)', stroke: 'var(--ta-brass)', 'stroke-width': 2 }));
  const sv = h('div', { class: 'ta-dial' }); sv.append(svg);
  const set = (g, a) => { g.style.transform = `rotate(${a}deg)`; };
  function order(id, a) {
    set(hand, a); A.bell(2); orders.forEach((o) => o.p.setAttribute('fill', o.id === id ? 'var(--tint-bg)' : 'var(--fill)')); reply.textContent = ta('tel.wait'); tell(ta('o.' + id));
    setTimeout(() => { if (!sv.isConnected) return; set(rep, a); A.bell(1, 660); reply.textContent = ta('tel.reply') + ': ' + SHORT[id]; }, reduced() ? 50 : 900);
    seq.push(id); seq = seq.slice(-2);
    if (!done && seq[0] === 'st' && seq[1] === 'fu') { done = true; stamp('act', 'tel'); task.textContent = ta('tel.ok'); setTimeout(() => real.open(), 1300); }
  }
  // tab Bánh lái
  const ship = el('g', { style: 'transform-origin:100px 150px;transition:transform 2.600s ease-in-out' });
  ship.append(el('path', { d: 'M100 40c14 20 18 60 14 110v50H86v-50c-4-50 0-90 14-110z', fill: 'var(--ta-steel)', stroke: 'var(--label-2)', 'stroke-width': 2 }), el('rect', { x: 96, y: 200, width: 8, height: 22, rx: 3, fill: 'var(--ta-brass)' }));
  const wake = el('path', { d: 'M100 222V260', stroke: 'var(--ta-glow)', 'stroke-width': 3, 'stroke-dasharray': '5 5', opacity: 0.7, fill: 'none' });
  const wheel = el('g', { style: 'transform-origin:230px 120px;transition:transform 1.200s var(--spring)' });
  wheel.append(el('circle', { cx: 230, cy: 120, r: 40, fill: 'none', stroke: 'var(--ta-brass)', 'stroke-width': 6 }), ...[0, 45, 90, 135].map((d) => { const [x, y] = [Math.cos(d * Math.PI / 180) * 52, Math.sin(d * Math.PI / 180) * 52]; return el('path', { d: `M${230 - x / 1.300} ${120 - y / 1.300}L${230 + x / 1.300} ${120 + y / 1.300}`, stroke: 'var(--ta-brass)', 'stroke-width': 5, 'stroke-linecap': 'round' }); }), el('circle', { cx: 230, cy: 120, r: 7, fill: 'var(--ta-brass-d)' }));
  const rv = el('svg', { viewBox: '0 0 300 270', role: 'img', 'aria-label': ta('tel.tab2') }), tp = el('text', { x: 20, y: 22, 'font-size': 12, 'font-weight': 700, fill: 'var(--label-2)' });
    tp.textContent = ta('rud.port') + ' ◀'; const ts = el('text', { x: 280, y: 22, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--label-2)' });
    ts.textContent = '▶ ' + ta('rud.sb');
  rv.append(tp, ts, wake, ship, wheel);
  const rbtn = h('button', { class: 'ta-btn', type: 'button', onclick: () => { set(wheel, 200); set(ship, -28); A.clank(); tell(ta('rud.out')); rt.textContent = ta('rud.out'); stamp('act', 'tel'); setTimeout(() => real2.open(), 2000); } }, ta('rud.btn'));
  const rt = h('p', { class: 'ta-task' }, ta('rud.hint')), rview = h('div', { class: 'ta-dial ta-rud' }, rv);
  const p1 = h('div', { class: 'ta-pane' }, task, sv, reply, hint), p2 = h('div', { class: 'ta-pane', hidden: true }, rt, rview, rbtn);
  const seg = h('div', { class: 'ta-seg', role: 'group' });
    const tabs = [1, 2].map((n) => h('button', { type: 'button', 'aria-pressed': String(n === 1), onclick: () => { p1.hidden = n !== 1; p2.hidden = n !== 2; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === n))); real.close(); real2.close(); real.btn.hidden = n !== 1; real2.btn.hidden = n !== 2; } }, ta('tel.tab' + n)));
  seg.append(...tabs);
  const st = stage(seg, p1, p2, real.btn, real2.btn); st.append(real.panel, real2.panel);
  real2.btn.hidden = true;
  return { title: () => ta('tel'), el: st };
}
