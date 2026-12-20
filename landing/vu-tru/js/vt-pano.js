// Xem ảnh 360° equirectangular trên quả cầu trong: vuốt xoay, chụm zoom, con quay hồi chuyển (iOS xin quyền trong cú chạm).
import * as THREE from 'three';

export function createPano(renderer, loadTexUrl) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(75, 1, 0.1, 200);
  const geo = new THREE.SphereGeometry(50, 64, 40); geo.scale(-1, 1, 1);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000 }), sphere = new THREE.Mesh(geo, mat); scene.add(sphere);
  const tint = new THREE.Color(1, 1, 1), st = { pMin: -1.45, lock: false, yaw: 0, pitch: 0, fov: 75, gyro: false, loaded: false, vy: 0, vp: 0 };
  const dev = { a: 0, b: 0, g: 0, has: false };
  const zee = new THREE.Vector3(0, 0, 1), up3 = new THREE.Vector3(0, 1, 0), eul = new THREE.Euler();
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), qd = new THREE.Quaternion(), qy = new THREE.Quaternion();
  const rad = Math.PI / 180, clampP = p => Math.max(st.pMin, Math.min(1.45, p));
  const mat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false }), sphere2 = new THREE.Mesh(geo, mat2);
  sphere2.visible = false; sphere2.renderOrder = 1; scene.add(sphere2);

  function onOrient(e) { if (e.alpha == null) return; dev.a = e.alpha; dev.b = e.beta; dev.g = e.gamma; dev.has = true; }
  async function setGyro(on) {
    if (!on) { st.gyro = false; removeEventListener('deviceorientation', onOrient); return false; }
    // PHẢI gọi trực tiếp trong cú chạm (iOS 13+), trước mọi await khác
    if (typeof DeviceOrientationEvent === 'undefined') return false;
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      let r = 'denied'; try { r = await DeviceOrientationEvent.requestPermission(); } catch (e) { r = 'denied'; }
      if (r !== 'granted') return false;
    }
    addEventListener('deviceorientation', onOrient); st.gyro = true; return true;
  }
  const pt = new Map(); let pinch0 = 0, fov0 = 75;
  function down(e) {
    if (st.lock) return;
    pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); e.target.setPointerCapture?.(e.pointerId); st.vy = st.vp = 0;
    if (pt.size === 2) { const [a, b] = [...pt.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); fov0 = st.fov; }
  }
  function move(e) {
    if (st.lock) return;
    const p = pt.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pt.size === 2) { const [a, b] = [...pt.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) st.fov = Math.min(95, Math.max(35, fov0 * pinch0 / d)); return; }
    const k = st.fov / (renderer.size.h || 600) * rad; st.yaw -= dx * k; st.vy = -dx * k;
    if (!st.gyro) { st.pitch = clampP(st.pitch + dy * k); st.vp = dy * k; }
  }
  function up(e) { pt.delete(e.pointerId); pinch0 = 0; }
  function bind(el) {
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { st.fov = Math.min(95, Math.max(35, st.fov + e.deltaY * 0.05)); }, { passive: true });
  }
  function update(dt, motion) {
    if (!motion) { st.vy = st.vp = 0; } else if (!pt.size) { st.yaw += st.vy; st.pitch = clampP(st.pitch + st.vp); st.vy *= 0.92; st.vp *= 0.92; }
    camera.fov = st.fov; camera.updateProjectionMatrix();
    if (st.gyro && dev.has) {
      const orient = (screen.orientation ? screen.orientation.angle : window.orientation || 0) * rad;
      eul.set(dev.b * rad, dev.a * rad, -dev.g * rad, 'YXZ'); qd.setFromEuler(eul); qd.multiply(q1); qd.multiply(q0.setFromAxisAngle(zee, -orient));
      qy.setFromAxisAngle(up3, st.yaw); camera.quaternion.copy(qy).multiply(qd);
    } else { camera.quaternion.setFromEuler(eul.set(st.pitch, st.yaw, 0, 'YXZ')); }
  }
  let cur = null; // src: URL ảnh hoặc THREE.Texture dựng sẵn; key để nhớ ảnh đang dùng
  async function enter(src, key = src, pitch = 0.12) {
    st.yaw = 0; st.pitch = pitch; st.fov = 75;
    if (cur !== key) { const t = typeof src === 'string' ? await loadTexUrl(src) : src, old = mat.map; mat.map = t; if (old && old !== t) old.dispose(); /* giải phóng bộ nhớ GPU ảnh cũ (dùng lại sẽ tự tải lên) */ mat.color.set(0xffffff); mat.needsUpdate = true; cur = key; st.loaded = true; }
  }
  // Đặt ảnh ngay (không đổi hướng nhìn); align = xoay quả cầu quanh trục Y để tâm ảnh trùng hướng la bàn.
  function setTex(t, key, align = 0) { const old = mat.map; mat.map = t; mat.color.copy(tint); mat.needsUpdate = true; sphere.rotation.y = align; cur = key; st.loaded = true; if (old && old !== t) old.dispose(); }
  // Chuyển ảnh mượt: ảnh mới mờ dần vào trong lúc máy quay tiến ~7 đơn vị theo dir=[x,z]; xong thì thay ảnh chính, đặt lại máy quay (liền mạch).
  function cross(t, key, align, dir, dur) {
    return new Promise((res) => {
      const DOL = 7; mat2.map = t; mat2.opacity = 0; mat2.needsUpdate = true; sphere2.rotation.y = align; sphere2.position.set(dir[0] * DOL, 0, dir[1] * DOL); sphere2.visible = true;
      const t0 = performance.now(), done = () => { setTex(t, key, align); sphere2.visible = false; mat2.map = null; mat2.opacity = 0; camera.position.set(0, 0, 0); sphere2.position.set(0, 0, 0); res(); };
      if (!(dur > 0)) return done();
      (function step() { const k = Math.min(1, (performance.now() - t0) / dur), e = k * k * (3 - 2 * k); camera.position.set(dir[0] * DOL * e, 0, dir[1] * DOL * e); mat2.opacity = Math.min(1, e * 1.15); if (k < 1) requestAnimationFrame(step); else done(); })();
    });
  }
  // thời tiết u ám (0..1): ảnh thật không đổi được trời, chỉ hạ nắng + ngả xám nhẹ
  function setTint(o) { tint.setRGB(1 - 0.36 * o, 1 - 0.31 * o, 1 - 0.24 * o); mat.color.copy(tint); mat2.color.copy(tint); }
  function reset() { cur = null; st.pMin = -1.45; sphere.rotation.y = 0; sphere2.visible = false; camera.position.set(0, 0, 0); }
  function resize(w, h) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
  return { scene, camera, st, setTint, bind, update, enter, setTex, cross, reset, setGyro, resize, hasGyro: () => typeof DeviceOrientationEvent !== 'undefined' };
}
