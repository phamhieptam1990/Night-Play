// Titanic: nối "phim tràn màn" (giong-ke/tran-man.js). Đang kể (phụ đề tường thuật, hoặc phim hải trình đang chạy) thì dock/nút góc/thanh phim tự mờ.
// Không mờ khi: tự đi trong tàu, lái ROV/lặn, đang dịch chuyển,
// mở sheet/menu/lớp phủ, đang đi vai (có nhiệm vụ chờ bấm). Nút Bỏ qua/✕ phim không nằm trong danh sách.
import { taoTranMan } from '../../giong-ke/tran-man.js';
import { S } from './tt-state.js';

const NUT = '.tt-dock, .tt-tod, .tt-navt, .tt-home, .tt-hubfab, .tt-ar-btn, .tt-vy-btn, .tt-vy-hint, .tt-nhud, .tt-sub-x, .tt-vy-bar, .tt-vy-segs, .tt-vy-count, #np-fb-btn';
const BAN = ['tt-walking', 'tt-wreckmode', 'tt-diving', 'tt-skipping'];

export function initTranMan(root) {
  const phim = () => root.querySelector('.tt-vy:not([hidden])'), sub = () => root.querySelector('.tt-sub.tt-on:not([hidden])');
  return taoTranMan({
    goc: root, nut: NUT,
    phuDe: () => sub() || phim(),
    dangKe: () => { const f = phim(); return f ? f.dataset.paused === '0' && !f.classList.contains('tt-vy-still') : !!sub(); },
    chan: () => !!S.role || root.dataset.sheet === '1' || BAN.some((c) => root.classList.contains(c)) || document.documentElement.classList.contains('tt-intro-on')
      || !!root.querySelector('.tt-tod-menu:not([hidden]), .ta-ov, .tt-ar-ov:not([hidden]), .tt-ccard:not([hidden])')
  });
}
