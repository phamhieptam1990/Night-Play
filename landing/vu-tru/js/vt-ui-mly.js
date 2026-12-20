// UI ảnh 360° Mapillary (iOS): chip ghi công bắt buộc, bản đồ nhỏ, nút Về địa cầu / Đặt chân tại đây, thông báo, sheet "chưa có ảnh", hàng "Dạo phố 360°".
import { h, icon } from './vt-ui-dom.js';
import { S, t, onLang } from './vt-ui-state.js';
import { openSheet, closeSheet } from './vt-ui-sheet.js';
import { createMlyMap } from './vt-ui-mly-map.js';

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
// hàng trong sheet quốc gia: mở ảnh Mapillary tại thủ đô
export function mlyRow(c) {
  const ll = c.capital && c.capital.ll || c.center; if (!ll) return null;
  return h('section', { class: 'vt-sec' }, h('button', { class: 'vt-mly-row', type: 'button', onclick: () => send('vt:mly-go', { lon: ll[0], lat: ll[1], from: c.id }) },
    icon('earth'), h('span', { class: 'vt-mly-t' }, h('b', null, t('mly.walk')), h('small', null, t('mly.walkNote'))), icon('chev')));
}
const fmtDist = (m) => (m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' km');
const fmtDate = (ms) => (ms ? new Intl.DateTimeFormat(S.lang, { year: 'numeric', month: 'numeric' }).format(new Date(ms)) : '');

export function initMlyUi(root) {
  let cur = null, scene = 'system', near = false, hintShown = false, tT = 0;
  const chip = h('div', { class: 'vt-mly-chip', hidden: true }), canvas = h('canvas', { 'aria-hidden': 'true' }), map = createMlyMap(canvas), modeLbl = h('span', null, '');
  const mapBtn = h('button', { class: 'vt-mly-map', type: 'button', hidden: true, 'aria-label': t('mly.mapToggle'), onclick: () => { map.toggle(); lbl(); } }, canvas, modeLbl);
  const earth = h('button', { class: 'vt-mly-earth', type: 'button', hidden: true, onclick: () => send('vt:mly-earth') }, t('mly.earth'));
  const here = h('button', { class: 'vt-b vt-b-fill vt-mly-here', type: 'button', hidden: true, onclick: () => send('vt:mly-here') }, t('mly.here'));
  const toast = h('div', { class: 'vt-mly-toast', role: 'status', 'aria-live': 'polite', hidden: true }, h('i'), h('span')); document.body.append(toast);
  root.append(chip, mapBtn, earth, here);
  const lbl = () => { modeLbl.textContent = map.st.mode === 'local' ? t('mly.mapLocal') : t('mly.mapCountry'); };
  const say = (txt, spin, ms) => { clearTimeout(tT); toast.hidden = !txt; if (!txt) return; toast.firstChild.hidden = !spin; toast.lastChild.textContent = txt; toast.classList.remove('vt-in'); void toast.offsetWidth; toast.classList.add('vt-in'); if (ms) tT = setTimeout(() => { toast.hidden = true; }, ms); };
  function drawChip() {
    if (!cur) return; const p = cur.photo, name = p.creator || t('mly.creditUnknown'), d = fmtDate(p.at);
    const cred = t('mly.credit', { creator: '\u0001' }).split('\u0001'), tail = cred[1].replace(/^,\s*/, ''); // dòng 1: © tác giả (cắt …), dòng 2: Mapillary, CC BY-SA · ngày
    chip.replaceChildren(h('a', { href: 'https://www.mapillary.com/app/?pKey=' + p.id, target: '_blank', rel: 'noopener noreferrer' }, h('span', null, cred[0].replace('© ', '©\u00a0') + name), h('span', { class: 'vt-ln2' }, h('b', null, tail), d ? h('small', null, '\u00a0\u00b7\u00a0' + t('mly.captured', { date: d })) : null)));
  }
  const showHere = () => { here.hidden = !!cur || !(near && (scene === 'earth' || scene === 'country')); };
  function setActive(on) { for (const e of [chip, mapBtn, earth]) e.hidden = !on; document.documentElement.toggleAttribute('data-vt-mly', on); showHere(); }
  window.addEventListener('vt:scene', (e) => { scene = (e.detail || {}).scene || 'system'; if (scene !== 'pano' && cur) { cur = null; setActive(false); } showHere(); });
  window.addEventListener('vt:mly-near', (e) => { near = !!(e.detail && e.detail.on); showHere(); });
  window.addEventListener('vt:mly-loading', (e) => { const d = e.detail || {}; if (d.on) { closeSheet(); document.querySelectorAll('.vt-ehint').forEach((n) => { n.hidden = true; }); say(d.found ? t('mly.land') : t('mly.loading'), true); } else if (!toast.dataset.err) say(''); toast.dataset.err = ''; });
  window.addEventListener('vt:mly-error', (e) => { toast.dataset.err = '1'; say(t((e.detail || {}).kind === 'token' ? 'mly.errToken' : 'mly.errNet'), false, 5000); });
  window.addEventListener('vt:mly-photo', (e) => {
    cur = e.detail; setActive(true); drawChip(); Object.assign(map.st, { photo: cur.photo, nbs: cur.neighbors, trail: cur.trail }); lbl(); map.draw(); if (cur.from) map.loadCountry(cur.from);
    if (!hintShown) { hintShown = true; say(t('mly.hint'), false, 5500); }
  });
  window.addEventListener('vt:mly-view', (e) => { map.st.bearing = (e.detail || {}).bearing || 0; if (cur) map.draw(); });
  window.addEventListener('vt:mly-end', () => { cur = null; setActive(false); });
  window.addEventListener('vt:mly-none', (e) => {
    const d = e.detail || {}, nr = d.near; say('');
    openSheet({ title: () => t('mly.none'), cls: 'vt-mly-none', doneKey: 'nav.close', build: () => h('div', { class: 'vt-mly-body' }, h('p', null, t('mly.noneBody')),
      nr ? h('button', { class: 'vt-b vt-b-fill', type: 'button', onclick: () => { closeSheet(); send('vt:mly-go', { lat: nr.lat, lon: nr.lon }); } }, t('mly.nearest') + ' · ' + t('mly.dist', { d: fmtDist(nr.dist) })) : null,
      h('button', { class: 'vt-b vt-b-tint', type: 'button', onclick: closeSheet }, t('mly.close'))) });
  });
  onLang(() => { earth.textContent = t('mly.earth'); here.textContent = t('mly.here'); mapBtn.setAttribute('aria-label', t('mly.mapToggle')); lbl(); drawChip(); });
  window.addEventListener('vt:settings', () => requestAnimationFrame(() => cur && map.draw()));
}
