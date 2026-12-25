// Tiện ích 3D chung cho hiện tượng: cảnh/máy quay riêng, nạp ảnh (giữ nguyên sRGB), điều khiển xoay-zoom, đổi hệ toạ độ thiên văn.
// Đơn vị không gian: 1 = bán kính Trái Đất (6371 km). Hệ cảnh: x = xuân phân (EQD), y = cực bắc thiên cầu, z = -(trục y EQD).
import * as THREE from 'three';
export { THREE };
export const KM = 6371,
  AU_R = 149597870.7 / KM,
  SUN_R = 696000 / KM,
  MOON_R = 1737.4 / KM,
  D2R = Math.PI / 180;
const A = () => window.Astronomy;
const loader = new THREE.TextureLoader(),
  cache = {};
export const loadTex = (url) =>
  cache[url] ||
  (cache[url] = new Promise((ok, no) =>
    loader.load(
      url,
      (t) => {
        t.anisotropy = 4;
        ok(t);
      },
      undefined,
      no
    )
  ));
// dịch tâm khung hình lên trên phần bị bảng điều khiển (HUD) che, để chủ thể luôn nằm trong vùng nhìn thấy
export function hudOffset(ctx, camera) {
  const w = ctx.R.size.w,
    h = ctx.R.size.h,
    hud = document.querySelector('.vt-fxh');
  let top = innerHeight;
  if (hud && !hud.hidden) {
    const r = hud.getBoundingClientRect();
    if (r.left > innerWidth * 0.4) {
      // bảng nằm cột bên phải (ngang điện thoại): dịch chủ thể sang giữa phần trống bên trái
      camera.setViewOffset(w, h, (w - r.left) * 0.5, 0, w, h);
      camera.updateProjectionMatrix();
      return;
    }
    top = r.top;
  }
  const cover = Math.max(0, Math.min(h * 0.5, h - top)),
    off = cover * 0.5;
  if (off > 1) camera.setViewOffset(w, h, 0, off, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
export function createView(ctx, fov = 45, near = 0.01, far = 1e5) {
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  const fit = () => {
    camera.aspect = ctx.R.size.w / ctx.R.size.h;
    hudOffset(ctx, camera);
  };
  const render = () => {
    fit();
    ctx.R.renderer.setRenderTarget(null);
    ctx.R.renderer.render(scene, camera);
    return true;
  };
  return {
    scene,
    camera,
    render,
    fit,
    dispose() {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => m.dispose());
      });
    }
  };
}
// vector địa tâm của thiên thể ở hệ EQD (của ngày), đơn vị bán kính Trái Đất, theo hệ cảnh
export function geoVec(body, date) {
  const v = A().GeoVector(body, date, true),
    r = A().RotateVector(A().Rotation_EQJ_EQD(date), v);
  return new THREE.Vector3(r.x, r.z, -r.y).multiplyScalar(AU_R);
}
export const gstRad = (date) => A().SiderealTime(date) * 15 * D2R; // hệ EQD: kinh tuyến 0 hướng +x khi GST = 0
export const llToLocal = (lat, lon, r = 1, out = new THREE.Vector3()) =>
  out.set(Math.cos(lat * D2R) * Math.cos(lon * D2R), Math.sin(lat * D2R), -Math.cos(lat * D2R) * Math.sin(lon * D2R)).multiplyScalar(r);
export const localToLL = (p) => {
  const n = p.clone().normalize();
  return { lat: Math.asin(n.y) / D2R, lon: Math.atan2(-n.z, n.x) / D2R };
};
// hệ thiên cầu (x,y,z EQ) -> hệ cảnh (x, z, -y)
export const eq2s = (raDeg, decDeg, out = new THREE.Vector3()) => {
  const a = raDeg * D2R,
    d = decDeg * D2R;
  return out.set(Math.cos(d) * Math.cos(a), Math.sin(d), -Math.cos(d) * Math.sin(a));
};
// quay-zoom quanh gốc: st = { yaw, pitch, dist, minD, maxD, user }. Trả hàm huỷ.
export function bindOrbit(canvas, st) {
  const pts = new Map();
  let pd = 0;
  const down = (e) => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) pd = dist2();
  };
  const dist2 = () => {
    const a = [...pts.values()];
    return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
  };
  const move = (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0],
      dy = e.clientY - p[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) {
      st.yaw -= dx * 0.006;
      st.pitch = Math.max(-1.45, Math.min(1.45, st.pitch + dy * 0.006));
      st.user = true;
    } else if (pts.size === 2) {
      const d = dist2();
      if (pd) st.dist = Math.max(st.minD, Math.min(st.maxD, (st.dist * pd) / d));
      pd = d;
      st.user = true;
    }
  };
  const up = (e) => {
    pts.delete(e.pointerId);
    pd = 0;
  };
  const wheel = (e) => {
    st.dist = Math.max(st.minD, Math.min(st.maxD, st.dist * Math.exp(e.deltaY * 0.001)));
    st.user = true;
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', wheel, { passive: true });
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    canvas.removeEventListener('wheel', wheel);
  };
}
// đặt máy quay trên cầu quanh gốc theo (yaw, pitch, dist), nhìn về gốc (hoặc tâm cho trước)
export function orbitPlace(cam, st, center) {
  const c = center || new THREE.Vector3(),
    cp = Math.cos(st.pitch);
  cam.position.set(c.x + st.dist * cp * Math.sin(st.yaw), c.y + st.dist * Math.sin(st.pitch), c.z + st.dist * cp * Math.cos(st.yaw));
  cam.up.set(0, 1, 0);
  cam.lookAt(c);
}
// khoảng cách máy quay đủ xa để cả địa cầu lọt chiều ngang khi màn dọc
export const fitDist = (ctx, d) => (ctx.R.size.w / ctx.R.size.h < 0.85 ? d * 1.75 : d);
export const reduce = () => document.documentElement.dataset.vtMotion === 'reduce';
