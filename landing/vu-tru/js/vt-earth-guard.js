// Nạp TRƯỚC vt-main: đăng ký sớm bộ nghe vt:go / vt:back để cảnh Trái Đất (vt-scene-earth.js) được xử lý trước vt-main và chặn được xử lý mặc định.
// vt-scene-earth gán g.go / g.back khi khởi tạo; chưa gán thì không làm gì.
const g = (window.__vtEarthGuard = { go: null, back: null });
addEventListener('vt:go', (e) => g.go && g.go(e));
addEventListener('vt:back', (e) => g.back && g.back(e));
