// Thanh tiến độ màn tải: đọc bộ đếm window.__vtLoad {n: tổng, d: xong} do vt-main.js cập nhật; mượt dần, đủ 100% khi ẩn màn.
(() => {
  const L = document.getElementById('vt-load'), f = L && L.querySelector('.vt-ld-fill'), p = L && L.querySelector('.vt-ld-pct'); if (!f) return;
  let shown = 0.03;
  (function tick() {
    if (document.documentElement.dataset.vtNogl) return; // không có WebGL: vt-nogl.js đã thay màn tải bằng thông báo
    const c = window.__vtLoad || { n: 0, d: 0 }, done = L.classList.contains('vt-done'), goal = done ? 1 : Math.min(0.95, 0.08 + 0.87 * (c.n ? c.d / c.n : 0));
    shown += (goal - shown) * 0.12; f.style.transform = 'scaleX(' + shown.toFixed(3) + ')'; if (p) p.textContent = Math.round(shown * 100) + '%';
    if (!(done && shown > 0.995)) requestAnimationFrame(tick);
  })();
})();
