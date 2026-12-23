// Con tàu có người (W4): lịch người theo khu và giờ trong ngày. Số người là MINH HOẠ (không phải thống kê), nhưng giờ sinh hoạt có nguồn:
// giờ ăn hạng nhất/nhì/ba theo thực đơn và lời kể hành khách (Encyclopedia Titanica; L. Beesley 1912), ca trực theo biên bản điều tra Anh (BOT) và Mỹ (USI),
// buồng nồi hơi/máy chạy ba ca 4 giờ nên luôn có người, đài chỉ huy và tổ chim luôn có người trực.
import { clock } from './tt-night-clock.js';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (h, a, b, c, d) => ss(a, b, h) * (1 - ss(c, d, h));                    // 0 → 1 trong [a,b], giữ tới c, về 0 ở d
const any = (...v) => Math.max(...v);
// mật độ 0..1 theo giờ h (0..24)
const DENS = {
  dining: (h) => any(0.06, 0.55 * bump(h, 7.8, 8.6, 10.2, 11), 0.7 * bump(h, 12.3, 13, 14.2, 15), 1.0 * bump(h, 17.8, 18.6, 20.8, 22)),
  lounge: (h) => any(0.12, 0.35 * bump(h, 9, 10, 12, 13), 0.7 * bump(h, 14, 15, 17.5, 18.2), 0.95 * bump(h, 20.6, 21.3, 23.4, 24.2)),
  smoke: (h) => any(0.1, 0.4 * bump(h, 10, 11, 12.5, 13.5), 0.6 * bump(h, 14, 15, 17.5, 18.2), 1.0 * bump(h, 20.8, 21.4, 23.5, 24.3)),
  deck: (h) => any(0.1, 0.55 * bump(h, 9.5, 10.5, 12, 13), 1.0 * bump(h, 14, 14.6, 17.4, 18.4), 0.25 * bump(h, 18.4, 19, 22, 23.5)),
  work: () => 1, crew: () => 1,
  galley: (h) => any(0.35, bump(h, 5.5, 6.5, 21.5, 22.5)),
  gather3: (h) => any(0.15, 0.5 * bump(h, 10, 11, 13, 14), 0.8 * bump(h, 14.5, 15.5, 17, 18), 1.0 * bump(h, 19.2, 20, 23.3, 24.2)),
  bath: (h) => any(0.05, 0.9 * bump(h, 7, 8, 12, 13), 0.5 * bump(h, 15, 16, 18, 19)),
  gym: (h) => any(0.05, 0.8 * bump(h, 9.5, 10.5, 13, 14), 0.8 * bump(h, 15, 16, 18, 19)),
  cabin: (h) => (h > 6 && h < 22.5 ? 0.35 : 0.15), mail: (h) => bump(h, 5.5, 6.5, 21, 22.5)
};
// [lớp, tối đa (máy tính), kiểu người, tỉ lệ nữ cho kiểu 'g']; kiểu: g khách, c thuỷ thủ/phục vụ, s thợ đốt, k đầu bếp, p khách hạng ba
export const ZONES = {
  'dining-saloon': ['dining', 34, 'g', 0.5], 'a-la-carte': ['dining', 14, 'g', 0.5], 'dining-2': ['dining', 24, 'g', 0.5], 'dining-3': ['dining', 28, 'p',
    0.45], 'cafe-parisien': ['lounge', 12, 'g', 0.55],
  'first-lounge': ['lounge', 18, 'g', 0.55], reception: ['lounge', 14, 'g', 0.5], 'smoking-room': ['smoke', 16, 'g', 0.04], 'smoking-2': ['smoke', 10, 'g', 0.1], 'library-2': ['lounge', 8, 'g', 0.5],
  'reading-writing-room': ['lounge', 8, 'g', 0.7], verandah: ['lounge', 10, 'g', 0.5], 'grand-staircase': ['lounge', 14, 'g', 0.5], 'stair-2': ['lounge', 4, 'g', 0.5],
  'promenade-a': ['deck', 16, 'g', 0.5], 'promenade-b': ['deck', 10, 'g', 0.5], 'boat-deck': ['deck', 14, 'g', 0.5], 'boat-deck-bridge': ['deck', 8, 'g',
    0.4], 'well-deck': ['deck', 8, 'p', 0.4], 'poop-deck': ['deck', 10, 'p', 0.45],
  forecastle: ['crew', 3, 'c', 0], 'general-3': ['gather3', 28, 'p', 0.45], boiler: ['work', 10, 's', 0], engine: ['work', 8, 'c', 0], 'dynamo-room': ['work',
    2, 'c', 0], galley: ['galley', 12, 'k', 0],
  gym: ['gym', 5, 'g', 0.2], 'swimming-bath': ['bath', 5, 'g', 0.3], 'turkish-bath': ['bath', 4, 'g', 0.2], squash: ['gym', 2, 'g', 0], marconi: ['crew', 2, 'c', 0], captain: ['crew', 2, 'c', 0],
  'crows-nest': ['crew', 2, 'c', 0], mail: ['mail', 5, 'c', 0], 'cabin-first': ['cabin', 2, 'g', 0.5], 'cabin-b52': ['cabin', 2, 'g', 0.5], 'cabin-2': ['cabin',
    2, 'g', 0.5], 'cabin-3': ['cabin', 3, 'p', 0.5],
  'gates-3': ['gather3', 6, 'p', 0.4], cargo: ['mail', 2, 'c', 0]
};
export const hasCrowd = (id) => !!ZONES[id];
// giờ đang hiển thị: chế độ Đêm theo đồng hồ; còn lại theo Ngày / Hoàng hôn / Đêm (14:30, 19:00, 21:30); ?crowdh=<giờ> ép để chụp/kiểm
const FORCE = parseFloat(new URLSearchParams(location.search).get('crowdh'));
export const hourNow = (tod) => (Number.isFinite(FORCE) ? FORCE : clock.on ? (clock.T / 60) % 24 : tod === 'day' ? 14.5 : tod === 'dusk' ? 19 : 21.5);
// đêm 14/4: yên dần sau 23:40 (T = phút từ 00:00 ngày 14/4); khu trong nhà vắng hẳn lúc 00:40, boong còn ít người tới 01:30 rồi hết (không dựng cảnh đau thương)
const NIGHT = (id, T) => {
  if (T < 1420) return 1; const deck = ZONES[id][0] === 'deck';
  if (id === 'boiler' || id === 'engine' || id === 'dynamo-room') return 1 - ss(1530, 1560, T);
  if (deck) return (1 - ss(1500, 1530, T)) * (0.5 + 0.5 * ss(1420, 1445, T) * (1 - ss(1470, 1500, T)));
  return 1 - ss(1425, 1480, T);
};
export function density(id, hour, T) {
  const z = ZONES[id]; if (!z) return 0; const base = (DENS[z[0]] || DENS.cabin)(hour);
  return base * (clock.on && T >= 1300 ? NIGHT(id, T) : 1);
}
export const countFor = (id, d, mobile) => Math.round(ZONES[id][1] * (mobile ? 0.6 : 1) * d);
