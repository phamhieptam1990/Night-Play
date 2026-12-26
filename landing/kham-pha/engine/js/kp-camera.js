// Máy quay nhẹ: trôi chậm + lệch theo con trỏ/ngón kéo (yaw/pitch nhỏ), nhìn về tâm cảnh. Dùng cho mọi thế giới.
export function makeCamera(camera, { home = [0, 0, 14], target = [0, 0, 0], drift = 0.25 } = {}) {
  const st = { yaw: 0, pitch: 0, ty: 0, tp: 0, down: null, t: 0 };
  const el = document.getElementById('kp-canvas') || document;
  el.addEventListener('pointerdown', (e) => { st.down = { x: e.clientX, y: e.clientY, yaw: st.ty, pitch: st.tp }; });
  addEventListener('pointermove', (e) => {
    if (!st.down) return;
    st.ty = Math.max(-0.5, Math.min(0.5, st.down.yaw - (e.clientX - st.down.x) / innerWidth * 1.4));
    st.tp = Math.max(-0.25, Math.min(0.25, st.down.pitch + (e.clientY - st.down.y) / innerHeight * 0.7));
  });
  addEventListener('pointerup', () => { st.down = null; st.ty *= 0.6; st.tp *= 0.6; });
  return {
    setHeight(y) { home[1] = y; target[1] = y; },   // máy quay leo/lặn: đổi độ cao cả điểm đặt lẫn điểm nhìn
    update(dt, reduce) {
      st.t += dt; const k = 1 - Math.exp(-dt * 3);
      st.yaw += (st.ty - st.yaw) * k; st.pitch += (st.tp - st.pitch) * k;
      const dr = reduce ? 0 : drift;
      const r = Math.hypot(home[0] - target[0], home[2] - target[2]);
      const a = st.yaw + Math.sin(st.t * 0.21) * 0.08 * dr * 4;
      camera.position.set(target[0] + Math.sin(a) * r, home[1] + Math.sin(st.t * 0.33) * 0.4 * dr * 4 + st.pitch * r, target[2] + Math.cos(a) * r);
      camera.lookAt(target[0], target[1], target[2]);
    },
    get yaw() { return st.yaw; }
  };
}
// Làm mượt một giá trị (vd độ cao đã hiện) theo hàm mũ; dt bị chặn ≤ 50 ms để máy chậm không nhảy vọt; snap() bỏ qua chuyển mượt (kiểm bằng máy, giảm chuyển động).
export function makeEase(rate = 3, start = 0) {
  const e = { value: start, goal: start };
  e.to = (v) => { e.goal = v; };
  e.snap = () => { e.value = e.goal; };
  e.update = (dt) => { const d = e.goal - e.value; if (Math.abs(d) > 0.02) e.value += d * (1 - Math.exp(-Math.min(dt, 0.05) * rate)); else e.value = e.goal; return e.value; };
  return e;
}
