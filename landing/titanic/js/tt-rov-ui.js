// Giao diện lặn/ROV: dùng lại cần ảo + thanh trên của tt-walk-ui; thêm chip Độ sâu/Áp suất (mảnh, không che cảnh), cột nút (Ảnh, Đèn, Đến, Lên, Xuống), chế độ ảnh có nút Chụp.
import { h } from './tt-dom.js';
import { createWalkUi } from './tt-walk-ui.js';
import { tw } from './tt-wreck-i18n.js';
import { TTHud } from './tt-hud.js';

const SV = { photo: '<path d="M4 8h3l1.500-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  lamp: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.700.600 1 1.300 1 2.100h5c0-.800.300-1.500 1-2.100A6 6 0 0 0 12 3z"/>',
  go: '<path d="M12 21s-6.500-5.500-6.500-11a6.500 6.500 0 0 1 13 0c0 5.500-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>', up: '<path d="M12 19V6M6 11.500 12 5.500l6 6"/>',
    down: '<path d="M12 5v13M6 12.500l6 6 6-6"/>', fast: '<path d="m6 6 6 6-6 6M13 6l6 6-6 6"/>' };
const ic = (n) => { const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + SV[n] + '</svg>'; return s; };
export const fmtM = (v) => Math.round(v).toLocaleString('vi-VN');
export const barAt = (d) => 1 + d * 0.1005;                                       // nước biển ~1.025 kg/m3, g = 9,81 → ~0,1 bar mỗi mét

export function createRovUi(root, cb) {
  const ui = createWalkUi(root, { onAxis: cb.axis, onExit: cb.exit, onCtx: () => {}, onSkip: cb.skip });
  const hint = ui.hintEl;
  const d1 = h('b', { class: 'tt-rd' }), d2 = h('b', { class: 'tt-rp' });
  const hud = h('div', { class: 'tt-rhud tt-glass', role: 'status', hidden: true }, h('span', null, h('small', null, tw('depth')), d1), h('span', null, h('small', null, tw('press')), d2));
  const hold = (b, on, off) => { b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); on(); e.preventDefault(); });
    ['pointerup', 'pointercancel'].forEach((n) => b.addEventListener(n, off)); };
  const btn = (name, label, extra = {}) => h('button', { class: 'tt-rbtn tt-glass', type: 'button', 'aria-label': label, title: label, ...extra }, ic(name), h('span', { class: 'tt-rbl' }, label));
  const bPhoto = btn('photo', tw('photo'), { onclick: () => cb.photo(true) }), bLamp = btn('lamp', tw('light'), { 'aria-pressed': 'true',
    onclick: () => { const v = bLamp.getAttribute('aria-pressed') !== 'true'; bLamp.setAttribute('aria-pressed', String(v)); cb.lamps(v); } });
  const bGo = btn('go', tw('go'), { 'aria-expanded': 'false', onclick: () => { const o = list.hidden; list.hidden = !o; bGo.setAttribute('aria-expanded', String(o)); } });
  const bUp = btn('up', tw('up')), bDn = btn('down', tw('down')), bFast = btn('fast', tw('fast'), { 'aria-pressed': 'false' });
  hold(bUp, () => cb.vert(1), () => cb.vert(0)); hold(bDn, () => cb.vert(-1), () => cb.vert(0));
  hold(bFast, () => { bFast.setAttribute('aria-pressed', 'true'); cb.boost(true); }, () => { bFast.setAttribute('aria-pressed', 'false'); cb.boost(false); });
  const list = h('div', { class: 'tt-rgo tt-glass', role: 'menu', hidden: true });
  const col = h('div', { class: 'tt-rcol', hidden: true }, bPhoto, bLamp, bGo, bUp, bDn, bFast);
  const shutter = h('button', { class: 'tt-shutter', type: 'button', 'aria-label': tw('shot'), onclick: () => cb.shot() }, h('i'));
  const pdone = h('button', { class: 'tt-wexit tt-glass tt-pdone', type: 'button', onclick: () => cb.photo(false) }, tw('done'));
  const ph = h('div', { class: 'tt-rphoto', hidden: true }, h('div', { class: 'tt-pgrid', 'aria-hidden': 'true' }), pdone, h('p', { class: 'tt-glass tt-phint' }, tw('photoHint')), shutter);
  root.append(hud, col, list, ph); TTHud.slot('R2', hud, 2); TTHud.slot('BR', col, 4); TTHud.slot('BC', ui.toastEl, 5);
  let hudT = '', curTitle = '';
  return {
    ui, setSpots(spots) {
      list.replaceChildren(...spots.map(([id, label]) => h('button', { class: 'tt-rgi', type: 'button', role: 'menuitem', onclick: () => { list.hidden = true; bGo.setAttribute('aria-expanded',
        'false'); cb.go(id); } }, label)));
    },
    show(v, title) {
      curTitle = title || curTitle; ui.walking(v, curTitle); root.classList.toggle('tt-wreckmode', v); hud.hidden = !v;
        if (v) { hint.textContent = tw(matchMedia('(pointer: coarse)').matches ? 'hintT' : 'hintD'); hint.hidden = true; }
      col.hidden = !v; if (!v) { ph.hidden = true; list.hidden = true; root.classList.remove('tt-photo', 'tt-diving'); ui.skip(false); }
    },
    hint(v) { hint.hidden = !v; },
    controls(v) { col.hidden = !v; ui.skip(!v); document.getElementById('tt-ui') && root.classList.toggle('tt-diving', !v); },     // đang lặn xuống: chỉ HUD + Bỏ qua
    hudSet(depth) { const t = fmtM(depth) + '|' + Math.round(barAt(depth)); if (t !== hudT) { hudT = t; d1.textContent = fmtM(depth) + ' m';
      d2.textContent = Math.round(barAt(depth)).toLocaleString('vi-VN') + ' bar'; } },
    photoMode(v) { ph.hidden = !v; root.classList.toggle('tt-photo', v); col.hidden = v; hud.hidden = v; if (v) list.hidden = true; ui.walking(!v, curTitle);
      hint.textContent = tw(matchMedia('(pointer: coarse)').matches ? 'hintT' : 'hintD'); root.classList.add('tt-wreckmode'); },
    flash() { ui.fx(0.9, 0); setTimeout(() => ui.fx(0, 0), 90); },
    toast: (m) => ui.toast(m), fx: (a, b) => ui.fx(a, b)
  };
}
