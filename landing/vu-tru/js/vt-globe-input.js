// Điều khiển địa cầu: kéo xoay có quán tính (tốc độ theo độ zoom), chụm/lăn chuột để zoom, chạm để chọn nước.
export function bindGlobeInput(canvas, rig, o) {
  const ptr = new Map(); let down = null, held = false, holdT = 0, pinch = 0, pr = 0, vy = 0, vp = 0, last = 0;
  const live = () => o.active() && !rig.tween;
  const k = () => { const s = rig.s; return Math.max(0.004, ((s.r - o.size) * 2 * Math.tan(s.fov * Math.PI / 360)) / (o.height() * o.size)); };
  const clampR = (r) => Math.min(rig.s.maxR, Math.max(rig.s.minR, r));
  canvas.addEventListener('pointerdown', (e) => {
    if (!o.active()) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture?.(e.pointerId); rig.lastInput = rig.t; vy = vp = 0;
    if (ptr.size === 1) { down = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; held = false; clearTimeout(holdT); if (o.hold) holdT = setTimeout(() => { if (down && down.m < 10 && ptr.size === 1) { held = true; o.hold(down.x, down.y); } }, 420); }
    else { down = null; clearTimeout(holdT); const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); pr = rig.s.r; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p || !o.active()) return; rig.lastInput = rig.t;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && !rig.tween) { rig.s.r = clampR(o.size + (pr - o.size) * pinch / d); o.zoomed(); } return; }
    if (rig.tween) return; if (down) down.m += Math.abs(dx) + Math.abs(dy);
    const kk = k(); rig.s.yaw -= dx * kk; rig.s.pitch = Math.max(rig.pitchMin, Math.min(rig.pitchMax, rig.s.pitch + dy * kk)); vy = -dx * kk; vp = dy * kk; last = performance.now();
  });
  const end = (e) => {
    if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); pinch = 0; clearTimeout(holdT);
    if (down && ptr.size === 0 && !held && down.m < 10 && performance.now() - down.t < 500) { vy = vp = 0; o.tap(e.clientX, e.clientY); }
    if (ptr.size === 0) down = null; if (performance.now() - last > 80) vy = vp = 0;
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { if (!live()) return; rig.s.r = clampR(o.size + (rig.s.r - o.size) * (1 + e.deltaY * 0.0012)); rig.lastInput = rig.t; o.zoomed(); }, { passive: true });
  return {
    pointers: () => ptr.size,
    step(dt) { // quán tính
      if (ptr.size || rig.tween || !o.active() || (!vy && !vp)) return;
      rig.s.yaw += vy; rig.s.pitch = Math.max(rig.pitchMin, Math.min(rig.pitchMax, rig.s.pitch + vp)); const f = Math.pow(0.04, dt); vy *= f; vp *= f; if (Math.abs(vy) + Math.abs(vp) < 1e-5) vy = vp = 0;
    }
  };
}
