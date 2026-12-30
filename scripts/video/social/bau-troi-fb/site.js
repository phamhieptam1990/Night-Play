// Cấu hình trang Khám Phá Bầu Trời cho lõi quay: server tĩnh local (cổng 8123), CSS ẩn UI chỉ còn cảnh 3D. Ngày/đêm chọn bằng ?night=1|0 (sc.q).
const HIDE = '#kp-ui,.kp-ui2,.kp-load,.kp-toast,.bt-debug,.kp-sheet,.kp-dock,.bt-fui,.kp-title{visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:8123/bau-troi/' + (sc.q || ''), hide: HIDE,
  storage: () => ({ 'kp-bau-troi': JSON.stringify({ lang: 'vi', theme: 'dark' }) }) };
