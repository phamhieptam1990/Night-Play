// Xúc than ở buồng nồi hơi: vòng sáng nở đều, chạm XÚC khi vòng gần đầy để thêm áp suất; trượt nhịp thì áp tụt. Mục tiêu 215 psi (áp suất làm việc). ~20 giây.
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { loadAct, realPanel, stage, el, reduced, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import * as A from './tt-act-audio.js';

const MAXP = 250, GOAL = 215, BEAT = 1.15, TOTAL = 24;                  // giây mỗi nhịp, tổng thời gian
const ang = (p) => -120 + (p / MAXP) * 240;
export default async function build() {
  const act = await loadAct(), real = realPanel(act.cards.boiler); let psi = 110, ph = 0, t = 0, raf = 0, last = 0, state = 'play', hits = 0, hitBeat = -1;
  const svg = el('svg', { viewBox: '0 0 300 220', role: 'img', 'aria-label': ta('boil.work') });
  svg.append(el('circle', { cx: 150, cy: 120, r: 96, fill: 'var(--cell)', stroke: 'var(--ta-brass)', 'stroke-width': 6 }));
  for (let p = 0; p <= MAXP; p += 25) { const a = (ang(p) * Math.PI) / 180, x1 = 150 + 84 * Math.sin(a), y1 = 120 - 84 * Math.cos(a), x2 = 150 + 72 * Math.sin(a), y2 = 120 - 72 * Math.cos(a);
    svg.append(el('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: 'var(--label-2)', 'stroke-width': 2 }));
    const tx = el('text', { x: 150 + 58 * Math.sin(a), y: 120 - 58 * Math.cos(a) + 4, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--label-2)' }); tx.textContent = p; svg.append(tx); }
  const a0 = (ang(GOAL) * Math.PI) / 180;
    svg.append(el('path', { d: `M${150 + 96 * Math.sin(a0)} ${120 - 96 * Math.cos(a0)}L${150 + 76 * Math.sin(a0)} ${120 - 76 * Math.cos(a0)}`, stroke: 'var(--ta-bad)', 'stroke-width': 4 }));
  const needle = el('g', { style: 'transform-origin:150px 120px' });
    needle.append(el('path', { d: 'M150 132L146 120L150 42L154 120Z', fill: 'var(--label)' }), el('circle', { cx: 150, cy: 120, r: 7, fill: 'var(--ta-brass-d)' })); svg.append(needle);
  const val = h('p', { class: 'ta-task', role: 'status' }), hint = h('p', { class: 'ta-hint' }, ta('boil.hint') + ' · ' + ta('boil.work')), ring = h('div', { class: 'ta-ring', 'aria-hidden': 'true' }, h('i'));
  const time = h('div', { class: 'ta-bar', 'aria-hidden': 'true' }, h('i'));
  const shovel = h('button', { class: 'ta-btn ta-shovel', type: 'button' }, ta('boil.shovel')), again = h('button', { class: 'ta-btn ta-alt', type: 'button', hidden: true, onclick: () => start() }, ta('boil.go'));
  const draw = () => { needle.style.transform = `rotate(${ang(Math.max(0, Math.min(MAXP, psi)))}deg)`; val.textContent = Math.round(psi) + ' ' + ta('boil.psi');
    ring.firstChild.style.transform = `scale(${0.25 + 0.75 * ph})`; ring.dataset.hot = ph > 0.78 ? '1' : '0'; time.firstChild.style.width = (100 * (1 - t / TOTAL)) + '%'; };
  const beatNo = () => Math.floor(t / BEAT);
  shovel.addEventListener('click', () => { if (state !== 'play') return; const good = ph > 0.78 && beatNo() !== hitBeat; if (good) { hitBeat = beatNo(); hits++; psi += 17; A.clank(); } else { psi -= 6; A.bad(); } draw(); });
  function end() { state = 'end'; cancelAnimationFrame(raf); const ok = psi >= GOAL - 8; stamp('act', 'boil'); hint.textContent = ta(ok ? 'boil.ok' : 'boil.low'); tell(hint.textContent);
    again.hidden = false; setTimeout(() => real.open(), 900); }
  function start() { psi = 110; t = 0; ph = 0; hits = 0; hitBeat = -1; state = 'play'; again.hidden = true; real.close(); hint.textContent = ta('boil.hint') + ' · ' + ta('boil.work');
    last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function loop(ts) { if (!svg.isConnected) return; const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts; t += dt; ph = (t % BEAT) / BEAT; psi -= dt * 4.5;
    if (reduced()) ph = ph > 0.5 ? 1 : 0.4;
    draw(); if (psi >= GOAL || t >= TOTAL) { end(); return; } raf = requestAnimationFrame(loop); }
  const sv = h('div', { class: 'ta-dial' }); sv.append(svg); const st = stage(sv, val, ring, time, shovel, again, hint, real.btn); st.append(real.panel); start();
  return { title: () => ta('boil'), el: st, dispose: () => cancelAnimationFrame(raf) };
}
