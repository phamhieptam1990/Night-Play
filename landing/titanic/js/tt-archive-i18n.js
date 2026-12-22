// Chuỗi Vi/En cho tính năng Ảnh tư liệu 1910-1912 (thư viện ảnh + ảnh mở đầu phim + chế độ Phim tư liệu).
import { S } from './tt-state.js';
const D = {
  vi: { btn: 'Ảnh tư liệu 1912', title: 'Ảnh tư liệu', close: 'Đóng', prev: 'Ảnh trước', next: 'Ảnh sau', of: 'trên', photo: 'Ảnh', pd: 'phạm vi công cộng', src: 'Nguồn',
    open: 'Mở thư viện ảnh tư liệu',
    vin: 'Phim tư liệu 1912', vinNote: 'Đen trắng ngả nâu, hạt phim và rung nhẹ, như phim quay năm 1912.', galNote: 'Ảnh thật 1910-1912, đều là phạm vi công cộng; ghi nguồn ở từng ảnh.',
    zoom: 'Chạm để phóng to', sceneNote: 'Ảnh tư liệu mở đầu từng cảnh', still: 'Xem ảnh tư liệu của cảnh này' },
  en: { btn: '1912 archive photos', title: 'Archive photos', close: 'Close', prev: 'Previous photo', next: 'Next photo', of: 'of', photo: 'Photo', pd: 'public domain', src: 'Source',
    open: 'Open the archive photo library',
    vin: '1912 newsreel look', vinNote: 'Sepia black-and-white with film grain and a slight flicker, like film shot in 1912.',
      galNote: 'Real 1910-1912 photographs, all public domain; each is credited.',
    zoom: 'Tap to zoom', sceneNote: 'An archive photo opens each scene', still: 'View the archive photo for this scene' }
};
export const at = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
export const al = (o) => (o && (o[S.lang] || o.vi)) || '';
