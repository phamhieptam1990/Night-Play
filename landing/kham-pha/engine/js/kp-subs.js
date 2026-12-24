// Tuỳ chọn phụ đề lời kể dùng chung (Vũ Trụ, Đại Dương): subs = hiện phụ đề, sub2 = thêm dòng bản dịch. Cùng lưu ở khoá 'vt-voice'.
const KEY = 'vt-voice';
export const CPS = 14; // ước lượng ký tự/giây khi không có mốc thời gian
export const prefs = { auto: true, subs: true, sub2: true };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* riêng tư */ }
export function savePrefs(patch) {
  Object.assign(prefs, patch);
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* riêng tư */ }
}
