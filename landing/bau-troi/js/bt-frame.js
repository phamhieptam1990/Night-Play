// Khung máy khi thẻ loài đang mở: dời ảnh (view offset) để chủ thể nằm giữa phần cảnh còn nhìn thấy (thẻ ở đáy → đẩy lên, thẻ bên phải → dạt trái).
export function createFrame(camera) {
  let x = 0, y = 0, tx = 0, ty = 0, n = 0, on = false;
  const measure = () => {
    tx = 0; ty = 0;
    const el = document.documentElement.dataset.kpCard === '1' ? document.querySelector('.kp-card') : null, r = el?.getBoundingClientRect();
    if (!r || !r.width) return;
    if (r.width < innerWidth * 0.7) tx = Math.min(0.45, Math.max(0, (innerWidth - r.left) / innerWidth)) / 2;
    else ty = Math.min(0.55, Math.max(0, (innerHeight - r.top) / innerHeight)) / 2;
  };
  return function frame(dt, still) {
    if (n++ % 8 === 0) measure();
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    x += (tx - x) * k; y += (ty - y) * k;
    if (Math.abs(x) + Math.abs(y) > 0.002) { const W = innerWidth, H = innerHeight; camera.setViewOffset(W, H, x * W, y * H, W, H); on = true; }
    else if (on) { camera.clearViewOffset(); on = false; }
  };
}
