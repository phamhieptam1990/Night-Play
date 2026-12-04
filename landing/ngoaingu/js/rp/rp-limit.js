/* Hạn mức AI theo THỜI GIAN mỗi ngày (phút): miễn phí 10 phút; gói trả phí 30 / 60 / 120 phút (đọc từ gói đã mua, rp-pass.js). Đếm giây đang ở trong cuộc gọi, lưu theo thiết bị.
   Máy chủ vẫn có trần lượt/ngày/IP (server/roleplay.js) nên xoá dữ liệu trình duyệt không lấy lại được lượt. Hết giờ vẫn luyện tiếp bằng kịch bản có sẵn. */
import { passMinutes } from "./rp-pass.js";
const KEY = "ng-rp-day",
  FREE = 10;
const today = () => new Date().toISOString().slice(0, 10);
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && v.d === today() ? v : { d: today(), s: 0 };
  } catch (e) {
    return { d: today(), s: 0 };
  }
}
/* số phút được dùng mỗi ngày của thiết bị này: theo gói AI còn hạn (rp-pass.js), không có gói = miễn phí */
export const minutes = () => passMinutes() || FREE;
export const remaining = () => Math.max(0, minutes() * 60 - read().s);   // giây còn lại hôm nay
export const canUse = () => remaining() > 0;
export function add(sec) {   // cộng giây đã dùng; trả giây còn lại
  const v = read();
  v.s += sec;
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch (e) {}
  return remaining();
}
