// Chuông tổ chim: chạm chuông ba lần (mỗi lần có tiếng và lắc chuông), rồi nhấc điện thoại gọi đài chỉ huy. Lời thoại theo khai của Fleet; "37 giây" là ước tính.
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { loadAct, realPanel, stage, el, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import * as A from './tt-act-audio.js';

export default async function build() {
  const act = await loadAct(), real = realPanel(act.cards.nest); let n = 0, called = false;
  const swing = el('g', { style: 'transform-origin:150px 40px;transition:transform .18s ease-out' });
  swing.append(el('path', { d: 'M150 40V70', stroke: 'var(--ta-steel)', 'stroke-width': 6 }), el('path', { d: 'M100 150c0-40 20-78 50-78s50 38 50 78l16 16H84z', fill: 'var(--ta-brass)', stroke: 'var(--ta-brass-d)', 'stroke-width': 4 }), el('circle', { cx: 150, cy: 176, r: 10, fill: 'var(--ta-brass-d)' }));
  const svg = el('svg', { viewBox: '0 0 300 210', role: 'img', 'aria-label': ta('nest') }); svg.append(el('rect', { x: 20, y: 36, width: 260, height: 8, rx: 4, fill: 'var(--ta-steel)' }), swing);
  const count = h('p', { class: 'ta-task', role: 'status' }, '0/3 ' + ta('nest.bell')), hint = h('p', { class: 'ta-hint' }, ta('nest.hint'));
  const bellB = h('button', { class: 'ta-bellb', type: 'button', 'aria-label': ta('nest.hint') }); bellB.append(svg);
  const talk = h('div', { class: 'ta-talk', role: 'status', 'aria-live': 'polite' });
  const phone = h('button', { class: 'ta-btn', type: 'button', disabled: true, onclick: () => { if (called) return; called = true; phone.disabled = true; A.ding(); talk.append(h('p', { class: 'ta-said' }, ta('nest.said')));
    setTimeout(() => { talk.append(h('p', { class: 'ta-said ta-reply' }, ta('nest.reply')), h('p', { class: 'ta-hint' }, ta('nest.t'))); stamp('act', 'nest'); setTimeout(() => real.open(), 1400); }, 1300);
      } }, '☎ ' + ta('nest.phone'));
  bellB.addEventListener('click', () => { if (n >= 3) return; n++; A.crowBell(); swing.style.transform = 'rotate(' + (n % 2 ? 14 : -14) + 'deg)'; setTimeout(() => { swing.style.transform = 'rotate(0deg)'; }, 220);
    count.textContent = n + '/3 ' + ta('nest.bell'); tell(count.textContent); if (n >= 3) { hint.textContent = ''; phone.disabled = false; phone.focus({ preventScroll: true }); } });
  const st = stage(count, bellB, hint, phone, talk, real.btn); st.append(real.panel);
  return { title: () => ta('nest'), el: st };
}
