// Chuỗi Vi/En của phim "Chuyến đi đầu tiên" (tách riêng để không đụng tt-i18n.js). Nội dung từng cảnh nằm ở data/voyage.json.
import { S } from './tt-state.js';
const D = {
  vi: {
    btn: 'Chuyến đi đầu tiên', hint: 'Xem chuyến đi đầu tiên (hơn 1 phút)', skip: 'Bỏ qua phim', prev: 'Cảnh trước', next: 'Cảnh sau', pause: 'Tạm dừng', play: 'Phát tiếp',
    sound: 'Bật tiếng', mute: 'Tắt tiếng', scene: 'Cảnh', of: 'trên', est: 'ước tính', disp: 'còn tranh cãi', illus: 'cảnh minh hoạ', still: 'Chế độ giảm chuyển động: xem từng cảnh tĩnh.',
    mapT: 'Hải trình (sơ đồ, không đúng tỉ lệ)', p1: 'Southampton', p2: 'Cherbourg', p3: 'Queenstown (Cobh)', hit: 'Va chạm 14/4 (ước tính)', ny: 'New York (đích đến)', end: 'Hết chuyến đi'
  },
  en: {
    btn: 'The first voyage', hint: 'Watch the first voyage (about 1.5 min)', skip: 'Skip film', prev: 'Previous scene', next: 'Next scene', pause: 'Pause', play: 'Resume',
    sound: 'Sound on', mute: 'Mute', scene: 'Scene', of: 'of', est: 'estimate', disp: 'disputed', illus: 'illustrative scene', still: 'Reduced motion: stepping through still scenes.',
    mapT: 'The route (schematic, not to scale)', p1: 'Southampton', p2: 'Cherbourg', p3: 'Queenstown (Cobh)', hit: 'Collision, 14 Apr (estimated)', ny: 'New York (destination)', end: 'End of voyage'
  }
};
export const vt = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
export const pickLang = (o) => (o && (o[S.lang] || o.vi)) || '';
