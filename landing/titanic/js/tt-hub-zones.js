// Hub: trang "Tham quan theo khu" (4 nhóm → danh sách khu, chạm là bay tới) và tìm kiếm địa điểm (68, Vi/En, bỏ dấu). Dữ liệu: data/zones.json + data/places.json.
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import { ht } from './tt-hub-i18n.js';
import { hubIcon } from './tt-hub-icons.js';
import { cells, group } from './tt-cells.js';
import { loadPlaces, pick } from './tt-places.js';
import { loadZones } from './tt-zones.js';
import { canGo, goTo } from './tt-travel.js';

export const CLASSES = [['1', 'star', ['hang-nhat']], ['2', 'chair', ['hang-nhi']], ['3', 'people', ['hang-ba']], ['4', 'anchor', []]];
export const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
const data = { zones: [], places: [] };
export const loadHub = () => Promise.all([loadZones(), loadPlaces()]).then(([z, p]) => { data.zones = z; data.places = p; return data; });
const zoneClass = (z) => {   // nhóm theo nhóm của phần lớn địa điểm trong khu
  const c = {}; (z.places || []).forEach((id) => { const g = data.places.find((p) => p.id === id)?.group; if (g) c[g] = (c[g] || 0) + 1; });
  const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
  return CLASSES.find((k) => k[2].includes(top))?.[0] || '4';
};
export const zonesOf = (k) => data.zones.filter((z) => zoneClass(z) === k);
export const findZone = (id) => data.zones.find((z) => z.id === id);
export const zoneCount = () => data.zones.length;
const chev = () => hubIcon('chev');
const row = (ico, t1, t2, fn) => h('button', { class: 'tt-cell tt-hrow', type: 'button', onclick: fn }, h('span', { class: 'tt-hico', 'aria-hidden': 'true' }, hubIcon(ico)), h('span',
  { class: 'tt-cell-l' }, t1, t2 ? h('small', null, t2) : null), chev());
export { row };
export const backRow = (fn) => h('button', { class: 'tt-cell tt-hback', type: 'button', onclick: fn }, hubIcon('back'), h('span', null, ht('back')));
export function classesPage(open) {
  return group(null, cells(CLASSES.map(([k, ic]) => row(ic, ht('z' + k), ht('z' + k + 's'), () => open('zg:' + k)))));
}
export function zonesPage(k, fly) {
  const list = zonesOf(k);
  return group(ht('z' + k) + ' · ' + ht('zn', list.length), cells(list.map((z) => row('zones', pick(z.name, S.lang), ht('pn', z.places?.length || 0), () => fly(z)))));
}
// kết quả tìm: khớp tên vi/en của địa điểm (không phân biệt hoa thường và dấu)
export function searchPage(q, { fly, wreck }) {
  const n = norm(q); if (!n) return null;
  const hit = data.places.filter((p) => norm(pick(p.name, 'vi')).includes(n) || norm(pick(p.name, 'en')).includes(n));
  if (!hit.length) return h('p', { class: 'tt-grp-f tt-hnone', role: 'status' }, ht('none'));
  return group(ht('hits', hit.length), cells(hit.map((p) => row(p.group === 'xac-tau' ? 'wreck' : 'zones', pick(p.name, S.lang), pick(p.desc, S.lang),
    () => (p.group === 'xac-tau' ? wreck() : canGo(p) ? goTo(p) : fly(data.zones.find((z) => z.places?.includes(p.id))))))));
}
