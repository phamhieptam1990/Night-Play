// Hướng dẫn lần đầu 3 bước (mẫu Rubik v2): menu → vào trong tàu → lên tàu cùng một vai. Hiện một lần sau màn mở đầu (S.ob), không hiện khi mở thẳng một cảnh (?go ?walkdbg ?scene ?wreck ?nointro).
// Thẻ nằm sát tab bar, không che cảnh; "Bỏ qua" lưu ngay. Nút menu "Xem lại hướng dẫn" gọi show().
import { h } from './tt-dom.js';
import { S, setSetting, onChange } from './tt-state.js';
import { rt } from './tt-role-i18n.js';

let el = null, k = 0, onFinish = () => {};
const HL = ['.tt-hubfab', null, null];
const mark = () => { document.querySelectorAll('.tt-ob-hl').forEach((e) => e.classList.remove('tt-ob-hl')); if (HL[k]) document.querySelector(HL[k])?.classList.add('tt-ob-hl'); };
function draw() {
  if (!el) return; const last = k === 2;
  el.replaceChildren(h('p', { class: 'tt-ob-n' }, rt('obN').replace('{a}', k + 1).replace('{b}', 3)), h('h2', { class: 'tt-ob-t' }, rt('ob' + (k + 1) + 't')), h('p',
    { class: 'tt-ob-p' }, rt('ob' + (k + 1))),
    h('div', { class: 'tt-ob-b' }, h('button', { class: 'tt-ob-skip', type: 'button', onclick: () => end(false) }, rt('skip')),
      h('button', { class: 'tt-go tt-ob-next', type: 'button', onclick: () => (last ? end(true) : (k++, draw())) }, last ? rt('start') : rt('next2'))));
  mark();
}
function end(go) { el?.remove(); el = null; document.querySelectorAll('.tt-ob-hl').forEach((e) => e.classList.remove('tt-ob-hl')); if (!S.ob) setSetting({ ob: true }); if (go) onFinish(); }
export function showGuide(root) { if (el) return; k = 0; el = h('div', { class: 'tt-ob', role: 'dialog', 'aria-label': rt('obT') }); root.append(el); draw(); }
export function initOnboard(root, finish) {
  onFinish = finish; onChange((p) => { if ('lang' in p) draw(); });
  const qs = new URLSearchParams(location.search); if (S.ob || ['go', 'walkdbg', 'scene', 'wreck', 'nointro', 'cam'].some((q) => qs.has(q))) return;
  const html = document.documentElement, t0 = Date.now();
  const idle = () => html.classList.contains('tt-ready') && !html.classList.contains('tt-intro-pend') && !root.querySelector('.tt-intro:not([hidden])') && root.dataset.sheet !== '1';
  const w = setInterval(() => {
    if (Date.now() - t0 > 60000 || S.ob) { clearInterval(w); return; }
    if (idle()) { clearInterval(w); setTimeout(() => showGuide(root), 900); }
  }, 600);
}
