// Bộ chọn điểm gặp: Tất cả / Tổ kiến, Gò mối, Hang chó đồng cỏ… / Sơn Đoòng, Phong Nha / Cột địa tầng (7 điểm trong zones.json). Lọc loài theo điểm; điểm có tổ thì hiện tổ cắt ngang.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, S } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet, closeSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { cells, group, checkRow } from '../../kham-pha/engine/js/kp-cells.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';

let ENC = [];
export const setEncounters = (list) => {
  ENC = list || [];
};
export const encounters = () => ENC;
export const options = () => [{ id: 'all', name: t('ld.regionAll') }, ...ENC.map((e) => ({ id: e.id, name: tr(e.name), count: e.species.length }))];
export const regionName = (id) => options().find((o) => o.id === id)?.name || t('ld.regionAll');
export function allowFor(id) {
  if (id === 'all') return () => true;
  const e = ENC.find((x) => x.id === id);
  if (!e) return () => true;
  const set = new Set(e.species);
  return (sp) => set.has(sp.id);
}
export function openRegions(opener, current, onPick, narr) {
  openSheet({
    opener,
    large: () => true,
    title: () => t('ld.region'),
    build: () =>
      h(
        'div',
        null,
        h('p', { class: 'kp-sheet-hint' }, t('ld.regionHint')),
        narr?.has('area-' + current) ? narr.button('area-' + current) : null,
        group(
          null,
          cells(
            options().map((o) =>
              checkRow(
                o.name,
                o.id === current,
                () => {
                  closeSheet();
                  onPick(o.id);
                },
                undefined,
                o.count ? t('ld.countSp', { n: o.count }) : null
              )
            )
          )
        )
      )
  });
}
const f = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
// thẻ thông tin điểm gặp: mô tả, số đo công bố (Sơn Đoòng) kèm nguồn, ghi chú ước tính
export function openEncounter(opener, e, narr) {
  const d = e.dims,
    line = (k, v) => h('p', { class: 'ld-line' }, h('b', null, t(k) + ': '), v);
  openSheet({
    opener,
    title: () => tr(e.name),
    build: () =>
      h(
        'div',
        { class: 'ld-enc' },
        narr?.has('area-' + e.id) ? narr.button('area-' + e.id) : null,
        h('p', { class: 'ld-line' }, tr(e.desc)),
        d
          ? group(
              t('ld.dims'),
              h(
                'div',
                { class: 'ld-rec' },
                line('ld.dimH', `${f(d.height_m)} m`),
                line('ld.dimW', `${f(d.width_m)} m`),
                line('ld.dimL', `${f(d.length_km)} km`),
                line('ld.dimY', String(d.year)),
                d.note ? h('small', null, S.lang === 'vi' ? d.note : t('ld.dimNote')) : null
              )
            )
          : null,
        group(
          t('card.sources'),
          h(
            'ul',
            { class: 'kp-srcs' },
            (e.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))
          )
        )
      )
  });
}
