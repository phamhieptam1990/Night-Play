// Toán dựng khung: (1) đặt máy sao cho một hành tinh và Mặt Trời rơi đúng chỗ trên màn; (2) góc tổng quan thấy đủ 8 hành tinh; (3) chấm điểm dải Ngân Hà trong khung.
import * as THREE from 'three';
import { eqToScene } from './vt-sky.js';

const gc = eqToScene(266.405, -28.936), ngp = eqToScene(192.859, 27.128), e2 = ngp.clone().cross(gc);
const BAND = []; for (let l = -180; l < 180; l += 9) { const a = l * Math.PI / 180;
  BAND.push([gc.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), 0.12 + Math.exp(-((l / 45) ** 2))]); }
const BAND_W = BAND.reduce((s, b) => s + b[1], 0);
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

export function camBasis(yaw, pitch) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  return { right: new THREE.Vector3(cy, 0, -sy), up: new THREE.Vector3(-sp * sy, cp, -sp * cy), fwd: new THREE.Vector3(-cp * sy, -sp, -cp * cy) };
}
// máy nghiêng (dutch) giống rig.apply: rotateZ(roll)
function rolled(b, roll) {
  const c = Math.cos(roll), s = Math.sin(roll);
  return { fwd: b.fwd, right: b.right.clone().multiplyScalar(c).addScaledVector(b.up, s), up: b.up.clone().multiplyScalar(c).addScaledVector(b.right, -s) };
}
// tỉ lệ dải Ngân Hà (nặng về phía tâm) lọt vào khung
export function bandScore(pose, aspect) {
  const b = camBasis(pose.yaw, pose.pitch), th = Math.tan(pose.fov * Math.PI / 360); let s = 0;
  for (const [d, w] of BAND) { const z = d.dot(b.fwd); if (z <= 0.1) continue; const x = d.dot(b.right) / (z * th * aspect), y = d.dot(b.up) / (z * th);
    if (Math.abs(x) < 0.95 && Math.abs(y) < 0.95) s += w; }
  return s / BAND_W;
}
// Mức hành tinh đè lên đĩa Mặt Trời (pts[0]) nhìn từ pose, tính theo góc nhìn; 0 = đĩa Mặt Trời hoàn toàn thoáng (chừa thêm quầng sáng sát mép).
export function sunCover(pose, pts) {
  const C = pose.target.clone().addScaledVector(camBasis(pose.yaw, pose.pitch).fwd, -pose.r), s = pts[0].p.clone().sub(C);
  const aS = Math.asin(Math.min(1, pts[0].r / s.length())); s.normalize(); let cover = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i].p.clone().sub(C), dist = d.length(), a = Math.asin(Math.min(1, pts[i].r * 1.1 / dist));
    cover += Math.max(0, a + aS * 1.15 - Math.acos(Math.max(-1, Math.min(1, s.dot(d) / dist)))) / aS;
  }
  return cover;
}
// P: vị trí hành tinh (y=0); d: cách máy; p, s: toạ độ NDC mong muốn của hành tinh và Mặt Trời. Mặt Trời ở gốc.
export function heroPose(P, d, p, s, fov, aspect, roll) {
  const th = Math.tan(fov * Math.PI / 360), cr = Math.cos(roll), sr = Math.sin(roll);
  const ray = ([x, y]) => { const a = x * th * aspect, b = y * th; return new THREE.Vector3(a * cr + b * sr, -a * sr + b * cr, -1).normalize(); }; // bù góc nghiêng máy
  const rp = ray(p), rs = ray(s), cos = rp.dot(rs), R2 = P.x * P.x + P.z * P.z;
  d = Math.min(d, Math.sqrt(R2) * 0.8 / Math.max(0.2, Math.sqrt(1 - cos * cos)));
  const D = d * cos + Math.sqrt(Math.max(0, R2 - d * d * (1 - cos * cos)));
  const v = rp.multiplyScalar(d).addScaledVector(rs, -D), w = v.clone().applyAxisAngle(Z, roll);
  const pitch = Math.atan2(-w.y, w.z), u = w.clone().applyAxisAngle(X, -pitch), yaw = Math.atan2(P.x, P.z) - Math.atan2(u.x, u.z);
  // Mặt Trời ở gốc và nằm cách máy D theo tia rs -> vị trí máy = -M·(D·rs)
  const C = rs.clone().multiplyScalar(-D).applyAxisAngle(Z, roll).applyAxisAngle(X, -pitch).applyAxisAngle(Y, yaw), r = Math.max(8, C.length());
  return { yaw, pitch, r, fov, fx: 0, fy: 0, roll, target: C.addScaledVector(camBasis(yaw, pitch).fwd, r), D };
}
// pts: [{p: Vector3, r}] ; safe: {x0,x1,y0,y1} NDC. Tìm khoảng cách r nhỏ nhất để mọi điểm lọt vùng an toàn, DỜI ĐIỂM NGẮM (không lệch phép chiếu
// nên hành tinh ở mép không bị méo bầu dục) + phạt chồng lấp.
export function fitView(pts, safe, yaw, pitch, fov, aspect, hPx, roll = 0) {
  const b = rolled(camBasis(yaw, pitch), roll), th = Math.tan(fov * Math.PI / 360), mx = (safe.x0 + safe.x1) / 2, my = (safe.y0 + safe.y1) / 2;
  const proj = pts.map((o) => [o.p.dot(b.right), o.p.dot(b.up), o.p.dot(b.fwd), o.r]);
  let ox = 0, oy = 0, hi = 900;
  const box = (r) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const [x, y, z, rad] of proj) { const zc = z + r; if (zc < 1) return null; const nx = (x - ox) / (zc * th * aspect), ny = (y - oy) / (zc * th);
      const rx = rad / (zc * th * aspect), ry = rad / (zc * th);
      x0 = Math.min(x0, nx - rx); x1 = Math.max(x1, nx + rx); y0 = Math.min(y0, ny - ry); y1 = Math.max(y1, ny + ry); }
    return { x0, x1, y0, y1 }; };
  for (let pass = 0; pass < 4; pass++) {
    let lo = 10; hi = 900;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = box(m); if (q && q.x1 - q.x0 <= safe.x1 - safe.x0 && q.y1 - q.y0 <= safe.y1 - safe.y0) hi = m; else lo = m; }
    const q = box(hi); if (!q) break;
    ox += ((q.x0 + q.x1) / 2 - mx) * hi * th * aspect; oy += ((q.y0 + q.y1) / 2 - my) * hi * th;
  }
  const sc = proj.map(([x, y, z, rad]) => { const k = hPx / 2 / ((z + hi) * th); return [(x - ox) * k, (y - oy) * k, rad * k]; });
  let pen = 0;
  for (let i = 0; i < sc.length; i++) for (let j = i + 1; j < sc.length; j++) if (Math.hypot(sc[i][0] - sc[j][0], sc[i][1] - sc[j][1]) < sc[i][2] + sc[j][2] + 22) pen += i === 0 ? 0.3 : 0.1;
  return { r: hi, fx: 0, fy: 0, target: b.right.clone().multiplyScalar(ox).addScaledVector(b.up, oy), pen };
}
