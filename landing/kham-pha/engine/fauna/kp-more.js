// "Xem thêm": loài CHƯA có mô hình 3D tách khỏi luồng chính (danh sách chính, trước/sau của phim), gom vào lưới ảnh thật ở cuối danh sách.
// Tự tính theo dữ liệu: loài nào có mô hình thì tự về luồng chính. Dùng chung mọi khu; kiểu dáng: css/kp-more.css; chuỗi: i18n "more.*".
//   const more = createMore({ species, has3d: (sp) => bool, photo: (sp) => ({ src, author, license } | null) });
//   more.main / more.rest          hai nhóm, giữ thứ tự dữ liệu
//   more.groupOf(sp)               nhóm chứa loài (đưa vào config.listOf của createCine để trước/sau đi trong đúng nhóm)
//   more.row(onTap)                hàng "Xem thêm N loài (ảnh thật)" đặt cuối danh sách chính (null nếu không có loài nào)
//   more.open({ opener, back, onPick })   sheet lưới ảnh; back = { label, fn } như openSheet
import { h, icon } from '../js/kp-dom.js';
import { t, tr } from '../js/kp-state.js';
import { openSheet, closeSheet } from '../js/kp-sheet.js';
import { cells, group } from '../js/kp-cells.js';

export function createMore({ species, has3d, photo = () => null }) {
  const main = species.filter((sp) => has3d(sp)), rest = species.filter((sp) => !has3d(sp));
  const tile = (sp, onPick) => {
    const p = photo(sp);
    return h('li', null, h('button', { class: 'kp-more-tile', type: 'button', 'data-id': sp.id, onclick: () => { closeSheet(); onPick(sp); } },
      p ? h('img', { src: p.src, alt: '', loading: 'lazy', decoding: 'async' }) : h('span', { class: 'kp-more-noimg' }),
      h('span', { class: 'kp-more-name' }, tr(sp.name), h('small', null, sp.sci))));
  };
  return {
    main, rest,
    isRest: (sp) => rest.some((x) => x.id === sp.id),
    groupOf(sp) { return this.isRest(sp) ? rest : main; },
    row(onTap) {
      if (!rest.length) return null;
      const b = h('button', { class: 'kp-cell kp-more-row', type: 'button' }, h('span', { class: 'kp-cell-l' }, t('more.row', { n: rest.length })), icon('chev'));
      b.addEventListener('click', () => onTap(b));
      return group(null, cells(b));
    },
    open({ opener, back, onPick }) {
      openSheet({ opener, cls: 'kp-sheet-more', large: () => true, title: () => t('more.title'), back: back && (() => back),
        build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('more.note')), h('ul', { class: 'kp-more-grid' }, rest.map((sp) => tile(sp, onPick)))) });
    }
  };
}
