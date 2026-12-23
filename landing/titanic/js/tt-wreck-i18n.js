// Chuỗi Vi/En riêng của mục Xác tàu (tách khỏi tt-i18n.js để không đụng tệp chung). tw(key) theo S.lang.
import { S } from './tt-state.js';
const D = {
  vi: {
    'lead': 'Con tàu nằm dưới đáy Đại Tây Dương hơn một thế kỷ và là nơi yên nghỉ của hơn 1.500 người. Xin xem với sự tôn trọng; cảnh này không có hình ảnh người mất.',
    'wt': 'Xác tàu', 'dive': 'Lặn xuống xác tàu', 'diveS': 'Xuống 3.800 m, rồi lái robot ROV', 'cmp': 'So sánh 1912 và 2026', 'cmpS': 'Kéo thanh trượt: ngày xưa và hôm nay',
    'info': 'Tìm hiểu', 'facts': 'Sự thật nhanh', 'sound': 'Âm thanh trầm bật ở bản sau', 'cert.certain': 'Chắc chắn', 'cert.estimate': 'Ước tính', 'cert.disputed': 'Còn tranh cãi', 'src': 'Nguồn',
    'obj': 'Vật dụng trong cảnh', 'objF': 'Hình khối là dựng minh hoạ theo mô tả công khai, không phải bản quét.', 'honor': 'Tưởng niệm', 'sheetF': 'Số liệu có mức chắc chắn và nguồn ở trang Nguồn.',
    'exit': 'Thoát', 'skip': 'Bỏ qua', 'depth': 'Độ sâu', 'press': 'Áp suất', 'light': 'Đèn', 'photo': 'Ảnh', 'go': 'Đến', 'up': 'Lên', 'down': 'Xuống', 'fast': 'Nhanh',
    'shot': 'Chụp', 'done': 'Xong', 'saved': 'Đã lưu ảnh', 'joy': 'Cần lái ROV', 'hintT': 'Cần trái: tiến lùi · vuốt phải: nhìn',
      'hintD': 'WASD đi · Q/E lên xuống · kéo chuột để nhìn · Shift nhanh · Esc thoát',
    'diving': 'Đang lặn', 'bar': 'bar', 'm': 'm', 'photoHint': 'Chế độ ảnh: kéo để chọn khung, bấm Chụp',
    'sp.bow': 'Nửa mũi', 'sp.tip': 'Mũi tàu và neo', 'sp.field': 'Bãi vật dụng', 'sp.stern': 'Nửa đuôi', 'sp.props': 'Bánh lái và chân vịt',
    'c.stair': 'Cầu thang lớn', 'c.bow': 'Mũi tàu', 'c.props': 'Bánh lái và chân vịt', 'c.bridge': 'Đài chỉ huy', 'c.boat': 'Boong thuyền', 'c.funnel': 'Ống khói số 1', 'c.pick': 'Địa điểm', 'c.hint': 'Kéo thanh trượt để so sánh',
      'c.slider': 'Thanh so sánh 1912 và 2026', 'c.y12': '1912', 'c.y26': '2026',
    'c.drag': 'Vuốt ngang để đổi góc nhìn'
  },
  en: {
    'lead': 'The ship has lain on the Atlantic seabed for over a century. It is also the resting place of more than 1,500 people and is seen with respect. This scene shows no human remains.',
    'wt': 'The Wreck', 'dive': 'Dive to the wreck', 'diveS': 'From the surface to 3,800 m, then pilot the ROV yourself', 'cmp': 'Compare 1912 and 2026',
      'cmpS': 'Drag the slider: the new ship and today',
    'info': 'Learn more', 'facts': 'Quick facts', 'sound': 'Deep sounds arrive in a later version', 'cert.certain': 'Certain', 'cert.estimate': 'Estimate', 'cert.disputed': 'Disputed',
      'src': 'Sources',
    'obj': 'Objects in the scene', 'objF': 'Shapes are illustrations built from public descriptions, not scans.', 'honor': 'In memoriam',
      'sheetF': 'Figures carry a certainty level and sources on the Sources page.',
    'exit': 'Exit', 'skip': 'Skip', 'depth': 'Depth', 'press': 'Pressure', 'light': 'Lights', 'photo': 'Photo', 'go': 'Go to', 'up': 'Up', 'down': 'Down', 'fast': 'Fast',
    'shot': 'Capture', 'done': 'Done', 'saved': 'Photo saved', 'joy': 'ROV stick', 'hintT': 'Left stick: move · swipe right: look',
      'hintD': 'WASD move · Q/E up/down · drag to look · Shift fast · Esc exit',
    'diving': 'Diving', 'bar': 'bar', 'm': 'm', 'photoHint': 'Photo mode: drag to frame, then press Capture',
    'sp.bow': 'Bow section', 'sp.tip': 'Bow and anchor', 'sp.field': 'Debris field', 'sp.stern': 'Stern section', 'sp.props': 'Rudder and propellers',
    'c.stair': 'Grand Staircase', 'c.bow': 'Bow', 'c.props': 'Rudder and propellers', 'c.bridge': 'Bridge', 'c.boat': 'Boat deck', 'c.funnel': 'Funnel 1', 'c.pick': 'Place', 'c.hint': 'Drag the slider to compare',
      'c.slider': '1912 versus 2026 comparison slider', 'c.y12': '1912', 'c.y26': '2026',
    'c.drag': 'Swipe sideways to change the view'
  }
};
export const tw = (k) => D[S.lang]?.[k] ?? D.vi[k] ?? k;
export const bi = (o) => (o ? o[S.lang] || o.vi : '');
