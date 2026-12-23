// Cấu hình trang Titanic cho lõi quay: địa chỉ, CSS ẩn UI (chỉ còn canvas 3D), localStorage (giờ trong ngày theo cảnh, đã xem mở đầu/lưu ý).
const HIDE = 'body > *:not(:has(#tt-canvas)){visibility:hidden!important} #tt-ui,.tt-ui,.tt-load,.tt-narr,.tt-hud,.tt-skip,.tt-toast,.tt-dock,.tt-sheet,.tt-wpad,.tt-wtop{visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:3411/titanic/' + sc.q, hide: HIDE,
  storage: (sc) => ({ 'tt-set': JSON.stringify({ theme: 'dark', fs: 1, lang: 'vi', tod: sc.tod || 'day', sound: false, ob: true }), 'tt-voyage-seen': '1', 'tt-night-ack': '1' }) };
