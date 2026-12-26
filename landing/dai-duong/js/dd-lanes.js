// Bố cục xa–gần: mỗi sinh vật lớn một "làn" riêng (độ sâu z + dải cao y), không vật nào tới gần camera hơn NEAR_Z,
// vật rất lớn (≥ PASS_M mét) không lang thang mà "bơi ngang qua" theo lượt, mỗi lần một con, nghỉ ngoài khung giữa hai lượt.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

export const CAM_Z = 16, NEAR_Z = -2.2, PASS_M = 4, MAX_PASSERS_AT_ONCE = 1;
const Z_LANES = [-3.2, -6, -4.6, -7.6, -9, -5.3];          // gần → xa, xen kẽ để hai vật liền nhau không cùng lớp
const Y_BANDS = [0.5, 1.0, 0, 0.75, 0.25, 0.9];            // tâm dải cao (0 = đáy, 1 = đỉnh vùng dùng được)
// vùng nhìn thấy ở độ sâu z, chừa đỉnh (nhãn vùng) và đáy (thanh tab) của điện thoại
export function view(camera, z) {
  const hh = Math.tan((camera.fov * Math.PI) / 360) * (CAM_Z - z), hw = hh * camera.aspect;
  return { hh, hw, x: Math.max(2.5, hw * 0.92), y0: -hh * 0.55, y1: hh * 0.62 };
}
// làn thứ i: hộp lang thang hẹp (z ±0.5, y một dải 1/3 chiều cao)
export function laneBounds(camera, i, ground = -3.6) {
  const z = Math.min(NEAR_Z - 0.4, Z_LANES[i % Z_LANES.length]), v = view(camera, z), c = v.y0 + (v.y1 - v.y0) * Y_BANDS[i % Y_BANDS.length], half = (v.y1 - v.y0) / 6;
  return { z, min: [-v.x, Math.max(ground, c - half), z - 0.5], max: [v.x, Math.min(v.y1, c + half), z + 0.5] };
}
// ô riêng cho vật nhỏ (không bơi ngang): n vật chia 2 cột × ceil(n/2) hàng, mỗi vật một ô, chỉ lang thang trong ô (chừa nửa kích thước size) nên không chồng nhau
export function slotBounds(camera, k, n, size, ground = -3.6, top = 1) {   // top < 1: chỉ dùng phần dưới của vùng nhìn (chừa chỗ cho cá voi xanh ở hậu cảnh phía trên)
  const z = Math.min(NEAR_Z - 0.4, Z_LANES[k % Z_LANES.length]), v0 = view(camera, z), v = { ...v0, y1: v0.y0 + (v0.y1 - v0.y0) * top }, rows = Math.max(1, Math.ceil(n / 2)), row = Math.floor(k / 2), col = k % 2;
  const H = (v.y1 - v.y0) / rows, c = v.y0 + H * (row + 0.5), hy = Math.max(0.12, (H - size) / 2), hx = Math.max(0.2, (v.x - size) / 2), cx = (col ? 1 : -1) * v.x / 2;
  const y0 = Math.max(ground, c - hy), y1 = Math.max(y0 + 0.05, Math.min(v.y1, c + hy));
  return { z, min: [cx - hx, y0, z - 0.3], max: [cx + hx, y1, z + 0.3] };
}
// vật bơi ngang: thay agent. pos/dir/scale để placeAgent đặt; step() trả về true khi đang trong khung
export function makePasser(camera, i, len, speed) {
  const lane = laneBounds(camera, i + 1), v = view(camera, lane.z), p = { kind: 'swim', flat: false, scale: len, pos: new THREE.Vector3(), dir: new THREE.Vector3(1, 0, 0), speed, wait: 3 + i * 4, on: false, lane, passer: true, edge: v.x + len * 0.8 };
  p.pos.set(0, (lane.min[1] + lane.max[1]) / 2, lane.z);
  p.launch = () => { const d = Math.random() < 0.5 ? 1 : -1; p.dir.set(d, 0, 0); p.pos.set(-d * p.edge, lane.min[1] + Math.random() * (lane.max[1] - lane.min[1]), lane.z); p.on = true; };
  p.step = (dt, canLaunch) => {
    if (!p.on) { p.wait -= dt; if (p.wait <= 0 && canLaunch) p.launch(); return false; }
    p.pos.x += p.dir.x * p.speed * dt; p.pos.y += Math.sin(p.pos.x * 0.25) * 0.15 * dt;
    if (Math.abs(p.pos.x) > p.edge && Math.sign(p.pos.x) === p.dir.x) { p.on = false; p.wait = 7 + Math.random() * 6; }
    return p.on;
  };
  return p;
}
