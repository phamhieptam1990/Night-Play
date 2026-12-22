// Mục "Các mục khác của Play Hub" trong Cài đặt (Vũ Trụ không nhúng menu chung; chỉ có tab bar riêng + nút Trang chủ).
import { S } from './vt-ui-state.js';
import { cells, group, linkRow } from './vt-ui-cells.js';

const ITEMS = [
  ['Học Vui', 'Learn', '/hoc/', '/en/hoc/'], ['Ngoại Ngữ', 'Languages', '/ngoaingu/', '/en/ngoaingu/'], ['Tin học', 'Computing', '/tinhoc/', '/tinhoc/'],
  ['Game', 'Games', '/play/', '/play/'], ['Trang chủ', 'Home', '/', '/en/']
];
export const hubOnPhone = () => true; // /vu-tru/ không còn menu chung ở mọi cỡ màn: Cài đặt + nút Trang chủ là lối ra các mục khác
export const hubPage = () => {
  const en = S.lang === 'en';
  return group(null, cells(ITEMS.map((i) => linkRow(i[en ? 1 : 0], '', () => { location.href = i[en ? 3 : 2]; }))));
};
