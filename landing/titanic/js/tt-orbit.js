// Điều khiển xoay quanh: vuốt/chuột xoay, chụm hai ngón/bánh xe zoom, phím mũi tên; 1-2-3 / C đổi góc camera; chạm đúp đổi góc kế tiếp.
export function bindOrbit(canvas, st, cam, onTouch) {
  const ptr = new Map(); let pinch = 0, lastTap = 0, moved = 0;
  const clampD = () => { st.dist = Math.min(1400, Math.max(70, st.dist)); st.pitch = Math.min(1.3, Math.max(0.03, st.pitch)); };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; cam.cancel(); onTouch(); });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); onTouch();
    if (ptr.size === 1) { st.yaw -= dx * 0.006; st.pitch += dy * 0.005; st.vy = -dx * 0.006; st.vp = dy * 0.005; }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { st.dist *= pinch / d; st.zoomed = true; } pinch = d; }
    clampD();
  });
  const up = (e) => {
    const single = ptr.size === 1; ptr.delete(e.pointerId); pinch = 0;
    if (e.type === 'pointerup' && single && moved < 8) { const now = performance.now(); if (now - lastTap < 320) { cam.next(); lastTap = 0; } else lastTap = now; }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.cancel(); st.dist *= Math.exp(e.deltaY * 0.0012); st.zoomed = true; onTouch(); clampD(); }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
    if (k) { e.preventDefault(); cam.cancel(); st.yaw += k[0]; st.pitch += k[1]; clampD(); onTouch(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const n = { 1: 'side', 2: 'bow', 3: 'stern', 4: 'low' }[e.key]; if (n) cam.go(n); else if (e.key === 'c' || e.key === 'C') cam.next();
  });
  return { clampD, dragging: () => ptr.size > 0 };
}
