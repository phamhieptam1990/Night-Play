// Camera điện ảnh tối thiểu: 3 góc đặt sẵn (mũi / mạn / đuôi) chuyển mượt. Phím 1-2-3, C đổi góc kế tiếp, chạm đúp vào cảnh cũng đổi.
import * as THREE from 'three';

export const PRESETS = {
  side: { yaw: 1.2, pitch: 0.13, dist: 0, t: [0, 14, 0] },
  bow: { yaw: 0.42, pitch: 0.1, dist: 175, t: [58, 17, 0] },
  stern: { yaw: 3.74, pitch: 0.12, dist: 185, t: [-62, 16, 0] },
  low: { yaw: 0.8, pitch: 0.03, dist: 150, t: [52, 8, 0], nofit: true }                 // thấp sát mặt nước nhìn lên mũi tàu (phím 4)
};
// Khoảng cách nhỏ nhất để cả thân tàu (dài 269 m, cột buồm cao ~60 m) nằm trong khung nhìn với tỉ lệ khung hình hiện tại
export function fitDist(fov, aspect, yaw, pitch, t, margin = 0.97) {
  const c = new THREE.PerspectiveCamera(fov, aspect, 1, 1e5), pts = [];
  [-136, 136].forEach((x) => [-8, 62].forEach((y) => [-14, 14].forEach((z) => pts.push(new THREE.Vector3(x, y, z)))));
  const ok = (d) => {
    const cp = Math.cos(pitch); c.position.set(t.x + Math.cos(yaw) * cp * d, t.y + Math.sin(pitch) * d, t.z + Math.sin(yaw) * cp * d); c.lookAt(t); c.updateMatrixWorld(true);
      c.updateProjectionMatrix();
    return pts.every((p) => { const v = p.clone().project(c); return Math.abs(v.x) < margin && Math.abs(v.y) < 0.92 && v.z < 1; });
  };
  let lo = 60, hi = 4000; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi;
}
export const ORDER = ['side', 'bow', 'stern', 'low'];
const ang = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export function makeCam(st, target, fit, aspect) {
  let tw = null, cur = 'side';
  const go = (name, instant) => {
    const p = PRESETS[name]; if (!p) return; cur = name;
    const to = { yaw: p.yaw, pitch: p.pitch, dist: p.nofit ? p.dist * Math.max(1, 1.3 / aspect()) : Math.max(p.dist || 0, fit(p.yaw, p.pitch, new THREE.Vector3(...p.t))), t: new THREE.Vector3(...p.t) };
    if (instant) { Object.assign(st, { yaw: to.yaw, pitch: to.pitch, dist: to.dist, zoomed: !!p.nofit }); target.copy(to.t); tw = null; return; }
    tw = { t: 0, from: { yaw: st.yaw, pitch: st.pitch, dist: st.dist, t: target.clone() }, to, dy: ang(st.yaw, to.yaw) }; st.zoomed = !!p.nofit; st.vy = st.vp = 0;
  };
  return {
    go, next() { go(ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]); }, cancel() { tw = null; }, busy: () => !!tw, name: () => cur,
    step(dt, reduce) {
      if (!tw) return; tw.t = Math.min(1, tw.t + (reduce ? 1 : dt / 2.2)); const t = tw.t, k = t * t * t * (t * (t * 6 - 15) + 10), f = tw.from, to = tw.to;
      st.yaw = f.yaw + tw.dy * k; st.pitch = f.pitch + (to.pitch - f.pitch) * k; st.dist = f.dist + (to.dist - f.dist) * k; target.lerpVectors(f.t, to.t, k);
      if (tw.t >= 1) tw = null;
    }
  };
}
