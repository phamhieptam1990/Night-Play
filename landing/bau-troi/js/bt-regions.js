// Bộ chọn khu quan sát: Tất cả / Chim trời Việt Nam / từng khu trong zones.json (encounters: Tràm Chim, Xuân Thủy, Himalaya, đường bay Á-Úc, hang dơi, đồng cỏ bướm). Lọc loài theo khu.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet, closeSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { cells, group, checkRow } from '../../kham-pha/engine/js/kp-cells.js';

let ENC = [];
export const setEncounters = (list) => { ENC = list || []; };
export const options = () => [{ id: 'all', name: t('bt.regionAll') }, { id: 'vn', name: t('bt.regionVn') }, ...ENC.map((e) => ({ id: e.id, name: tr(e.name), count: e.species.length,
  desc: tr(e.desc) }))];
export const regionName = (id) => options().find((o) => o.id === id)?.name || t('bt.regionAll');
export function allowFor(id) {
  if (id === 'all') return () => true;
  if (id === 'vn') return (sp) => sp.region === 'vn';
  const e = ENC.find((x) => x.id === id); if (!e) return () => true;
  const set = new Set(e.species); return (sp) => set.has(sp.id);
}
export function openRegions(opener, current, onPick, narr) {
  openSheet({
    opener, large: () => true, title: () => t('bt.region'),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('bt.regionHint')), narr?.has('area-' + current) ? narr.button('area-' + current) : null,
      group(null, cells(options().map((o) => checkRow(o.name, o.id === current, () => { closeSheet(); onPick(o.id); }, undefined, o.count ? t('bt.countSp', { n: o.count }) : null)))))
  });
}
