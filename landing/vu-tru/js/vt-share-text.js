// Chữ cho chia sẻ / chụp ảnh / AR (vi + en). Tách riêng để không đụng data/i18n (agent khác sửa).
import { S } from './vt-ui-state.js';
const TX = {
  vi: { cam: 'Chụp ảnh', shutter: 'Chụp', close: 'Đóng', film: 'Phim', square: 'Vuông', story: 'Dọc', frameLbl: 'Kiểu khung', linkBtn: 'Chia sẻ nơi này', copied: 'Đã sao chép liên kết', share: 'Chia sẻ', save: 'Tải về', again: 'Chụp lại',
    previewT: 'Xem trước', preview: 'Ảnh vừa chụp', fail: 'Không chụp được, thử lại', shareTitle: 'Khám Phá Vũ Trụ',
    shareText: 'Mình đang ở {name} trên Khám Phá Vũ Trụ', url: 'nightplay.vn/vu-tru',
    ar: 'Đặt trên bàn (AR)', arNote: 'Xem {name} thật to ngay trên bàn, bằng camera điện thoại', arTitle: 'Đặt {name} trên bàn',
    credSys: 'Texture: Solar System Scope (CC BY 4.0) · dữ liệu NASA · ESO/S. Brunier (CC BY 4.0)', credSim: 'Cảnh mô phỏng nghệ thuật · dữ liệu NASA',
    credEarth: 'Texture: Solar System Scope (CC BY 4.0) · NASA Earth Observatory · Natural Earth',
    credMars: 'Ảnh: NASA/JPL-Caltech/MSSS (công cộng)', credMoonT: 'Địa hình: NASA/GSFC/Arizona State University (LROC)',
    credMarsT: 'Địa hình: NASA/JPL/University of Arizona (HiRISE)', credHalong: 'Cảnh dựng nghệ thuật, mô phỏng',
    credMly: '© {who} · CC BY-SA 4.0 · Mapillary', credPano: 'Ảnh: {who} ({lic}) · Wikimedia Commons', sys: 'Hệ Mặt Trời', earth: 'Trái Đất', streets: 'Dạo phố 360°',
    pano360: '360°', walk: 'Đi bộ',
    place: 'Đặt chân', walkRow: 'Dạo phố 360°', walkNote: 'Đứng giữa phố bằng ảnh thật Mapillary', halong: 'Vịnh Hạ Long 3D', halongSub: 'Lái thuyền giữa các đảo đá vôi' },
  en: { cam: 'Take photo', shutter: 'Shutter', close: 'Close', film: 'Film', square: 'Square', story: 'Story', frameLbl: 'Frame style', linkBtn: 'Share this place', copied: 'Link copied', share: 'Share', save: 'Save', again: 'Retake',
    previewT: 'Preview', preview: 'Photo just taken', fail: 'Could not capture, try again', shareTitle: 'Space Explorer', shareText: 'I am at {name} on Space Explorer',
    url: 'nightplay.vn/vu-tru',
    ar: 'Place on table (AR)', arNote: 'See {name} life-size on your table with your phone camera', arTitle: 'Place {name} on your table',
    credSys: 'Texture: Solar System Scope (CC BY 4.0) · NASA data · ESO/S. Brunier (CC BY 4.0)', credSim: 'Artistic simulation · NASA data',
    credEarth: 'Texture: Solar System Scope (CC BY 4.0) · NASA Earth Observatory · Natural Earth',
    credMars: 'Image: NASA/JPL-Caltech/MSSS (public domain)', credMoonT: 'Terrain: NASA/GSFC/Arizona State University (LROC)',
    credMarsT: 'Terrain: NASA/JPL/University of Arizona (HiRISE)', credHalong: 'Artistic simulation',
    credMly: '© {who} · CC BY-SA 4.0 · Mapillary', credPano: 'Photo: {who} ({lic}) · Wikimedia Commons', sys: 'Solar System', earth: 'Earth',
    streets: 'Street view 360°', pano360: '360°', walk: 'Walk',
    place: 'Step in', walkRow: 'Street walk 360°', walkNote: 'Stand in the street with real Mapillary photos', halong: 'Ha Long Bay 3D',
    halongSub: 'Sail among the limestone islands' }
};
export const st = (k, v) => { const s = (TX[S.lang] || TX.vi)[k] ?? TX.vi[k] ?? k; return v ? s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m)) : s; };
