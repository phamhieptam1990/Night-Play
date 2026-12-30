// Cấu hình trang Khám Phá Đại Dương cho lõi quay: server tĩnh local (cổng 8123), KHÔNG dùng ?debug; CSS ẩn UI để chỉ còn cảnh 3D.
const HIDE = '#kp-ui,.kp-ui2,.kp-load,.kp-toast,.dd-debug,.kp-sheet,.kp-dock,.kp-title,.kp-cine-top,.kp-cine-bottom{visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:8123/dai-duong/' + (sc.q || ''), hide: HIDE,
  storage: () => ({ 'kp-dai-duong-who': 'adult', 'kp-dai-duong': JSON.stringify({ lang: 'vi', theme: 'dark' }) }) };
