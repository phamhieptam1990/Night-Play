/* Hướng mũi tên của một nước trên MÀN HÌNH theo góc nhìn hiện tại (cho phím rb-keypad).
 * arrowAngle(scene, move) -> số (rad, toạ độ màn hình: 0 = sang phải, +90° = xuống) cho nước chuyển động THẲNG (R L U D M E x y),
 * hoặc 'cw' / 'ccw' (vòng ↻/↺ trên màn hình) cho F B S z; null nếu vô nghĩa (X2).
 * Thẳng: lấy ô nằm giữa lớp trên mặt BÊN nhìn thấy rõ nhất trong các mặt vuông góc trục (R: mặt trước F; U: mặt phải R; không dùng mặt trên/dưới), tốc độ ô = (-n) x p
 * (quy ước applyMove: quarter = quay -90° quanh n), chiếu qua camera. Vòng: quarter là chiều kim đồng hồ khi nhìn từ phía n;
 * nếu n quay lưng về camera thì đảo chiều. Bảng chuẩn ở góc nhìn mặc định: R↑ R'↓ L↓ L'↑ M↓ M'↑ x↑ x'↓ U← U'→ D→ D'← y← E→. */
import * as THREE from 'three';

const dirOf = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(dirOf);

export function arrowAngle(scene, move) {
  const RB = window.RB, N = RB.notation, S = RB.state, p = N.split(move);
  if (p.turns === 2) return null;
  const def = S.DEFS[p.face]; if (!def) return null;
  const n = dirOf(S.NORMAL[def.n]), grp = scene.cube.group, cam = scene.camera, sg = p.turns === 1 ? 1 : -1;
  const camL = grp.worldToLocal(cam.position.clone()).normalize();
  if (Math.abs(n.z) > 0.5) return n.dot(camL) * sg >= 0 ? 'cw' : 'ccw';   // F B S z: vòng
  const c = def.layers.reduce((a, b) => a + b, 0) / def.layers.length;
  let f = null;
  AXES.forEach((a) => { if (Math.abs(a.dot(n)) < 0.5 && !a.y && (!f || a.dot(camL) > f.dot(camL))) f = a; });   // mặt bên (không phải mặt trên/dưới) vuông góc trục, hướng về camera nhất
  const pt = f.clone().multiplyScalar(1.5).add(n.clone().multiplyScalar(c));
  const vel = new THREE.Vector3().crossVectors(n.clone().multiplyScalar(-sg), pt).normalize().multiplyScalar(0.15);
  const proj = (v) => { const q = grp.localToWorld(v.clone()).project(cam); return new THREE.Vector2(q.x * cam.aspect, q.y); };
  const d = proj(pt.clone().add(vel)).sub(proj(pt));
  return d.length() > 1e-5 ? Math.atan2(-d.y, d.x) : null;
}
