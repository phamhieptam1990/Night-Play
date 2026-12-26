// Hành vi đơn giản cho một con vật: lang thang trong hộp, quay đầu mượt, tránh khi có "mối đe doạ" (con trỏ/thợ lặn) lại gần quá.
// kind: swim/fly = 3D; walk4/crawl/hop = đi trên mặt phẳng y = ground. Kết quả: agent.pos, agent.dir (đơn vị) để đặt Mesh qua placeAgent().
import * as THREE from '../lib/three.module.min.js';

const UP = new THREE.Vector3(0, 1, 0), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
const rnd = (a, b) => a + Math.random() * (b - a);
// bounds: { min:[x,y,z], max:[x,y,z] }
export function makeAgent(kind, bounds, { speed = 1, fleeR = 3, scale = 1, ground = 0 } = {}) {
  const flat = kind === 'walk4' || kind === 'crawl' || kind === 'hop';
  const a = { kind, bounds, speed, fleeR, scale, ground, flat, pos: new THREE.Vector3(), dir: new THREE.Vector3(1, 0, 0), target: new THREE.Vector3(), wait: 0, fleeing: 0, v: 0, spin: new THREE.Vector3(), hold: 0 };
  const pick = () => a.target.set(rnd(bounds.min[0], bounds.max[0]), flat ? ground : rnd(bounds.min[1], bounds.max[1]), rnd(bounds.min[2], bounds.max[2]));
  a.pos.copy(a.target); pick(); a.pos.copy(a.target); pick(); a.pick = pick;
  a.dir.copy(a.target).sub(a.pos).setY(flat ? 0 : a.dir.y).normalize();
  return a;
}
// threats: mảng Vector3 (vị trí thế giới). Trả về true khi đang bỏ chạy.
export function stepAgent(a, dt, threats = []) {
  let flee = null, best = a.fleeR;
  for (const t of threats) { const d = a.pos.distanceTo(t); if (d < best) { best = d; flee = t; } }
  a.fleeing = Math.max(0, a.fleeing - dt); a.hold -= dt;
  if (flee) a.fleeing = 1.2;
  // tốc độ tăng/giảm dần: đứng nghỉ và đi tiếp không khựng
  const resting = a.wait > 0 && !flee, fast = a.fleeing > 0, goal = resting ? 0 : a.speed * (fast ? 2.2 : 1);
  a.v += (goal - a.v) * (1 - Math.exp(-dt * 3));
  _y.set(0, 0, 0);   // vận tốc quay muốn có (rad/giây quanh một trục); đứng nghỉ = thôi quay
  if (resting) a.wait -= dt;   // đứng nghỉ (chỉ vật đi bộ)
  else {
    const want = new THREE.Vector3();
    if (flee) want.copy(a.pos).sub(flee); else want.copy(a.target).sub(a.pos);
    if (a.flat) want.y = 0;
    if (want.lengthSq() < 1e-6) want.copy(a.dir);
    want.normalize();
    // con to thì đích mới dễ nằm ngay trong tầm "đã tới": không giữ một lúc thì mỗi khung đổi đích, đầu lắc qua lại
    if (!flee && a.hold <= 0 && a.pos.distanceTo(a.target) < 0.8 * a.scale + 0.4) {
      a.hold = 2.5; a.pick(); if (a.flat && Math.random() < 0.5) a.wait = rnd(0.6, 2.2);
    }
    // quay theo góc: trộn thẳng hai vectơ gần ngược nhau thì hướng lật phắt trong một khung
    const angle = a.dir.angleTo(want);
    if (angle > 1e-4) {
      _y.crossVectors(a.dir, want); if (_y.lengthSq() < 1e-8) _y.copy(UP);
      _y.setLength(Math.min(angle * (fast ? 5 : 1.8), fast ? 5 : 1.6));
    }
  }
  // tốc độ quay đổi dần cả chiều lẫn độ lớn: đích mới ở phía bên kia thì đầu chậm lại rồi mới quay ngược
  a.spin.lerp(_y, 1 - Math.exp(-dt * 7));
  const w = a.spin.length();
  if (w > 1e-5) a.dir.applyAxisAngle(_x.copy(a.spin).divideScalar(w), w * dt).normalize();
  a.pos.addScaledVector(a.dir, a.v * dt);
  clampPos(a);
  return a.fleeing > 0;
}
function clampPos(a) {
  const b = a.bounds;
  a.pos.x = Math.min(b.max[0], Math.max(b.min[0], a.pos.x)); a.pos.z = Math.min(b.max[2], Math.max(b.min[2], a.pos.z));
  a.pos.y = a.flat ? a.ground : Math.min(b.max[1], Math.max(b.min[1], a.pos.y));
}
// ma trận gốc cho hướng dir (mũi +x) — dùng cho Mesh và cho từng cá thể của đàn
export function basis(dir, pos, scale, out = _m) {
  _x.copy(dir).normalize();
  _z.crossVectors(_x, UP); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1); _z.normalize();
  _y.crossVectors(_z, _x);
  out.makeBasis(_x, _y, _z).scale(new THREE.Vector3(scale, scale, scale)).setPosition(pos);
  return out;
}
// quaternion phải lấy từ ma trận KHÔNG tỉ lệ (có tỉ lệ thì lưới méo khi con vật quay đầu, con to giãn khổng lồ)
export function placeAgent(mesh, a) { basis(a.dir, a.pos, 1, _m); mesh.position.copy(a.pos); mesh.quaternion.setFromRotationMatrix(_m); mesh.scale.setScalar(a.scale); }
