// Giao diện so sánh 1912/2026: lớp kéo thanh trượt (chạm/kéo bất kỳ đâu để dời đường chia, phím mũi tên khi focus), nhãn 1912/2026, thẻ chú thích 2 dòng, nút chọn địa điểm (mở danh sách).
import { h } from './tt-dom.js';
import { tw, bi } from './tt-wreck-i18n.js';

export function createCmpUi(root, cb, places) {
  const exit = h('button', { class: 'tt-wexit tt-glass', type: 'button', onclick: () => cb.exit() }, tw('exit'));
  const nameB = h('b'), hint = h('small', null, tw('c.hint'));
  const top = h('div', { class: 'tt-wtop' }, exit, h('div', { class: 'tt-wname tt-glass' }, nameB, hint));
  const layer = h('div', { class: 'tt-cmplayer' });
  const knob = h('span', { class: 'tt-cmpknob tt-glass', 'aria-hidden': 'true' }, '‹ ›');
  const div = h('div', { class: 'tt-cmpdiv', role: 'slider', tabindex: '0', 'aria-label': tw('c.slider'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '50' }, h('i'), knob);
  const yl = h('span', { class: 'tt-cmpy tt-cmpy-l tt-glass' }, tw('c.y12')), yr = h('span', { class: 'tt-cmpy tt-cmpy-r tt-glass' }, tw('c.y26'));
  const t1 = h('p', null), t2 = h('p', null), pick = h('button', { class: 'tt-cmppick', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' });
  const list = h('div', { class: 'tt-rgo tt-glass', role: 'menu', hidden: true });
  const bar = h('div', { class: 'tt-cmpbar tt-glass' }, pick, h('div', { class: 'tt-cmpcap' }, t1, t2));
  root.append(layer, div, yl, yr, top, bar, list);
  let frac = 0.5, cur = null, cap = null;
  const set = (v) => { frac = Math.max(0.03, Math.min(0.97, v)); div.style.left = (frac * 100).toFixed(2) + '%'; div.setAttribute('aria-valuenow', String(Math.round(frac * 100))); cb.split(frac); };
  const at = (e) => { const r = root.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  layer.addEventListener('pointerdown', (e) => { layer.setPointerCapture(e.pointerId); at(e); e.preventDefault(); });
  layer.addEventListener('pointermove', (e) => { if (layer.hasPointerCapture(e.pointerId)) at(e); });
  div.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.05, ArrowRight: 0.05, Home: -1, End: 1 }[e.key]; if (d != null) { set(frac + d); e.preventDefault(); } });
  pick.addEventListener('click', () => { list.hidden = !list.hidden; pick.setAttribute('aria-expanded', String(!list.hidden)); });
  const texts = () => {
    exit.textContent = tw('exit'); nameB.textContent = tw('cmp'); hint.textContent = tw('c.hint'); yl.textContent = tw('c.y12'); yr.textContent = tw('c.y26');
    div.setAttribute('aria-label', tw('c.slider')); pick.textContent = cur ? tw('c.' + cur) + ' ▾' : '';
    list.replaceChildren(...places.map((id) => h('button', { class: 'tt-rgi', type: 'button', role: 'menuitemradio', 'aria-checked': String(id === cur), onclick: () => { list.hidden = true;
      pick.setAttribute('aria-expanded', 'false'); cb.pick(id); } }, tw('c.' + id))));
    if (cap) { t1.textContent = '1912 · ' + bi(cap.y1912); t2.textContent = '2026 · ' + bi(cap.y2026); }
  };
  set(0.5);
  return { texts, set, insetPx: () => bar.offsetHeight + 14 + 8, frac: () => frac, place(id, c) { cur = id; cap = c; texts();
    }, dispose() { [layer, div, yl, yr, top, bar, list].forEach((e) => e.remove()); } };
}
