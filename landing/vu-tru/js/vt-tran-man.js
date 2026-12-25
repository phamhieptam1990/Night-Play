// Vũ Trụ: nối "phim tràn màn" (giong-ke/tran-man.js). Đang kể thì tab bar, sheet, nút góc tự mờ.
// Không mờ khi: đang đi bộ/360° (cần điều khiển), đang điện ảnh/hiệu ứng,
// mở bảng Cài đặt/Tìm, sheet kéo cao hoặc người dùng đang đọc/cuộn sheet (tới khi chạm lại cảnh).
import { taoTranMan } from '../../giong-ke/tran-man.js';

const NUT = '.vt-dock, .vt-card, .vt-back, .vt-gyro, .vt-navt, .vt-shotbtn, .vt-home, .vt-mc-say';

export function initTranMan(root) {
  let doc = false;   // người dùng đang đọc sheet
  addEventListener('pointerdown', (e) => { if (e.target.closest?.('.vt-card') && !document.documentElement.classList.contains('pd-an')
    && !e.target.closest('.vt-voice-btn, .vt-fold-x')) doc = true; }, true);
  addEventListener('vt:scene', () => { doc = false; });
  const the = () => document.querySelector('.vt-card:not([hidden])');
  return taoTranMan({
    goc: root, nut: NUT, chamCanh: () => { doc = false; },
    phuDe: () => root.querySelector('.vt-vsub:not([hidden]):not(.vt-vsub-low)'),
    dangKe: () => !!window.__vtVoice?.state().playing,
    chan: () => {
      const sc = window.__vtLastScene?.scene, d = document.documentElement;
      return doc || sc === 'walk' || sc === 'pano' || sc === 'intro' || document.body.classList.contains('vt-cine-on') || 'vtFx' in d.dataset || 'vtMly' in d.dataset
        || the()?.dataset.detent === '2' || !!document.querySelector('.vt-scrim');
    }
  });
}
