// Cấu hình trang Khám Phá Rừng Xanh cho lõi quay: server tĩnh local (cổng 8123), KHÔNG dùng ?debug; CSS ẩn UI để chỉ còn cảnh 3D. Ngày/đêm chọn bằng ?night=1|0 (sc.q).
const HIDE = '#kp-ui,.kp-ui2,.kp-load,.kp-toast,.rx-debug,.kp-sheet,.kp-dock{visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:8123/rung-xanh/' + (sc.q || ''), hide: HIDE,
  storage: () => ({ 'kp-rung-xanh': JSON.stringify({ lang: 'vi', theme: 'dark' }) }) };
