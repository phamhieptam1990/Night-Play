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
