// Tuỳ chọn phụ đề lời kể dùng chung (Vũ Trụ, Titanic, 4 khu): subs = hiện phụ đề, sub2 = thêm dòng bản dịch (mặc định tắt). Cùng lưu ở khoá 'vt-voice'.
const KEY = 'vt-voice';
export const CPS = 14; // ước lượng ký tự/giây khi không có mốc thời gian
const V = 2; // bản 2: sub2 mặc định tắt. Dữ liệu chưa có dấu lưu sub2:true dù người dùng chưa hề chọn → bỏ qua sub2 cũ, giữ auto/subs.
export const prefs = { auto: true, subs: true, sub2: false, v: V };
try {
  const old = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (old.v !== V) delete old.sub2;
  Object.assign(prefs, old, { v: V });
} catch (e) { /* riêng tư */ }
export function savePrefs(patch) {
  Object.assign(prefs, patch);
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* riêng tư */ }
}
