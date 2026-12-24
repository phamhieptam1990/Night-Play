// Cảnh "wow": cá voi xanh bơi ngang qua ở HẬU CẢNH theo lượt (1 đơn vị cảnh = 1 m: dài theo len_m ≈ 30), rồi đi khỏi khung, nghỉ ~20-30 s mới tới lượt sau.
// Thợ lặn 1,8 m (mô hình tho-lan.glb khi có trong models.json; chưa có thì KHÔNG vẽ gì, thẻ loài vẫn có thanh so sánh). Chạm vào cá voi = mở thẻ loài.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { depthRange } from '../../kham-pha/engine/fauna/kp-species.js';
import { isBlueWhale, lengthM, DIVER_M } from './dd-alias.js';

export const WHALE_Z = -15, WHALE_Y = 2.6;
const MIN_D = 55;   // chỉ ở nước đủ sâu, xa rạn
export function createWhale({ THREE, scene, camera, store, species }) {
  const sp = species.find(isBlueWhale), WHALE_LEN = Math.max(20, Math.min(33, sp ? lengthM(sp) : 24));
  const root = new THREE.Group(), diverRoot = new THREE.Group(), fx = new THREE.Group();   // fx: độ lệch khi phản ứng root.visible = diverRoot.visible = false; scene.add(root, diverRoot);
  const wMax = sp ? depthRange(sp).max : 0;   // chỉ bơi qua ở đúng tầng loài này sống
  let depth = 12, wait = 2.5, x = 0, dir = 1, model = null, diver = null, active = false, ratioY = 0.2;
  const v = new THREE.Vector3(), visible = () => root.visible;
  const edge = () => WHALE_LEN / 2 + 6;
  const api = {
    species: sp, root, get visible() { return visible(); },
    // con quá lớn: chỉ quay đầu rất nhẹ
    react: { gain: 0.1, turn: 0.12, size: WHALE_LEN, nodes: [{ node: fx, len: WHALE_LEN }], alive: visible },
    setDepth(d) { depth = d; active = !!sp && d >= MIN_D && d <= wMax; if (!active) { root.visible = diverRoot.visible = false; if (model) { fx.remove(model.holder); model = null; }
      if (diver) { diverRoot.remove(diver.holder); diver = null; } } else if (!root.visible) wait = Math.min(wait, 2.5); },
    update(dt, t) {
      if (!active) return;
      if (!model) { model = store.get('ca-voi-xanh'); if (model) { root.add(fx); fx.add(model.holder); model.holder.scale.setScalar(WHALE_LEN); ratioY = model.size.y; } else return; }
      if (!diver && innerWidth > 700) { const m = store.get('tho-lan'); if (m) { diver = m; diverRoot.add(m.holder); m.holder.scale.setScalar(DIVER_M); } }
      if (wait > 0) { wait -= dt; if (wait <= 0) { dir = -dir; x = -dir * edge(); root.visible = true; diverRoot.visible = !!diver; } return; }
      x += dir * 2.3 * dt * (S.reduceMotion ? 0.5 : 1);
      if (Math.abs(x) > edge() && Math.sign(x) === dir) { root.visible = diverRoot.visible = false; wait = 20 + Math.random() * 10; return; }
      // đường cong: từ xa lướt chếch lại gần rồi lùi vào sương, mũi theo hướng đi
      const u = x / edge();
      root.position.set(x, WHALE_Y + Math.sin(t * 0.25) * 0.5, WHALE_Z - 5 * u * u); root.rotation.order = 'YZX';
      root.rotation.y = (dir > 0 ? 0 : Math.PI) + dir * Math.atan((10 * u) / edge()); root.rotation.x = Math.sin(t * 0.3) * 0.04;
      model.update(dt, t);
      if (diver) { diverRoot.position.set(x + dir * 6, WHALE_Y - 7 + Math.sin(t * 1.1) * 0.15, WHALE_Z + 3); diverRoot.rotation.set(0, dir > 0 ? 0 : Math.PI,
        -Math.PI / 2 + 0.12 + Math.sin(t * 0.8) * 0.03); diver.update(dt, t); }
    },
    debugAt(f) { dir = 1; wait = 0; root.visible = true; diverRoot.visible = !!diver; x = -edge() + f * 2 * edge(); },   // ?debug=1: nhảy tới giữa lượt bơi để chụp ảnh
    // chạm vào thân cá voi? (lấy mẫu dọc thân, bán kính theo kích thước trên màn hình)
    pick(cx, cy) {
      if (!active || !root.visible || !sp) return null;
      const dist = camera.position.distanceTo(root.position), pxPerU = innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360) * dist), rad = Math.max(44, ratioY * WHALE_LEN * 0.5 * pxPerU * 0.8);
      for (let i = -4; i <= 4; i++) {
        v.set(root.position.x + dir * i * (WHALE_LEN / 9), root.position.y, root.position.z).project(camera);
        if (Math.hypot((v.x * 0.5 + 0.5) * innerWidth - cx, (-v.y * 0.5 + 0.5) * innerHeight - cy) < rad) return sp;
      }
      return null;
    },
    get lengthUnits() { return WHALE_LEN; }
  };
  return api;
}
