// Nhóm "Đặt chân" trong sheet quốc gia (inset grouped, icon + chevron): Dạo phố 360° (Mapillary) và, riêng Việt Nam, Vịnh Hạ Long 3D.
import { h, icon } from './vt-ui-dom.js';
import { t } from './vt-ui-state.js';
import { st } from './vt-share-text.js';
import { walkText } from './vt-ui-walk.js';
import { placeList } from './vt-ui-places.js';

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
const BOAT = '<path d="M3.500 15.500h17l-2.200 3.500H5.700zM12 3.500v10M12 4.500c3 1.500 5 5 5.500 9H12M10.500 7.500c-2 1.500-3.500 3.500-4 6h4.500"/>';
function row(ic, title, sub, onclick) {
  return h('button', { class: 'vt-cell vt-place-row', type: 'button', onclick }, ic, h('span', { class: 'vt-cell-l' }, h('b', null, title), h('small', null, sub)), icon('chev'));
}
const boatIc = () => { const s = h('span', { class: 'vt-ic vt-place-ic', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${BOAT}</svg>`; return s; };
// dup(p): điểm Mapillary trùng một ảnh Commons đặt chân (cùng tên hoặc cách <~0,9 km) thì ẩn bên Mapillary, giữ bên Commons (có tác giả + giấy phép)
export function placeGroup(c, onLoad, dup) {
  const ll = c.capital && c.capital.ll || c.center, rows = [];
  if (c.id === 'VNM') rows.push(row(boatIc(), walkText('halong'), walkText('halongSub'), () => send('vt:go', { scene: 'walk', id: 'halong', from: 'country' })));
  if (ll) { const ic = icon('earth'); ic.classList.add('vt-place-ic'); rows.push(row(ic, t('mly.walk'), t('mly.walkNote'), () => send('vt:mly-go', { lon: ll[0], lat: ll[1], from: c.id }))); }
  if (!rows.length) return null;
  return h('section', { class: 'vt-sec vt-place' }, h('h3', { class: 'vt-h3' }, st('place')), h('div', { class: 'vt-cells' }, rows), placeList(c, onLoad, dup));
}
