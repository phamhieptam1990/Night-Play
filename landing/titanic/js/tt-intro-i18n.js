// Chuỗi màn mở màn điện ảnh (Vi/En). it(khoá) theo S.lang. Chỉ một ngôn ngữ mỗi lần.
import { S } from './tt-state.js';
export const D = {
  vi: {
    a11y: 'Màn mở đầu', tap: 'Chạm để bắt đầu', wait: 'Đang chuẩn bị con tàu…', skip: 'Bỏ qua', skipA: 'Bỏ qua màn mở đầu', year: '1912',
    kicker: 'Southampton · 10 tháng 4 năm 1912', title: 'RMS Titanic', sub: 'Con tàu lớn nhất thế giới thời bấy giờ, dài khoảng 269 m.', mark: 'Khám Phá Titanic'
  },
  en: {
    a11y: 'Opening sequence', tap: 'Tap to begin', wait: 'Preparing the ship…', skip: 'Skip', skipA: 'Skip the opening', year: '1912',
    kicker: 'Southampton · 10 April 1912', title: 'RMS Titanic', sub: 'The largest ship in the world at the time, about 269 m long.', mark: 'Explore Titanic'
  }
};
export const it = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
