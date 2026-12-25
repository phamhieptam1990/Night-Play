// Khung hình, tư thế tôm, mép nước theo p (0..6).
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { smooth, lerp } from './shared.js';

// [tx, ty, tz, nửa rộng, nửa cao, pitch, mờ] cho màn dọc và ngang
const FRAMES = {
  doc: [
    [-0.11, -0.14, 0.1, 1.6, 1.0, 0.13, 1], [0.12, -0.3, 0, 1.62, 0.9, 0.0, 0.8], [0, 0, 0.2, 1.22, 1.5, 0.05, 1],
    [0.02, -0.12, 0, 1.72, 1.35, 0.2, 0.8], [0.05, -0.55, 0.2, 1.3, 1.45, 0.115, 0.9], [0.08, -0.6, -0.4, 1.7, 1.75, 0.25, 0.75],
    [-0.38, 0.12, 0.1, 1.85, 1.1, 0.13, 1],
  ],
  ngang: [
    [-0.52, -0.12, 0.1, 1.66, 0.82, 0.11, 1], [0.34, -0.28, 0, 1.36, 0.74, 0.0, 0.8], [0, 0, 0.2, 1.65, 1.15, 0.05, 1],
    [0, -0.2, 0, 1.75, 1.05, 0.24, 0.8], [0.15, -0.55, 0.2, 1.95, 1.25, 0.12, 0.9], [-0.1, -0.45, -0.3, 2.7, 1.5, 0.25, 0.75],
    [-0.85, 0.1, 0.1, 1.95, 0.95, 0.11, 1],
  ],
};

export function framing(p, portrait) {
  const list = FRAMES[portrait ? 'doc' : 'ngang'];
  const i = Math.min(5, Math.floor(p)), t = smooth(0.08, 0.92, p - i);
  const v = list[i].map((a, k) => lerp(a, list[i + 1][k], t));
  return { target: new THREE.Vector3(v[0], v[1], v[2]), hw: v[3], hh: v[4], yaw: 0, pitch: v[5], blur: v[6] };
}

/** độ hiện của chặng k */
export const presence = (p, k) => 1 - smooth(0.34, 0.58, Math.abs(p - k));

/** tôm lớn dùng ở chặng 0, 1, 6 */
export function heroPose(p, portrait) {
  const mom = smooth(0.15, 0.85, p) * (1 - smooth(2, 2.5, p));
  const old = smooth(5.2, 5.8, p);
  const first = 1 - smooth(0.1, 0.8, p);
  const molt = smooth(5.55, 5.98, p);
  const yaw0 = portrait ? 2.2 : 1.95;
  return {
    pos: new THREE.Vector3(-0.3 * molt, -0.18 * molt, 0.25 * molt),
    yaw: lerp(lerp(yaw0, 1.72, mom), portrait ? 2.18 : 1.9, old),
    pitch: -0.05 * first + 0.02 * mom + 0.04 * old,
    roll: lerp(lerp(0.2, -0.04, mom), 0.17, old),
    scale: 1,
    swim: lerp(1, 0.55, mom), female: mom, reach: lerp(1, 0.3, mom), flex: lerp(0.3, 0.16, mom),
    tuck: lerp(1, 0.6, mom), asym: 1 - mom * 0.6, spread: lerp(1, 0.45, mom),
    alive: 1 - mom * 0.6, introK: first, pass: first, portrait,
    side: p < 3.5 ? -1 : 1,   // rời đi về trái (sau chặng 1), trở lại từ phải (chặng 6)
    yawReturn: 0.25, molt,
    eggs: presence(p, 1), eggAge: smooth(0.75, 1.3, p),
  };
}

/** mép nước trên màn: ngập (>1) hoặc trên cạn (<0) ở bến và ao */
export function waterLine(p) {
  if (p <= 3) return 1.4;
  if (p <= 4) return lerp(1.4, -0.25, smooth(3.2, 3.85, p));
  return lerp(-0.25, 1.4, smooth(5.3, 5.75, p));
}

/** đặt máy: chủ thể nằm ở phần màn không có chữ (dọc: trên, ngang: phải) */
export function placeCamera(camera, f, w, h, t) {
  const portrait = h >= w;
  const freeW = portrait ? 1.0 : 0.56, freeH = portrait ? 0.56 : 0.86;
  const cx = portrait ? 0.5 : 0.69, cy = portrait ? 0.35 : 0.5;
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const dist = Math.max(f.hh / (tan * freeH), f.hw / (tan * (w / h) * freeW));
  const yaw = f.yaw + Math.sin(t * 0.13) * 0.025, pitch = f.pitch + Math.sin(t * 0.17) * 0.012;
  camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    .multiplyScalar(dist).add(f.target);
  camera.lookAt(f.target);
  camera.aspect = w / h;
  camera.setViewOffset(w, h, w * (0.5 - cx), h * (0.5 - cy), w, h);
  camera.updateMatrixWorld(true);
  return dist;
}
