// Cảnh địa cầu dùng chung cho Bốn mùa / Núi lửa / Động đất: địa cầu ngày-đêm thật (vt-fx-globe) + sao, xoay-zoom, chạm lấy toạ độ, bay tới một điểm.
import { THREE, createView, geoVec, bindOrbit, orbitPlace, llToLocal, localToLL, reduce } from './vt-fx-view.js';
import { createGlobe } from './vt-fx-globe.js';
import { createStars } from './vt-fx-stars.js';

const Y = new THREE.Vector3(0, 1, 0), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export async function createGlobeScene(ctx, { dist = 3.3, pitch = 0.3, fov = 38 } = {}) {
  const view = createView(ctx, fov, 0.05, 3e5), globe = await createGlobe({}), stars = createStars({ milky: true });
  view.scene.add(stars.group); view.scene.add(globe.group); stars.group.matrixAutoUpdate = true;
  const portrait = ctx.R.size.w / ctx.R.size.h < 0.85, st = { yaw: 0, pitch, dist: portrait ? dist * 1.5 : dist * (ctx.R.size.h < 500 ? 1.9 : 1.3), minD: 1.3, maxD: 12, user: false }, off = bindOrbit(ctx.canvas, st),
    taps = [];
  let focus = null, down = null; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), tmp = new THREE.Vector3();
  const cv = ctx.canvas, pd = (e) => { if (e.isPrimary) down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const pu = (e) => { if (!down) return; const d = down; down = null; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 500) return;
    const r = cv.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); view.camera.aspect = r.width / r.height;
      view.camera.updateMatrixWorld(); view.camera.updateProjectionMatrix();
    ray.setFromCamera(v2, view.camera); const o = ray.ray.origin, d2 = ray.ray.direction, b = o.dot(d2), c = o.dot(o) - 1, disc = b * b - c; if (disc < 0) return;
    const p = tmp.copy(o).addScaledVector(d2, -b - Math.sqrt(disc)).applyAxisAngle(Y, -globe.earth.rotation.y).normalize(); taps.forEach((f) => f(p.clone(), localToLL(p))); };
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointerup', pu);
  return {
    view, globe, st, stars, tap: (f) => taps.push(f),
    setDate(date, sunDate) { const sd = sunDate || date; globe.setTime(date, geoVec(window.Astronomy.Body.Sun, sd), null); },
    fly(lat, lon, d = 1.9) { focus = { lat, lon, d }; st.user = false; },
    clearFly() { focus = null; },
    update(dt) {
      if (focus && !st.user) { const w = llToLocal(focus.lat, focus.lon).applyAxisAngle(Y, globe.earth.rotation.y), k = reduce() ? 1 : 1 - Math.exp(-dt * 3);
        st.yaw += wrap(Math.atan2(w.x, w.z) - st.yaw) * k; st.pitch += (Math.asin(w.y) * 0.85 - st.pitch) * k; st.dist += (focus.d - st.dist) * k; }
      const W = ctx.R.size.w, H = ctx.R.size.h; view.camera.setViewOffset(W, H, 0, H * (W / H < 0.85 ? 0.13 : 0.16), W, H); // đẩy địa cầu lên khỏi bảng điều khiển đáy
      orbitPlace(view.camera, st); globe.U.uTime.value += dt; stars.tick(globe.U.uTime.value);
    },
    render: () => view.render(), dispose() { cv.removeEventListener('pointerdown', pd); cv.removeEventListener('pointerup', pu); off(); globe.dispose(); view.dispose(); }
  };
}
export const dayStart = (ms) => { const d = new Date(ms); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 5); };
