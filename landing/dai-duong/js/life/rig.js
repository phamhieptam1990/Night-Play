// Máy quay cảnh chung: trôi chậm như người lặn cầm máy, bám nhẹ chủ thể, thỉnh thoảng lia theo rồi trả về; kéo thì người xem cầm lái.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function makeRig(THREE, camera) {
  const eye = new THREE.Vector3(0, 0, 16), target = new THREE.Vector3(0, 0, 8), pos = new THREE.Vector3(), aim = new THREE.Vector3(), off = new THREE.Vector3(), follow = new THREE.Vector3();
  const st = { yaw: 0, pitch: 0, ty: 0, tp: 0, down: null, t: 0, idle: 9, next: 14, pan: 0, k: 0, first: true };
  const el = document.getElementById('kp-canvas') || document;
  el.addEventListener('pointerdown', (e) => { st.down = { x: e.clientX, y: e.clientY, yaw: st.ty, pitch: st.tp }; });
  addEventListener('pointermove', (e) => {
    if (!st.down) return;
    const dx = e.clientX - st.down.x, dy = e.clientY - st.down.y; if (Math.hypot(dx, dy) > 8) st.idle = 0;
    st.ty = clamp(st.down.yaw - (dx / innerWidth) * 1.0, -0.34, 0.34); st.tp = clamp(st.down.pitch + (dy / innerHeight) * 0.8, -0.3, 0.35);
  });
  addEventListener('pointerup', () => { st.down = null; });
  return {
    get dist() { return camera.position.distanceTo(aim); },
    // view: { eye, target, hero, dist } từ đạo diễn; chưa có thì về góc mặc định
    update(dt, reduce, view) {
      st.t += dt; st.idle += dt;
      const k = st.first ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 1.3); if (view) st.first = false;
      eye.lerp(view ? view.eye : pos.set(0, 0, 16), k); target.lerp(view ? view.target : off.set(0, 0, 4), k);
      if (!st.down && st.idle > 5) { st.ty *= Math.exp(-dt * 0.6); st.tp *= Math.exp(-dt * 0.6); }
      const s = 1 - Math.exp(-dt * 6); st.yaw += (st.ty - st.yaw) * s; st.pitch += (st.tp - st.pitch) * s;
      const D = Math.max(0.6, eye.distanceTo(target));
      // lia theo chủ thể mỗi 20–40 giây, giữ ~7 giây
      st.next -= dt; if (st.next <= 0) { st.pan = 7; st.next = 20 + Math.random() * 20; }
      st.pan = Math.max(0, st.pan - dt);
      const user = st.idle < 5, tall = camera.aspect < 0.9, want = reduce || user ? 0 : st.pan > 0 ? (tall ? 0.85 : 0.6) : tall ? 0.5 : 0.14;   // màn dọc: bám sát hơn
      st.k += (want - st.k) * (1 - Math.exp(-dt * 0.8));
      if (view?.hero) { off.copy(view.hero).sub(target); off.x = clamp(off.x, -D * 0.6, D * 0.6); off.y = clamp(off.y, -D * 0.07, D * 0.07); off.z = 0; follow.lerp(off, 1 - Math.exp(-dt * 1.5)); }
      aim.copy(target).addScaledVector(follow, st.k);
      const r = Math.hypot(eye.x - target.x, eye.z - target.z), a = Math.atan2(eye.x - target.x, eye.z - target.z) + st.yaw;
      pos.set(target.x + Math.sin(a) * r, eye.y + st.pitch * r, target.z + Math.cos(a) * r);
      if (!reduce) {   // tay người lặn: hai nhịp chậm chồng nhau, biên độ theo khoảng cách
        const A = D * 0.016, t = st.t;
        pos.x += (Math.sin(t * 0.23) + 0.5 * Math.sin(t * 0.61 + 2)) * A; pos.y += (Math.sin(t * 0.31 + 1) + 0.4 * Math.sin(t * 0.83)) * A * 0.7;
        pos.z += Math.sin(t * 0.11 + 4) * A * 1.5; aim.y += Math.sin(t * 0.19) * A * 0.4;
      }
      camera.position.copy(pos); camera.lookAt(aim); camera.rotateZ(reduce ? 0 : Math.sin(st.t * 0.17) * 0.006);
    }
  };
}
