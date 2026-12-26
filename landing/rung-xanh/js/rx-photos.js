// Ảnh thật (data/photos.json, ảnh Wikimedia Commons) cho loài chưa có mô hình 3D: ảnh + ghi công trong thẻ, nút "xem ảnh" trong cảnh.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet, closeSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { cells, group } from '../../kham-pha/engine/js/kp-cells.js';

let db = null;
export async function loadPhotos() {
  if (!db) try { db = await (await fetch('data/photos.json')).json(); } catch (e) { db = {}; }
  return db;
}
export function photoFigure(p, name) {
  if (!p) return null;
  return h('figure', { class: 'rx-photo' }, h('img', { src: p.file, alt: t('rx.photoAlt', { name }), decoding: 'async' }), h('figcaption', null, `${t('rx.photo')}: ${p.author} · ${p.license}`));
}
export const photoCredit = (p) => h('li', null, h('b', null, t('rx.photo') + ': '), `“${p.title}” — ${p.author}, ${p.license}. `,
  h('a', { href: p.sourceUrl, target: '_blank', rel: 'noopener' }, t('rx.source')));

// Nút nổi trên thanh tab: cảnh đang có loài chỉ có ảnh (hoặc trống). Một loài thì mở thẻ ngay, nhiều loài thì mở danh sách.
export function initPhotoPill(onPick) {
  const el = h('div', { class: 'rx-empty', role: 'status', hidden: true });
  let last = null;
  const open = (list, btn) => {
    if (list.length === 1) { onPick(list[0]); return; }
    openSheet({ opener: btn, title: () => t('rx.photoList'), build: () => group(null, cells(list.map((sp) => h('button', { class: 'kp-cell', type: 'button',
      onclick: () => { closeSheet(); onPick(sp); } }, h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null, sp.sci)), icon('chev'))))) });
  };
  function paint(d) {
    last = d; const { n, photos = [], roost, pending } = d, names = photos.length ? tr(photos[0].name) + (photos.length > 1 ? ` +${photos.length - 1}` : '') : '';
    const note = roost && (n || photos.length) ? t('rx.roost') : !n && !photos.length && !pending ? t('rx.emptyHere') : '';
    const btn = photos.length ? h('button', { class: 'rx-photo-pill', type: 'button' }, icon('search'), h('span', null, t('rx.photoPill', { names }))) : null;
    btn?.addEventListener('click', () => open(photos, btn));
    el.replaceChildren(...[note ? h('p', null, note) : null, btn].filter(Boolean)); el.hidden = !note && !btn;
    el.lang = S.lang;
  }
  return { el, paint, repaint: () => { if (last) paint(last); } };
}
