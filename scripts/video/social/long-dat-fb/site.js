// Cấu hình trang Khám Phá Lòng Đất cho lõi quay: server tĩnh local (cổng 8123), CSS ẩn UI chỉ còn cảnh 3D. Ngày/đêm chọn bằng ?night=1|0 (sc.q).
const HIDE = '#kp-ui,.kp-ui2,.kp-load,.kp-toast,.ld-debug,.kp-sheet,.kp-dock,.ld-fui{visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:8123/long-dat/' + (sc.q || ''), hide: HIDE,
  storage: () => ({ 'kp-long-dat': JSON.stringify({ lang: 'vi', theme: 'dark' }) }) };
