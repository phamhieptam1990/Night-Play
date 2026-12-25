// Chế độ soi (trang Bệnh): tôm đứng yên một chỗ, máy quay đi tới bộ phận có dấu hiệu.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { PARTS } from './shrimp-load.js';
import { heroPose } from './poses.js';

const P = (n) => PARTS.indexOf(n);
export const MANG = PARTS.length;          // neo phụ "mang" (anchor.js)
// Mục 4: phóng gần vào mang (hw/hh = nửa khung cần thấy). Các mục khác tính khoảng cách cho vừa trọn thân, chuỳ, càng.
const PITCH = [0.13, 0.1, 0.3, -0.02, 0.06, 0.05];
const GAN = { hw: 0.62, hh: 0.48 };
const RAU = P('rau'), CANG = P('cang');
const GIU_CANG = 0.86;   // càng rất dài: chỉ bắt buộc thấy chừng này tính từ giữa thân; râu thì cho ra ngoài mép

/* Khung vừa khít: chiếu từng điểm lên trục máy quay, tìm khoảng cách nhỏ nhất và điểm ngắm để mọi điểm lọt vào phần trống.
   kx, ky = tang nửa góc nhìn của phần trống. Trả về khoảng cách, điểm ngắm ghi vào goal. */
function vuaKhit(diem, yaw, pitch, kx, ky, goal) {
  const c = { x: 0, y: 0, z: 0, n: 0 };
  for (const p of diem) if (p.id !== RAU && p.id !== CANG) { c.x += p.x; c.y += p.y; c.z += p.z; c.n++; }
  c.x /= c.n; c.y /= c.n; c.z /= c.n;
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const huong = [sy * cp, sp, cy * cp], phai = [cy, 0, -sy], len = [-sp * sy, cp, -sp * cy];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of diem) {
    if (p.id === RAU) continue;
    const s = p.id === CANG ? GIU_CANG : 1;
    const dx = (p.x - c.x) * s, dy = (p.y - c.y) * s, dz = (p.z - c.z) * s;
    const x = dx * phai[0] + dz * phai[2], y = dx * len[0] + dy * len[1] + dz * len[2];
    const z = dx * huong[0] + dy * huong[1] + dz * huong[2];
    x1 = Math.max(x1, x + z * kx); x0 = Math.min(x0, x - z * kx);
    y1 = Math.max(y1, y + z * ky); y0 = Math.min(y0, y - z * ky);
  }
  const ox = (x0 + x1) / 2, oy = (y0 + y1) / 2;
  goal.set(c.x + phai[0] * ox + len[0] * oy, c.y + len[1] * oy, c.z + phai[2] * ox + len[2] * oy);
  return Math.max((x1 - x0) / (2 * kx), (y1 - y0) / (2 * ky));
}

export function makeSoi() {
  let n = 0, first = true;
  const now = { target: new THREE.Vector3(-0.2, -0.1, 0.1), dist: 6, pitch: PITCH[0] };
  const goal = new THREE.Vector3(), diem = [];
  return {
    chon(i) { n = PITCH[i] === undefined ? 0 : i; },
    pose() {
      const p = heroPose(0, false);
      return { ...p, yaw: 1.78, pitch: -0.02, roll: 0.08, introK: 0, pass: 0, yawReturn: 0, alive: 0.5, side: 0 };
    },
    /* chua = phần khung bị chữ chiếm (tỷ lệ 0..1: tren, duoi, phai): nước vẽ kín khung, tôm nằm trong phần còn trống */
    camera(camera, anchors, w, h, dt, t, chua = {}) {
      const tren = +chua.tren || 0, duoi = +chua.duoi || 0, phai = +chua.phai || 0;
      const rong = Math.max(0.3, 1 - phai), cao = Math.max(0.2, 1 - tren - duoi);
      const tan = Math.tan((camera.fov * Math.PI) / 360), asp = w / h;
      const yaw = Math.sin(t * 0.13) * 0.02;
      let dist = now.dist;
      goal.copy(now.target);
      if (anchors) {
        if (n === 4 && anchors.world(MANG, camera, goal)) {
          dist = Math.max(GAN.hh / (tan * (chua.tren ? 0.95 * cao : 0.8)), GAN.hw * (chua.tren ? 1.42 : 1) / (tan * asp * 0.96 * rong));
        } else {
          const le = chua.tren ? 0.94 : 0.86;   // ảnh tĩnh (không có chữ đè) chừa lề rộng hơn
          dist = vuaKhit(anchors.diem(diem), yaw, PITCH[n], tan * asp * rong * le, tan * cao * le, goal);
        }
      }
      const k = first ? 1 : Math.min(1, dt * 2.6);
      first = !anchors;
      now.target.lerp(goal, k);
      now.dist += (dist - now.dist) * k; now.pitch += (PITCH[n] - now.pitch) * k;
      camera.position.set(Math.sin(yaw) * Math.cos(now.pitch), Math.sin(now.pitch), Math.cos(yaw) * Math.cos(now.pitch))
        .multiplyScalar(now.dist).add(now.target);
      camera.lookAt(now.target);
      camera.aspect = asp;
      // tâm chủ thể đặt giữa phần trống (không có dữ liệu thì hơi thấp, chừa chỗ tiêu đề)
      camera.setViewOffset(w, h, w * phai / 2, h * (chua.tren ? 0.5 - tren - cao / 2 : -0.04), w, h);
      camera.updateMatrixWorld(true);
      return now.dist;
    },
  };
}
