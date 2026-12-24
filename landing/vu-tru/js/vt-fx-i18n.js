// Chữ giao diện của khung hiện tượng (vi/en) + định dạng ngày giờ. Chữ riêng từng hiện tượng nằm ngay trong tệp hiện tượng đó dưới dạng {vi, en}.
export const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'vi');
export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang()] || o.vi || o.en || '');
const T = {
  title: { vi: 'Hiện tượng', en: 'Phenomena' },
  rowSub: { vi: 'Nhật thực, cực quang, sao băng…', en: 'Eclipses, aurora, meteors…' },
  cal: { vi: 'Lịch hiện tượng', en: 'Event calendar' },
  calSub: { vi: 'Sắp diễn ra, có đếm ngược', en: 'Coming up, with countdown' },
  real: { vi: 'Thật', en: 'Real' },
  sim: { vi: 'Mô phỏng', en: 'Simulated' },
  'g.sky': { vi: 'Bầu trời', en: 'Sky' },
  'g.weather': { vi: 'Thời tiết & mùa', en: 'Weather & seasons' },
  'g.geo': { vi: 'Địa chất', en: 'Geology' },
  'g.planet': { vi: 'Hành tinh', en: 'Planets' },
  watch: { vi: 'Xem ngay', en: 'Watch now' },
  loading: { vi: 'Đang tính…', en: 'Computing…' },
  empty: { vi: 'Chưa có mục nào.', en: 'Nothing here yet.' },
  today: { vi: 'hôm nay', en: 'today' },
  tomorrow: { vi: 'ngày mai', en: 'tomorrow' },
  past: { vi: 'đã qua', en: 'past' },
  inDays: { vi: 'còn {n} ngày', en: 'in {n} days' },
  inHours: { vi: 'còn {n} giờ', en: 'in {n} h' },
  back: { vi: 'Lùi', en: 'Back' },
  vnNext: { vi: 'Lần tới thấy từ Việt Nam', en: 'Next visible from Vietnam' },
  upcoming: { vi: 'Sắp tới', en: 'Upcoming' },
  famous: { vi: 'Nổi tiếng đã qua', en: 'Famous, past' },
  play: { vi: 'Chạy', en: 'Play' },
  pause: { vi: 'Dừng', en: 'Pause' },
  time: { vi: 'Thời gian', en: 'Time' },
  view: { vi: 'Góc nhìn', en: 'View' },
  vnTime: { vi: 'giờ VN', en: 'VN time' },
  'sk.tonight': { vi: 'Tối nay', en: 'Tonight' },
  'sk.today': { vi: 'Hôm nay', en: 'Today' },
  'sk.live': { vi: 'Đang diễn ra', en: 'Happening now' },
  'sk.tomorrow': { vi: 'Ngày mai', en: 'Tomorrow' },
  'sk.inDays': { vi: 'Còn {n} ngày', en: 'In {n} days' },
  'sk.view': { vi: 'Xem', en: 'View' },
  'sk.close': { vi: 'Đóng thông báo', en: 'Dismiss' },
  'sk.region': { vi: 'Sự kiện thiên văn', en: 'Sky event' },
  'sk.dot': { vi: 'Hôm nay có sự kiện', en: 'Event today' },
  'sk.info': { vi: 'Số liệu', en: 'Facts' },
  noNet: { vi: 'Không có kết nối, đã ẩn.', en: 'Offline, hidden.' },
  netTitle: { vi: 'Hiện tượng đang xem', en: 'Now viewing' }
};
export const tx = (k, v) => {
  const s = L(T[k]) || k;
  return v ? s.replace(/\{(\w+)\}/g, (m, n) => (v[n] != null ? v[n] : m)) : s;
};
export const fmtDate = (d, o = {}) =>
  new Intl.DateTimeFormat(lang() === 'en' ? 'en-GB' : 'vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    ...o
  }).format(d);
export const fmtDT = (d) => fmtDate(d, { hour: '2-digit', minute: '2-digit' }) + ' (' + tx('vnTime') + ')';
export const fmtT = (d) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }).format(d);
export const fmtUTC = (d) => d.toISOString().slice(11, 16) + ' UTC';
export function countdown(d, now = Date.now()) {
  const ms = d - now;
  if (ms < -12 * 36e5) return tx('past');
  if (ms < 0) return tx('today');
  const h = ms / 36e5;
  if (h < 24) return h < 1 ? tx('today') : tx('inHours', { n: Math.round(h) });
  const days = Math.round(h / 24);
  return days === 1 ? tx('tomorrow') : tx('inDays', { n: days.toLocaleString(lang() === 'en' ? 'en-GB' : 'vi-VN') });
}
