// Cấu hình trang cho lõi quay: địa chỉ, CSS ẩn UI, localStorage đặt sẵn.
const HIDE = 'body > *:not(:has(#vt-canvas)):not(canvas){visibility:hidden!important} *{cursor:none!important}';
module.exports = { url: (sc) => 'http://localhost:3411/vu-tru/?q=high' + (sc.q || '') + sc.hash, hide: HIDE,
  storage: { 'vt-set': JSON.stringify({ lang: 'vi', theme: 'dark', sound: false }), 'vt-intro-seen': '1' } };
