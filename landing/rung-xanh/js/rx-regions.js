// Bộ chọn khu rừng: Tất cả / Rừng Việt Nam / từng khu trong zones.json (encounters). Lọc loài theo danh sách của khu; âm nền Amazon theo khu.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet, closeSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { cells, group, checkRow } from '../../kham-pha/engine/js/kp-cells.js';
import { encounters } from './rx-layers.js';

export const options = () => [
  { id: 'all', name: t('rx.regionAll') }, { id: 'vn', name: t('rx.regionVn') },
  ...encounters().map((e) => ({ id: e.id, name: tr(e.name), count: e.species.length }))
];
export const regionName = (id) => options().find((o) => o.id === id)?.name || t('rx.regionAll');
// hàm lọc loài cho khu đã chọn
export function allowFor(id) {
  if (id === 'all') return () => true;
  if (id === 'vn') return (sp) => sp.region === 'vn';
  const e = encounters().find((x) => x.id === id); if (!e) return () => true;
  const set = new Set(e.species); return (sp) => set.has(sp.id);
}
export function openRegions(opener, current, onPick, narr) {
  const key = 'area-' + current;
  openSheet({
    opener, large: () => true, title: () => t('rx.region'),
    build: () => h('div', null, narr?.has(key) ? h('p', { class: 'rx-layer-text' }, narr.text(key)) : null, narr?.has(key) ? narr.button(key) : null,
      h('p', { class: 'kp-sheet-hint' }, t('rx.regionHint')),
      group(null, cells(options().map((o) => checkRow(o.name, o.id === current, () => { closeSheet(); onPick(o.id); }, undefined, o.count ? t('rx.countSp', { n: o.count }) : null)))))
  });
}
