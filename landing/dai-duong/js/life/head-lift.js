// Chim cánh cụt đứng mỏ nằm ngang; ngả sấp để bơi thì mỏ chúc xuống bụng. Ngẩng đầu lên cho mỏ hướng trước, CHỈ ở cảnh bơi
// (thẻ xem mô hình vẫn đứng tự nhiên). Góc tính trong hệ holder (mặt +x, đỉnh đầu +y), quay quanh trục ngang z.
// y: [đầu dải chuyển tiếp ở cổ, từ đây trở lên quay đủ]; at: tâm quay [x, y]; ang: rad; bones: xương nhận góc khi mô hình chạy clip
const LIFT = {
  'chim-canh-cut-hoang-de': { y: [0.25, 0.42], at: [0.0, 0.33], ang: 1.05 },
  'chim-canh-cut-adelie': { y: [0.19, 0.36], at: [0.04, 0.27], ang: 0.95, bones: [[/^neck_/, 0.45], [/^face_/, 0.5]] }
};
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// đỉnh + pháp tuyến của lưới tĩnh; toHolder: ma trận đưa toạ độ lưới về hệ holder (bỏ trống nếu lưới đã ở hệ đó)
export function liftHead(THREE, geometry, id, toHolder) {
  const l = LIFT[id]; if (!l) return;
  const to = toHolder || new THREE.Matrix4(), from = to.clone().invert(), nTo = new THREE.Matrix3().getNormalMatrix(to), nFrom = new THREE.Matrix3().getNormalMatrix(from);
  const pos = geometry.attributes.position, nor = geometry.attributes.normal, n = pos.count;
  const P = new Float32Array(n * 3), N = nor && new Float32Array(n * 3), v = new THREE.Vector3(), m = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(to);
    const a = l.ang * smooth(l.y[0], l.y[1], v.y), c = Math.cos(a), s = Math.sin(a), x = v.x - l.at[0], y = v.y - l.at[1];
    v.set(l.at[0] + x * c - y * s, l.at[1] + x * s + y * c, v.z).applyMatrix4(from); P.set([v.x, v.y, v.z], i * 3);
    if (!nor) continue;
    m.fromBufferAttribute(nor, i).applyMatrix3(nTo).normalize();
    m.set(m.x * c - m.y * s, m.x * s + m.y * c, m.z).applyMatrix3(nFrom).normalize(); N.set([m.x, m.y, m.z], i * 3);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(P, 3));   // lưới nén là số nguyên: thay bằng số thực
  if (nor) geometry.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geometry.boundingBox = geometry.boundingSphere = null;
}

// phim: lưới tĩnh thì nắn đỉnh; mô hình chạy clip thì quay xương cổ, đầu sau mỗi lần clip cập nhật
export function liftModel(THREE, model, id) {
  const l = LIFT[id]; if (!l) return;
  const holder = model.holder; holder.updateMatrixWorld(true);
  if (!model.animated) {
    const inv = holder.matrixWorld.clone().invert();
    holder.traverse((o) => { if (o.isMesh) liftHead(THREE, o.geometry, id, inv.clone().multiply(o.matrixWorld)); });
    return;
  }
  const bones = [];
  holder.traverse((o) => { for (const [re, ang] of l.bones || []) if (o.isBone && re.test(o.name)) bones.push({ o, ang, base: o.quaternion.clone() }); });
  const axis = new THREE.Vector3(), turn = new THREE.Quaternion(), par = new THREE.Quaternion(), up = model.update.bind(model);
  model.update = (dt, t) => {
    for (const b of bones) b.o.quaternion.copy(b.base);   // trả về dáng của clip trước khi clip chạy tiếp
    up(dt, t);
    holder.updateWorldMatrix(true, true);
    for (const b of bones) {
      b.base.copy(b.o.quaternion);
      axis.set(0, 0, 1).applyQuaternion(holder.getWorldQuaternion(turn));
      b.o.parent.getWorldQuaternion(par);
      turn.setFromAxisAngle(axis, b.ang);
      b.o.quaternion.premultiply(par).premultiply(turn).premultiply(par.invert());
      b.o.updateWorldMatrix(false, true);
    }
  };
}
