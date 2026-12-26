// Ảnh thật (data/photos.json, Wikimedia Commons) cho loài chưa có mô hình 3D đạt: dùng trong phim và trong thẻ loài (kèm ghi công).
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t } from '../../kham-pha/engine/js/kp-state.js';

let db = null;
export async function loadPhotos() {
  if (!db) try { db = await (await fetch('data/photos.json')).json(); } catch (e) { db = {}; }
  return db;
}
export function photoFigure(p, name) {
  if (!p) return null;
  return h('figure', { class: 'ld-photo' }, h('img', { src: p.file, alt: t('ld.photoAlt', { name }), decoding: 'async' }), h('figcaption', null, `${t('ld.photo')}: ${p.author} · ${p.license}`));
}
export const photoCredit = (p) => h('li', null, h('b', null, t('ld.photo') + ': '), `“${p.title}” — ${p.author}, ${p.license}. `,
  h('a', { href: p.sourceUrl, target: '_blank', rel: 'noopener' }, t('ld.source')));
